#!/usr/bin/env bash
# Usage: BACKEND_PUBLIC_URL=https://xxxx.awsapprunner.com/api \
#        GOOGLE_MAPS_JS_KEY=xxxx \
#        ./push-frontend.sh
#
# Run this AFTER the backend is deployed and you know its App Runner URL —
# VITE_API_BASE_URL is compiled into the static JS bundle, not read at
# container runtime, so the backend URL must be known before this build.
set -euo pipefail
cd "$(dirname "$0")"
source ./env.sh

: "${BACKEND_PUBLIC_URL:?Set BACKEND_PUBLIC_URL to the deployed backend's /api URL}"
: "${GOOGLE_MAPS_JS_KEY:=}"

echo "==> Logging in to ECR"
aws ecr get-login-password --region "$AWS_REGION" | docker login --username AWS --password-stdin "$ECR_REGISTRY"

echo "==> Building frontend image with VITE_API_BASE_URL=$BACKEND_PUBLIC_URL"
docker build \
  --build-arg VITE_API_BASE_URL="$BACKEND_PUBLIC_URL" \
  --build-arg VITE_GOOGLE_MAPS_API_KEY="$GOOGLE_MAPS_JS_KEY" \
  -t "$FRONTEND_IMAGE_URI" ../../frontend

echo "==> Pushing $FRONTEND_IMAGE_URI"
docker push "$FRONTEND_IMAGE_URI"

echo "==> Done"
