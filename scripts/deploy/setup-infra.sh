#!/usr/bin/env bash
# One-time infrastructure setup. Safe to re-run — every command is idempotent
# (uses `|| true` / `describe` checks where AWS doesn't no-op on its own).
set -euo pipefail
cd "$(dirname "$0")"
source ./env.sh

echo "==> Creating ECR repositories"
aws ecr describe-repositories --repository-names "$BACKEND_ECR_REPO" --region "$AWS_REGION" >/dev/null 2>&1 \
  || aws ecr create-repository --repository-name "$BACKEND_ECR_REPO" --region "$AWS_REGION" --image-scanning-configuration scanOnPush=true
aws ecr describe-repositories --repository-names "$FRONTEND_ECR_REPO" --region "$AWS_REGION" >/dev/null 2>&1 \
  || aws ecr create-repository --repository-name "$FRONTEND_ECR_REPO" --region "$AWS_REGION" --image-scanning-configuration scanOnPush=true

echo "==> Creating IAM role: $ECR_ACCESS_ROLE_NAME (lets App Runner pull from ECR)"
aws iam get-role --role-name "$ECR_ACCESS_ROLE_NAME" >/dev/null 2>&1 || \
  aws iam create-role \
    --role-name "$ECR_ACCESS_ROLE_NAME" \
    --assume-role-policy-document file://../../infra/iam/ecr-access-role-trust-policy.json
aws iam attach-role-policy \
  --role-name "$ECR_ACCESS_ROLE_NAME" \
  --policy-arn arn:aws:iam::aws:policy/service-role/AWSAppRunnerServicePolicyForECRAccess

echo "==> Creating IAM role: $INSTANCE_ROLE_NAME (lets the running container read Secrets Manager)"
aws iam get-role --role-name "$INSTANCE_ROLE_NAME" >/dev/null 2>&1 || \
  aws iam create-role \
    --role-name "$INSTANCE_ROLE_NAME" \
    --assume-role-policy-document file://../../infra/iam/instance-role-trust-policy.json

sed "s/REGION/${AWS_REGION}/; s/ACCOUNT_ID/${AWS_ACCOUNT_ID}/" \
  ../../infra/iam/instance-role-secrets-policy.json > /tmp/instance-role-secrets-policy.json
aws iam put-role-policy \
  --role-name "$INSTANCE_ROLE_NAME" \
  --policy-name "ReadAppSecrets" \
  --policy-document file:///tmp/instance-role-secrets-policy.json

echo "==> Done. Role ARNs (you'll need these for deploy-apprunner.sh):"
aws iam get-role --role-name "$ECR_ACCESS_ROLE_NAME" --query 'Role.Arn' --output text
aws iam get-role --role-name "$INSTANCE_ROLE_NAME" --query 'Role.Arn' --output text
