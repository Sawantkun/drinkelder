#!/bin/bash
# dev.sh — start Shopify theme dev server with live preview

set -e

STORE="drink-elder.myshopify.com"

echo "→ Starting Shopify dev server for $STORE..."
echo "   A live preview URL will appear below once ready."
echo "   Changes to local files will reflect instantly in the preview."
echo "   Press Ctrl+C to stop."
echo ""

shopify theme dev --store "$STORE"
