#!/usr/bin/env bash
# Usage:
#   ./deploy-apprunner.sh backend  <SECRET_ARN> <CLIENT_URL>
#   ./deploy-apprunner.sh frontend
#
# Run backend first, note its ServiceUrl in the output, then use that
# (plus /api) as BACKEND_PUBLIC_URL for push-frontend.sh, then run
# `./deploy-apprunner.sh frontend`. Once the frontend URL is known, re-run
# the backend step with the real CLIENT_URL so CORS allows it.
set -euo pipefail
cd "$(dirname "$0")"
source ./env.sh

TARGET="${1:?Specify 'backend' or 'frontend'}"
ACCESS_ROLE_ARN=$(aws iam get-role --role-name "$ECR_ACCESS_ROLE_NAME" --query 'Role.Arn' --output text)

deploy_service() {
  local service_name="$1" rendered_file="$2"
  if aws apprunner describe-service --service-arn "$(service_arn "$service_name")" >/dev/null 2>&1; then
    echo "==> Service $service_name exists — starting a new deployment of the latest image"
    aws apprunner start-deployment --service-arn "$(service_arn "$service_name")" --region "$AWS_REGION"
  else
    echo "==> Creating service $service_name"
    aws apprunner create-service --cli-input-json "file://$rendered_file" --region "$AWS_REGION"
  fi
}

service_arn() {
  aws apprunner list-services --region "$AWS_REGION" \
    --query "ServiceSummaryList[?ServiceName=='$1'].ServiceArn" --output text
}

if [ "$TARGET" = "backend" ]; then
  SECRET_ARN="${2:?Pass the Secrets Manager secret ARN (from create-secrets.sh output)}"
  CLIENT_URL="${3:-https://placeholder.invalid}"

  sed \
    -e "s#__ACCESS_ROLE_ARN__#${ACCESS_ROLE_ARN}#g" \
    -e "s#__BACKEND_IMAGE_URI__#${BACKEND_IMAGE_URI}#g" \
    -e "s#__INSTANCE_ROLE_ARN__#$(aws iam get-role --role-name "$INSTANCE_ROLE_NAME" --query 'Role.Arn' --output text)#g" \
    -e "s#__SECRET_ARN__#${SECRET_ARN}#g" \
    -e "s#__CLIENT_URL__#${CLIENT_URL}#g" \
    ../../infra/apprunner/backend-service.template.json > /tmp/backend-service.json

  deploy_service "ai-travel-planner-backend" /tmp/backend-service.json

elif [ "$TARGET" = "frontend" ]; then
  sed \
    -e "s#__ACCESS_ROLE_ARN__#${ACCESS_ROLE_ARN}#g" \
    -e "s#__FRONTEND_IMAGE_URI__#${FRONTEND_IMAGE_URI}#g" \
    ../../infra/apprunner/frontend-service.template.json > /tmp/frontend-service.json

  deploy_service "ai-travel-planner-frontend" /tmp/frontend-service.json

else
  echo "First argument must be 'backend' or 'frontend'" >&2
  exit 1
fi

echo "==> Service URL:"
aws apprunner list-services --region "$AWS_REGION" \
  --query "ServiceSummaryList[?ServiceName=='ai-travel-planner-${TARGET}'].ServiceUrl" --output text
