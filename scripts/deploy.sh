#!/usr/bin/env bash
set -euo pipefail

echo "Running automated tests..."
npm test

echo "Creating pre-deploy database backup..."
npm run backup

echo "Deploying to Vercel..."
npx vercel --prod --yes
