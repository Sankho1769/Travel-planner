#!/usr/bin/env bash
# Usage: cp ../../infra/secrets/backend-secrets.example.json ../../infra/secrets/backend-secrets.json
#        (fill in real values, this file is gitignored)
#        ./create-secrets.sh
set -euo pipefail
cd "$(dirname "$0")"
source ./env.sh

SECRETS_FILE="../../infra/secrets/backend-secrets.json"
if [ ! -f "$SECRETS_FILE" ]; then
  echo "Missing $SECRETS_FILE — copy backend-secrets.example.json, fill in real values, and re-run." >&2
  exit 1
fi

if aws secretsmanager describe-secret --secret-id "$SECRET_NAME" --region "$AWS_REGION" >/dev/null 2>&1; then
  echo "==> Secret exists, updating value"
  aws secretsmanager put-secret-value \
    --secret-id "$SECRET_NAME" \
    --secret-string "file://$SECRETS_FILE" \
    --region "$AWS_REGION"
else
  echo "==> Creating secret"
  aws secretsmanager create-secret \
    --name "$SECRET_NAME" \
    --secret-string "file://$SECRETS_FILE" \
    --region "$AWS_REGION"
fi

SECRET_ARN=$(aws secretsmanager describe-secret --secret-id "$SECRET_NAME" --region "$AWS_REGION" --query ARN --output text)
echo "==> Secret ARN (needed for deploy-apprunner.sh): $SECRET_ARN"
