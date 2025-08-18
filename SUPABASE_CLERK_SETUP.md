# Career Path AI - Supabase and Clerk Setup

This document provides detailed instructions for setting up Supabase and Clerk for the Career Path AI application.

## Supabase Setup

### 1. Create a Supabase Project

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Click "New Project"
3. Enter your project details:
   - Name: `career-path-ai`
   - Database password: Set a strong password
   - Region: Choose the nearest region
4. Click "Create Project"

### 2. Get API Credentials

After your project is created, navigate to:

- Project Settings > API
- Copy the following values:
  - Project URL (NEXT_PUBLIC_SUPABASE_URL)
  - anon public key (NEXT_PUBLIC_SUPABASE_ANON_KEY)

### 3. Enable UUID Extension

In the Supabase SQL editor, run:

```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
```

### 4. Create Database Tables

Execute the SQL commands in `INITIAL_SCHEMA.sql`:

1. In the Supabase dashboard, go to Table Editor
2. Click "SQL Editor" in the left sidebar
3. Copy and paste the contents of `INITIAL_SCHEMA.sql`
4. Click "Run" to create the tables

## Clerk Setup

### 1. Create a Clerk Application

1. Go to [Clerk Dashboard](https://dashboard.clerk.com/)
2. Click "Add Application"
3. Enter application name: `career-path-ai`
4. Select "Next.js" as the framework
5. Click "Create Application"

### 2. Get API Keys

In your Clerk application dashboard:

1. Go to "API Keys"
2. Copy the following values:
   - Publishable Key (NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY)
   - Secret Key (CLERK_SECRET_KEY)

## Environment Variables

Create a `.env.local` file in your project root with these variables:

```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_XXXXXXXXXXXXXXXXXXXXXXXX
CLERK_SECRET_KEY=your-clerk-secret-key

# Supabase Database
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# AI Service (Optional)
OPENAI_API_KEY=your-openai-key
ANTHROPIC_API_KEY=your-anthropic-key
```

Replace the placeholder values with your actual keys from Supabase and Clerk.

## Testing the Setup

After configuring your environment variables:

1. Run the development server: `npm run dev`
2. Visit `http://localhost:3000`
3. You should see the Career Path AI homepage
4. Click "Start Planning Now" to begin a career planning session

If you encounter any issues:

- Verify all environment variables are correctly set
- Check that the Supabase database tables were created
- Ensure you have internet connectivity to access Supabase and Clerk services
