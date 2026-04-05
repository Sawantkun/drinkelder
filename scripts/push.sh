#!/bin/bash
# push.sh — commit & push to GitHub, then push to Shopify

set -e

STORE="drink-elder.myshopify.com"

# ── GitHub ───────────────────────────────────────────────────────────────────
echo "→ Staging all changes..."
git add .

# Use provided commit message or prompt for one
if [ -n "$1" ]; then
  COMMIT_MSG="$1"
else
  read -rp "Commit message: " COMMIT_MSG
  if [ -z "$COMMIT_MSG" ]; then
    COMMIT_MSG="update theme"
  fi
fi

git commit -m "$COMMIT_MSG" || echo "Nothing new to commit, continuing..."

echo "→ Pushing to GitHub..."
git push

# ── Shopify ───────────────────────────────────────────────────────────────────
read -rp "Push to Shopify ($STORE)? [y/N] " CONFIRM
if [[ "$CONFIRM" =~ ^[Yy]$ ]]; then
  echo "→ Pushing to Shopify..."
  shopify theme push --store "$STORE"
  echo ""
  echo "✓ Done — code is live on GitHub and Shopify."
else
  echo ""
  echo "✓ Done — code is live on GitHub. Shopify push skipped."
fi
