#!/bin/sh
set -eu

project_root=$(CDPATH= cd -- "$(dirname -- "$0")/../.." && pwd)
audit_file=${DEPLOY_AUDIT_FILE:-/var/lib/valstara/deploy-audit.jsonl}
compose_file=${DEPLOY_COMPOSE_FILE:-"$project_root/infra/compose/docker-compose.production.yml"}

[ -r "$audit_file" ] || {
  printf '%s\n' 'No durable deployment audit record is available for rollback.' >&2
  exit 1
}

# Compose interpolates the whole file before it lists containers, and the
# production file requires an image and a release. Only deploy.sh exports
# those, so the lookup supplies inert values when they are unset; `ps` uses
# neither (E12-03).
app_containers() {
  VALSTARA_IMAGE=${VALSTARA_IMAGE:-rollback-lookup:unused} \
    VALSTARA_RELEASE=${VALSTARA_RELEASE:-rollback-lookup} \
    docker compose -f "$compose_file" ps "$@" -q app
}

# The image to leave. deploy.sh passes the one that just failed; by hand, it
# is read from the app's container. `ps` hides a container that has stopped,
# which is when a rollback matters most, so those come second. `ps --all` also
# lists one-off containers (a deploy's candidate), and they are not the app.
current_image=${1:-}
if [ -z "$current_image" ]; then
  current_container=$(app_containers)
  if [ -z "$current_container" ]; then
    for container in $(app_containers --all); do
      one_off=$(docker inspect --format '{{index .Config.Labels "com.docker.compose.oneoff"}}' "$container")
      [ "$one_off" = True ] || current_container=$container
    done
  fi
  [ -n "$current_container" ] || {
    printf '%s\n' 'No currently serving app container was found; rollback aborted.' >&2
    exit 1
  }
  current_image=$(docker inspect --format '{{.Config.Image}}' "$current_container")
fi

# The newest other release that was fully good. A completed rollback counts:
# skipping it would return to the release that was rolled back from.
previous_image=$(sed -n \
  's/.*"image":"\([a-z0-9./:@_-]*\)".*"outcome":"\(rollback_\)\{0,1\}succeeded".*/\1/p' \
  "$audit_file" \
  | awk -v current="$current_image" '$0 != current { previous = $0 } END { print previous }')

[ -n "$previous_image" ] || {
  printf '%s\n' 'No previous successful release is available for rollback.' >&2
  exit 1
}

DEPLOY_AUDIT_SUCCESS_OUTCOME=rollback_succeeded \
  exec "$project_root/infra/deploy/deploy.sh" "$previous_image"
