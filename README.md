# Financial Tools

A collection of simple financial calculators to help you make better money decisions.

## Tools Available

### 1. Can I Afford This?
A simple calculator that tells you whether you can afford a one-time purchase based on your:
- Monthly Income
- Monthly Expenses  
- Current Savings
- Purchase Amount

**Results:**
- ✅ **Yes** - You can afford it with your monthly surplus
- ⚠️ **Using savings** - You can afford it using your savings
- ❌ **Not recommended** - Better to save more first

### 2. FIRE Calculator
Calculate when you can achieve Financial Independence and Retire Early based on your:
- Current Age & Target Retirement Age
- Current Savings & Monthly Expenses
- Monthly Contribution & Expected Annual Return

**Results:**
- Required FIRE amount to retire
- Years to achieve FIRE
- Financial status (On Track, Ahead, Behind)

### 3. Money Duration Calculator
Find out how long your money will last based on your:
- Current Savings
- Monthly Expenses
- Additional Monthly Income (Optional)

**Results:**
- Exact duration in years and months
- End date when money runs out
- Financial recommendations

## Setup

### 1. Install Dependencies
```bash
pnpm install
```

### 2. Setup Supabase
1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Run the SQL script from `supabase-setup.sql` in your Supabase SQL editor
3. Copy your project URL and anon key

### 3. Environment Variables
Copy `.env.local.example` to `.env.local` and fill in your Supabase details:

```bash
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

### 4. Run Development Server
```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## Features

- **Clean Landing Page** - Overview of all available tools
- **Responsive Design** - Works on desktop and mobile
- **Dark/Light Mode** - Automatic theme switching
- **Session Sharing** - Share calculation results via unique URLs
- **Supabase Integration** - Reliable data persistence

## Tech Stack

- **Next.js 15** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Supabase** - Database and backend
- **Shadcn/ui** - UI components
- **Lucide** - Icons

## Database Schema

### afford_sessions
| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Session identifier (primary key) |
| income | Numeric | Monthly income in rupees |
| expenses | Numeric | Monthly expenses in rupees |
| savings | Numeric | Current savings in rupees |  
| purchase | Numeric | Purchase amount in rupees |
| result | Text | "yes", "savings", or "no" |
| note | Text | Explanation message |
| created_at | Timestamp | Auto-generated |

## Routes

- `/` - Landing page with tool cards
- `/can-i-afford-this` - Calculator form
- `/can-i-afford-this/[sessionId]` - Saved calculation result
- `/fire-calculator` - FIRE Calculator tool
- `/money-duration` - Money Duration Calculator tool

## Future Tools

This landing page is designed to easily add more financial tools:
- Loan calculator
- Investment planner  
- Budget tracker
- SIP calculator
- And more...

## 🚀 Deployment

This project is optimized for **Vercel** deployment with Supabase backend.

### Quick Deploy:
- **[Vercel](https://vercel.com)** (Recommended) - Perfect for Next.js apps

### 📋 Pre-deployment Checklist:
1. ✅ Set up Supabase project
2. ✅ Configure environment variables 
3. ✅ Push code to GitHub
4. ✅ Connect Vercel to GitHub

**📖 For detailed deployment instructions, see [VERCEL-DEPLOYMENT-GUIDE.md](./VERCEL-DEPLOYMENT-GUIDE.md)**

## 🏗️ Architecture

```
├── apps/web/                 # Next.js application
├── packages/                 # Shared packages
│   ├── auth/                # Authentication logic
│   ├── ui/                  # Shared UI components
│   └── utils/               # Utility functions
└── supabase/                # Database migrations
```