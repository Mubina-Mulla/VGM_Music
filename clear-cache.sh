#!/bin/bash

# VGM Music - Clear Browser Cache & Rebuild
# This script clears all cache and forces a fresh build

echo "🧹 Clearing VGM Music Cache..."
echo ""

# 1. Clear npm cache
echo "📦 Clearing npm cache..."
npm cache clean --force

# 2. Remove node_modules and package-lock
echo "🗑️  Removing node_modules..."
rm -rf node_modules
rm -f package-lock.json

# 3. Clear Vite cache
echo "⚡ Clearing Vite cache..."
rm -rf .vite
rm -rf dist
rm -rf build

# 4. Clear browser cache directories (if applicable)
echo "🌐 Clearing browser cache..."
rm -rf ~/.cache/google-chrome/Default/Cache
rm -rf ~/Library/Caches/Google/Chrome
rm -rf ~/Library/Caches/com.apple.Safari

# 5. Reinstall dependencies
echo "📥 Reinstalling dependencies..."
npm install

# 6. Start fresh dev server
echo ""
echo "✅ Cache cleared! Starting development server..."
echo ""
echo "🚀 Please do the following in your browser:"
echo "   1. Open DevTools (F12)"
echo "   2. Right-click on Reload button"
echo "   3. Select 'Empty Cache and Hard Reload'"
echo "   4. Or press: Ctrl+Shift+Delete (Clear browsing data)"
echo ""

npm run dev
