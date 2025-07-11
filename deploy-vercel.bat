@echo off
REM 🚀 Quick Vercel Deployment Script for Windows
REM Run this script to deploy your app to Vercel

echo 🚀 Starting Vercel deployment...

REM Check if Vercel CLI is installed
vercel --version >nul 2>&1
if %errorlevel% neq 0 (
    echo 📦 Installing Vercel CLI...
    npm install -g vercel@latest
)

REM Check if logged in to Vercel
vercel whoami >nul 2>&1
if %errorlevel% neq 0 (
    echo 🔐 Please login to Vercel...
    vercel login
)

REM Install dependencies
echo 📦 Installing dependencies...
pnpm install --frozen-lockfile

REM Build the project
echo 🏗️ Building project...
pnpm build

REM Deploy to Vercel
echo 🚀 Deploying to Vercel...
vercel --prod

echo ✅ Deployment complete!
echo 🌐 Your app should be live at your Vercel URL
echo.
echo 📋 Don't forget to:
echo    1. Set up your Supabase environment variables in Vercel Dashboard
echo    2. Run the SQL from supabase-setup.sql in your Supabase project
echo    3. Configure your custom domain (optional)
echo.
echo 📖 For detailed setup instructions, see VERCEL-DEPLOYMENT-GUIDE.md

pause
