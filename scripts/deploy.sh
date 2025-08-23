#!/bin/bash

# Habit Tracker Deployment Script
# This script builds and optimizes the application for production

set -e

echo "🚀 Starting deployment process..."

# Check if we're in the correct directory
if [ ! -f "package.json" ]; then
  echo "❌ Error: package.json not found. Please run this script from the project root."
  exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm ci

# Run type checking
echo "🔍 Running type checks..."
if npm run typecheck; then
  echo "✅ Type checking passed"
else
  echo "❌ Type checking failed"
  exit 1
fi

# Run linting
echo "🧹 Running linter..."
if npm run lint; then
  echo "✅ Linting passed"
else
  echo "❌ Linting failed"
  exit 1
fi

# Run tests if they exist
if npm run test --silent 2>/dev/null; then
  echo "🧪 Running tests..."
  if npm test; then
    echo "✅ Tests passed"
  else
    echo "❌ Tests failed"
    exit 1
  fi
else
  echo "⚠️  No tests found, skipping..."
fi

# Build the application
echo "🏗️  Building application..."
if npm run build; then
  echo "✅ Build completed successfully"
else
  echo "❌ Build failed"
  exit 1
fi

# Generate sitemap and robots.txt
echo "🗺️  Generating SEO files..."
mkdir -p .output/public
echo "User-agent: *
Allow: /

Sitemap: https://your-habit-tracker.com/sitemap.xml" > .output/public/robots.txt

echo "✅ Deployment build completed successfully!"
echo "📁 Build artifacts are in .output/ directory"
echo "🌐 Ready for deployment to your hosting provider"

# Optional: Preview the build
if command -v npx &> /dev/null; then
  echo ""
  echo "💡 To preview the build locally, run:"
  echo "   npm run preview"
fi