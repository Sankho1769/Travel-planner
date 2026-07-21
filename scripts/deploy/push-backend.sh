#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
source ./env.sh

echo "==> Logging in to ECR"
aws ecr get-login-password --region "$AWS_REGION" | docker login --username AWS --password-stdin "$ECR_REGISTRY"

echo "==> Building backend image"
docker build -t "$BACKEND_IMAGE_URI" ../../backend

echo "==> Pushing $BACKEND_IMAGE_URI"
docker push "$BACKEND_IMAGE_URI"

echo "==> Done"
