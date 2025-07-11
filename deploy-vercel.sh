#!/bin/bash

# 🚀 Quick Vercel Deployment Script
# Run this script to deploy your app to Vercel

echo "🚀 Starting Vercel deployment..."

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo "📦 Installing Vercel CLI..."
    npm install -g vercel@latest
fi

# Check if logged in to Vercel
if ! vercel whoami &> /dev/null; then
    echo "🔐 Please login to Vercel..."
    vercel login
fi

# Install dependencies
echo "📦 Installing dependencies..."
pnpm install --frozen-lockfile

# Build the project
echo "🏗️ Building project..."
pnpm build

# Deploy to Vercel
echo "🚀 Deploying to Vercel..."
vercel --prod

echo "✅ Deployment complete!"
echo "🌐 Your app should be live at your Vercel URL"
echo ""
echo "📋 Don't forget to:"
echo "   1. Set up your Supabase environment variables in Vercel Dashboard"
echo "   2. Run the SQL from supabase-setup.sql in your Supabase project"
echo "   3. Configure your custom domain (optional)"
echo ""
echo "📖 For detailed setup instructions, see VERCEL-DEPLOYMENT-GUIDE.md"
