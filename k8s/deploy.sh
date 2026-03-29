#!/usr/bin/env bash
# deploy.sh — Apply all Kubernetes manifests for mood-tracker
# Usage: ./k8s/deploy.sh [context]
set -euo pipefail

CONTEXT="${1:-$(kubectl config current-context)}"
echo "Deploying to Kubernetes context: $CONTEXT"

kubectl --context "$CONTEXT" apply -f k8s/namespace.yaml

# Database
kubectl --context "$CONTEXT" apply -f k8s/database/secret.yaml
kubectl --context "$CONTEXT" apply -f k8s/database/pvc.yaml
kubectl --context "$CONTEXT" apply -f k8s/database/deployment.yaml

echo "Waiting for PostgreSQL to be ready..."
kubectl --context "$CONTEXT" -n mood-tracker wait --for=condition=ready pod \
  -l app=postgres --timeout=120s

# Backend
kubectl --context "$CONTEXT" apply -f k8s/backend/configmap.yaml
kubectl --context "$CONTEXT" apply -f k8s/backend/secret.yaml
kubectl --context "$CONTEXT" apply -f k8s/backend/deployment.yaml

echo "Waiting for backend to be ready..."
kubectl --context "$CONTEXT" -n mood-tracker rollout status deployment/mood-tracker-backend --timeout=120s

# Ingress
kubectl --context "$CONTEXT" apply -f k8s/ingress/ingress.yaml

echo ""
echo "✅ Deployment complete!"
echo "   Namespace:  mood-tracker"
echo "   Backend:    $(kubectl --context "$CONTEXT" -n mood-tracker get svc backend-service -o jsonpath='{.status.loadBalancer.ingress[0].ip}' 2>/dev/null || echo 'see ingress')"
kubectl --context "$CONTEXT" -n mood-tracker get pods
