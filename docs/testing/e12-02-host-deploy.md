# E12-02 — First deploy from GHCR on the production host

Run on the production host on 2026-12-09, from `/opt/valstara/prelaunch` at
`d9c87d1`, with the production settings loaded from
`/etc/valstara/production.env`. The raw audit records are copied unchanged
from the host into [`e12-02-deploy-audit.jsonl`](e12-02-deploy-audit.jsonl).

## Before the deploy: no published tag could be pulled

The first pull of a published image on the host failed for every tag:
`manifests/sha256:f42594… not found`. The image workflow pushed an index with
attestation children, and its keep-three retention step had deleted a child
that both remaining tagged indexes referenced. PR #275 fixed the workflow
before this run. Each commit is now one plain manifest labelled with its SHA.
The merge commit's image, `d9c87d12…`, was the first one the host could pull,
in 49 s.

## 1. First start and a real deploy

The stack was first started with `docker compose up -d --wait` on
`ghcr.io/borislovrenovic/valstara-prelaunch:d9c87d12ad518eacbd6d7e1588911018fcde2e36`,
because `deploy.sh` refuses to run without a serving app. All six services
became healthy, and the migration service applied `0001` to `0078`.

`infra/deploy/deploy.sh` then deployed that image from GHCR. It pulled, ran
the migration service, health-gated a candidate container and recreated the
serving app, which became a new container. It took 52 s. The first audit
record is `outcome: succeeded`, and its `migrations` field lists the 78
ledger files whose `applied_by_release` is that release.

Only one pullable image existed at the time, so the target and previous image
are the same reference. Deploying from one release to a different one is
E12-03's timed drill.

## 2. Induced health-check failure

A deliberately unhealthy image was built `FROM` the serving image with
`HEALTHCHECK … CMD exit 1`. It was pushed to a temporary registry bound to the
host's loopback (`127.0.0.1:5000`) and deployed with
`DEPLOY_HEALTH_TIMEOUT_SECONDS=30`:

```
deploy exit code: 1
Candidate health check failed; the previous app remains serving.
serving container unchanged: yes
serving image: ghcr.io/borislovrenovic/valstara-prelaunch:d9c87d12ad518eacbd6d7e1588911018fcde2e36
serving health: healthy
leftover candidates: 0
```

The second audit record is `outcome: candidate_health_failed`, with the
serving image as `previous_image` and an empty migration list, because the
ledger held nothing for that release. The temporary registry and the
unhealthy image were then removed.

## 3. The E1-11 slice on the host

A signup was posted through Caddy over TLS to `/api/signup`, from a
throwaway Docker network in Cloudflare's `173.245.48.0/24` range. This is the
same technique as `assert-production-stack.mjs`, because the origin admits
only Cloudflare peers. The network was detached and removed afterwards. The
address was Resend's test inbox `delivered@resend.dev`, so no person's data
was used. Turnstile ran with Cloudflare's always-pass test pair, which is the
interim setting until E12-05 switches to the live keys.

| Check                                | Result                                                                      |
| ------------------------------------ | --------------------------------------------------------------------------- |
| First submission                     | `200 {"status":"pending", …}`                                               |
| Identical second submission          | `200`, the same body                                                        |
| `subscriber` rows                    | 1, `pending`                                                                |
| `verification_token` rows            | 1 `verify`, plus the 1 `unsubscribe` token minted with the queued mail      |
| `email_send` rows                    | 1, template `verification_test`, provider `resend`, state `sent`, accepted |

The double submission created no second row and no second email. The
maintenance worker dispatched the queued verification mail through the live
Resend key, and Resend accepted it.

The pending test subscriber remains in the production database. It is
unverified, so nothing counts it (standing rule 2), and it is to be erased
through the data-subject-rights path before launch.

## Audit file permissions

`DEPLOY_AUDIT_FILE` is `/var/lib/valstara/deploy-audit.jsonl`. The directory
is `drwx------ root:root` and the file is `-rw------- root:root`, because
`deploy.sh` writes under `umask 077`. No container mounts the file or its
directory; the maintenance worker mounts only the separate `seed-secrets`
subdirectory, read-only. Caddy serves only proxied application routes, so
neither path is publicly reachable.
