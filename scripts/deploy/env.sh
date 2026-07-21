#!/usr/bin/env bash
# Source this from other deploy scripts: `source "$(dirname "$0")/env.sh"`
set -euo pipefail

: "${AWS_REGION:=us-east-1}"
: "${AWS_ACCOUNT_ID:?Set AWS_ACCOUNT_ID (aws sts get-caller-identity --query Account --output text)}"

BACKEND_ECR_REPO="ai-travel-planner-backend"
FRONTEND_ECR_REPO="ai-travel-planner-frontend"
SECRET_NAME="ai-travel-planner/backend"
ECR_ACCESS_ROLE_NAME="AppRunnerECRAccessRole-ai-travel-planner"
INSTANCE_ROLE_NAME="AppRunnerInstanceRole-ai-travel-planner"

BACKEND_IMAGE_URI="${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${BACKEND_ECR_REPO}:latest"
FRONTEND_IMAGE_URI="${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${FRONTEND_ECR_REPO}:latest"
ECR_REGISTRY="${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"
