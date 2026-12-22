#!/bin/sh
set -eu

project_root=$(CDPATH= cd -- "$(dirname -- "$0")/../.." && pwd)
compose_file=${DEPLOY_COMPOSE_FILE:-"$project_root/infra/compose/docker-compose.production.yml"}
audit_file=${DEPLOY_AUDIT_FILE:-/var/lib/valstara/deploy-audit.jsonl}
health_timeout=${DEPLOY_HEALTH_TIMEOUT_SECONDS:-60}
health_poll=${DEPLOY_HEALTH_POLL_SECONDS:-2}
success_outcome=${DEPLOY_AUDIT_SUCCESS_OUTCOME:-succeeded}

# rollback.sh sets this outcome. A rollback replaces an app that may be
# unhealthy or down, so it does not require a healthy one first, and it never
# starts another rollback: two bad releases would otherwise alternate forever.
rolling_back=false
[ "$success_outcome" != rollback_succeeded ] || rolling_back=true

usage() {
  printf '%s\n' "Usage: $0 <sha-tagged-image>" >&2
  exit 64
}

fail() {
  printf '%s\n' "$1" >&2
  exit 1
}

case ${1:-} in
  '' | -* ) usage ;;
esac

target_image=$1
case $target_image in
  *[!a-z0-9./:@_-]* | *: | *@ )
    fail 'The release image must be a lowercase SHA-tagged image reference.'
    ;;
esac

case $target_image in
  *:* | *@* ) ;;
  * ) fail 'The release image must include an immutable SHA tag or digest.' ;;
esac

