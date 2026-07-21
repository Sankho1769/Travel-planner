# Deploying to AWS App Runner

Two App Runner services (backend API, frontend static site), each built from
a Docker image stored in ECR, with secrets pulled from Secrets Manager and
logs shipped to CloudWatch automatically — App Runner does that last part
with zero extra configuration.

## Prerequisites

- AWS CLI v2, authenticated (`aws sts get-caller-identity` should work)
- Docker, running locally
- `AWS_ACCOUNT_ID` known: `aws sts get-caller-identity --query Account --output text`
- A Supabase project with the Phase 1–11 migrations already applied
- API keys for OpenAI, Google Maps, OpenWeather, and Amadeus (see each phase's README section for where they're used)

All scripts live in `scripts/deploy/` and read shared config from
`scripts/deploy/env.sh`. Set `AWS_REGION` and `AWS_ACCOUNT_ID` as
environment variables before running anything, e.g.:

```bash
export AWS_REGION=us-east-1
export AWS_ACCOUNT_ID=123456789012
```

## 1. One-time infrastructure setup

```bash
cd scripts/deploy
./setup-infra.sh
```

This creates:
- Two ECR repositories (`ai-travel-planner-backend`, `ai-travel-planner-frontend`)
- `AppRunnerECRAccessRole-ai-travel-planner` — lets App Runner pull images from your private ECR repos
- `AppRunnerInstanceRole-ai-travel-planner` — lets the **running backend container** read the one secret it needs from Secrets Manager (scoped to `ai-travel-planner/backend-*` only, nothing broader)

Re-running it is safe; every step checks before creating.

## 2. Secrets Manager

```bash
cp infra/secrets/backend-secrets.example.json infra/secrets/backend-secrets.json
# fill in real values — this file is gitignored, never commit it
cd scripts/deploy
./create-secrets.sh
```

This creates one JSON secret (`ai-travel-planner/backend`) holding every
backend credential. App Runner references individual keys inside it
(`RuntimeEnvironmentSecrets` in `infra/apprunner/backend-service.template.json`)
so the container gets them as normal environment variables at startup —
your app code doesn't need to know Secrets Manager exists at all.

## 3. Deploy the backend first

```bash
cd scripts/deploy
./push-backend.sh
./deploy-apprunner.sh backend <SECRET_ARN>
```

`<SECRET_ARN>` is printed at the end of `create-secrets.sh`. This creates
the App Runner service with:
- Health check on `GET /api/health` (built in Phase 1)
- `AutoDeploymentsEnabled: true` — pushing a new image to the `:latest` tag redeploys automatically, no extra step needed after the first deploy
- 1 vCPU / 2 GB — adjust in `infra/apprunner/backend-service.template.json` if needed

Note the `ServiceUrl` App Runner prints (e.g. `xxxx.us-east-1.awsapprunner.com`) — the frontend build needs it next.

## 4. Deploy the frontend

The frontend is a static Vite build — `VITE_API_BASE_URL` gets **compiled
into the JS bundle at build time**, not read at container runtime. That
means the backend must be deployed first, so its URL is known:

```bash
cd scripts/deploy
BACKEND_PUBLIC_URL="https://<backend-service-url>/api" \
GOOGLE_MAPS_JS_KEY="<your Maps JS API key>" \
./push-frontend.sh
./deploy-apprunner.sh frontend
```

## 5. Close the CORS loop

The backend's `CLIENT_URL` env var (used for CORS and cookie scoping) was
set to a placeholder in step 3, since the frontend URL didn't exist yet.
Now that it does:

```bash
cd scripts/deploy
./deploy-apprunner.sh backend <SECRET_ARN> "https://<frontend-service-url>"
```

This calls `start-deployment` on the existing backend service with the
real `CLIENT_URL`, rather than creating a duplicate.

## CI/CD (optional, recommended)

`.github/workflows/deploy-backend.yml` and `deploy-frontend.yml` do steps
3–4 automatically on every push to `main` that touches their respective
folder. To enable them:

1. Set up an IAM role for GitHub's OIDC provider with permission to push to ECR and call `apprunner:StartDeployment` (AWS's GitHub Actions OIDC guide covers the trust policy)
2. Add repo secrets: `AWS_DEPLOY_ROLE_ARN`, and for the frontend workflow, `BACKEND_PUBLIC_URL` + `GOOGLE_MAPS_JS_KEY`

## Logs and monitoring (CloudWatch)

App Runner ships stdout/stderr from both services to CloudWatch Logs
automatically — no setup needed. Find them at:

```
/aws/apprunner/ai-travel-planner-backend/<service-id>/application
/aws/apprunner/ai-travel-planner-frontend/<service-id>/application
```

The backend's Winston logger (Phase 1) writes JSON in production, so
CloudWatch Logs Insights queries against structured fields work out of
the box, e.g.:

```
fields @timestamp, level, message
| filter level = "error"
| sort @timestamp desc
```

App Runner also auto-creates basic CloudWatch metrics (CPU, memory,
request count, latency, 4xx/5xx) per service — visible under
App Runner → your service → Metrics, or in CloudWatch directly.

## Updating a deployed service

Push a new image to `:latest` — `AutoDeploymentsEnabled: true` picks it up
within a couple minutes with no manual redeploy step:

```bash
cd scripts/deploy
./push-backend.sh   # or push-frontend.sh
```

## Rolling back

App Runner keeps deployment history. In the console: your service →
Activity → select a previous successful deployment → Deploy this
version. Via CLI, redeploy an older image tag (every push also tags
with the git SHA, not just `:latest` — see the GitHub Actions workflows).

## Cost note

App Runner bills for provisioned compute while a service is running (no
free "scale to zero" for App Runner specifically) plus a small per-vCPU
active-request rate. The frontend's 0.25 vCPU / 0.5 GB config and the
backend's 1 vCPU / 2 GB config in the templates are reasonable starting
points for a low-traffic deployment — check current App Runner pricing
before committing to a production traffic level, and add an
`AutoScalingConfiguration` with a `MaxSize` cap if you expect load spikes,
to bound cost.
