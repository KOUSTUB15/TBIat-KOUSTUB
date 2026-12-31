#!/usr/bin/env bash
set -e

echo "=========================================="
echo "   TBI OS - GitHub Repository Setup"
echo "=========================================="
echo ""

if ! command -v git >/dev/null 2>&1; then
  echo "Error: Git is not installed. Please install Git first."
  exit 1
fi

read -p "Enter your GitHub username: " GH_USER
read -p "Enter your new repository name (e.g., tbi-os): " GH_REPO

if [ -z "$GH_USER" ] || [ -z "$GH_REPO" ]; then
  echo "Error: Username and repository name are required."
  exit 1
fi

REPO_URL="https://github.com/${GH_USER}/${GH_REPO}.git"

echo ""
echo "Initializing Git repository..."
git init
git branch -M main
git add .
git commit -m "Initial commit: TBI OS multi-portal platform with GitHub Gist sync"

if git remote get-url origin >/dev/null 2>&1; then
  git remote set-url origin "$REPO_URL"
else
  git remote add origin "$REPO_URL"
fi

echo ""
echo "Pushing to ${REPO_URL}..."
git push -u origin main

echo ""
echo "Done! Next steps on GitHub:"
echo "1. Open https://github.com/${GH_USER}/${GH_REPO}/settings/pages"
echo "2. Under 'Build and deployment' -> Source, select 'GitHub Actions'."
echo "3. Wait ~60 seconds for the workflow to finish, then visit:"
echo "   https://${GH_USER}.github.io/${GH_REPO}/"