release=${target_image##*:}
case $target_image in
  *@* ) release=${target_image##*@} ;;
esac

export VALSTARA_IMAGE=$target_image
export VALSTARA_RELEASE=$release

started_at=$(date -u +%Y-%m-%dT%H:%M:%SZ)
previous_image=''
migrations='[]'

compose() {
  docker compose -f "$compose_file" "$@"
}

health_status() {
  docker inspect --format '{{.State.Health.Status}}' "$1"
}

wait_for_healthy() {
  container_id=$1
  elapsed=0

  while [ "$elapsed" -le "$health_timeout" ]; do
    status=$(health_status "$container_id") || return 1
    if [ "$status" = healthy ]; then
      return 0
    fi

    elapsed=$((elapsed + health_poll))
    [ "$elapsed" -le "$health_timeout" ] || break
    sleep "$health_poll"
  done

  return 1
}

migrations_for_release() {
  compose exec -T postgres psql -X -q -A -t \
    -U "$VALSTARA_DB_USER" -d valstara_waitlist \
    -v ON_ERROR_STOP=1 \
    -c "SELECT COALESCE(json_agg(filename ORDER BY filename), '[]'::json)::text FROM migration_ledger WHERE applied_by_release = '$release';"
}

json_string_or_null() {
  value=$1
  if [ -z "$value" ]; then
    printf 'null'
  else
    printf '"%s"' "$value"
  fi
}

record() {
  outcome=$1
  completed_at=$(date -u +%Y-%m-%dT%H:%M:%SZ)

  umask 077
  mkdir -p "$(dirname -- "$audit_file")"
  printf '{"started_at":"%s","completed_at":"%s","image":"%s","release":"%s","previous_image":%s,"migrations":%s,"outcome":"%s"}\n' \
    "$started_at" "$completed_at" "$target_image" "$release" \
    "$(json_string_or_null "$previous_image")" "$migrations" "$outcome" \
    >>"$audit_file"
  sync "$audit_file"
}

capture_migrations_for_release() {
  recorded_migrations=$(migrations_for_release 2>/dev/null) || return 1
  migrations=$recorded_migrations
}

# The new app did not come up. Records why, returns to the last good release,
# and reports whether that worked. rollback.sh is told which image failed,
# because a failed restart can leave no container to read it from.
restart_failed() {
  record "$1"
  if [ "$rolling_back" = true ]; then
    fail "$2 This was already a rollback, so no other release was tried. The site may be down."
  fi
  if "$project_root/infra/deploy/rollback.sh" "$target_image"; then
    fail "$2 The site was rolled back to the last good release."
  fi
  fail "$2 The rollback failed too. The site may be down."
}

if ! current_container=$(compose ps -q app); then
  record current_container_lookup_failed
  fail 'The current app container could not be identified; deployment aborted.'
fi

if [ -z "$current_container" ] && [ "$rolling_back" = false ]; then
  record no_serving_container
  fail 'No currently serving app container was found; deployment aborted.'
fi

if [ -n "$current_container" ]; then
  if ! previous_image=$(docker inspect --format '{{.Config.Image}}' "$current_container") \
    || [ -z "$previous_image" ]; then
    record previous_image_lookup_failed
    fail 'The current app image could not be identified; deployment aborted.'
  fi
fi

if [ "$rolling_back" = false ] && ! wait_for_healthy "$current_container"; then
  record current_health_failed
  fail 'The current app is not healthy; deployment aborted to preserve the serving release. To return to the last good release, run infra/deploy/rollback.sh.'
fi

candidate_name="valstara-deploy-candidate-$(date +%s)"
candidate_created=false

cleanup() {
  status=$?
  if [ "$candidate_created" = true ]; then
    docker rm -f "$candidate_name" >/dev/null 2>&1 || true
  fi
  exit "$status"
}
trap cleanup EXIT

if ! compose pull app migrate; then
  record image_pull_failed
  fail 'Image pull failed; the serving app was not restarted.'
fi

if ! compose run --rm migrate; then
  capture_migrations_for_release || migrations='null'
  record migration_failed
  fail 'Migration failed; the serving app was not restarted.'
fi

if ! capture_migrations_for_release; then
  migrations='null'
  record migration_audit_query_failed
  fail 'Migration audit query failed; the serving app was not restarted.'
fi

if ! compose run -d --no-deps --name "$candidate_name" app >/dev/null; then
  record candidate_start_failed
  fail 'Candidate could not be started; the serving app was not restarted.'
fi
candidate_created=true

if ! wait_for_healthy "$candidate_name"; then
  record candidate_health_failed
  fail 'Candidate health check failed; the previous app remains serving.'
fi

if ! docker rm -f "$candidate_name" >/dev/null; then
  record candidate_cleanup_failed
  fail 'Candidate cleanup failed; the serving app was not restarted.'
fi
candidate_created=false

if ! compose up -d --no-deps --force-recreate app; then
  restart_failed restart_command_failed 'App restart command failed.'
fi

if ! current_container=$(compose ps -q app) || [ -z "$current_container" ]; then
  restart_failed restart_container_lookup_failed 'Restarted app container could not be identified.'
fi

if ! wait_for_healthy "$current_container"; then
  restart_failed restart_health_failed 'Restart health check failed.'
fi

# The maintenance worker runs the same image, so it moves to the same release:
# left behind, its jobs (mail dispatch, sweeps, counter repair, partner
# activation) keep running old code. It moves after the app is serving, so it
# never delays the switch or a rollback. A worker that is not running stays
# stopped: someone stopped it, and starting it would send mail.
if ! worker_container=$(compose ps -q maintenance); then
  record maintenance_lookup_failed
  fail 'The app is serving the new release, but the maintenance worker could not be identified; it was not updated.'
fi

if [ -n "$worker_container" ]; then
  if ! worker_image=$(docker inspect --format '{{.Config.Image}}' "$worker_container") \
    || [ -z "$worker_image" ]; then
    record maintenance_lookup_failed
    fail 'The app is serving the new release, but the maintenance worker image could not be identified; it was not updated.'
  fi

  if ! compose up -d --no-deps --force-recreate maintenance \
    || ! worker_container=$(compose ps -q maintenance) \
    || [ -z "$worker_container" ] \
    || ! wait_for_healthy "$worker_container"; then
    record maintenance_restart_failed
    # Back to the image that was running, so queued mail keeps going out. The
    # app stays: migrations are additive-first, so both releases run together.
    if (
      export VALSTARA_IMAGE="$worker_image"
      compose up -d --no-deps --force-recreate maintenance
    ); then
      fail "The app is serving the new release, but the maintenance worker did not become healthy on it; the worker was put back on $worker_image."
    fi
    fail "The app is serving the new release, but the maintenance worker did not become healthy on it and could not be put back on $worker_image. Restart it by hand."
  fi
fi

record "$success_outcome"
if [ -z "$worker_container" ]; then
  printf '%s\n' 'Warning: the maintenance worker is not running, so it was not started or updated.' >&2
fi
printf 'Deploy succeeded: %s\n' "$target_image"
