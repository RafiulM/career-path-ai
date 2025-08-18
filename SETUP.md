# Career Path AI - Setup Instructions

To get started with Career Path AI, you'll need to set up the required environment variables and database schema.

## Environment Variables

Create a `.env.local` file in the root of your project with the following variables:

```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_XXXXXXXXXXXXXXXXXXXXXXXX
CLERK_SECRET_KEY=your-clerk-secret-key

# Supabase Database
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# AI Service (Choose one or more)
OPENAI_API_KEY=your-openai-key
ANTHROPIC_API_KEY=your-anthropic-key
GOOGLE_GENERATIVE_AI_API_KEY=your-google-ai-key
```

## Database Schema

Execute the SQL commands in `INITIAL_SCHEMA.sql` to set up your database tables:

1. career_sessions - Tracks user career planning sessions
2. session_answers - Stores user answers to career questions
3. career_plans - Contains the generated career plans

## Supabase Setup

1. Create a new Supabase project at https://supabase.com/dashboard
2. Get your project URL and anon key from the Supabase dashboard
3. Enable UUID extension in Supabase SQL editor:
   ```sql
   CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
   ```
4. Run the schema from `INITIAL_SCHEMA.sql` in the Supabase SQL editor

## Clerk Setup

1. Create a new application at https://dashboard.clerk.com/
2. Copy your publishable and secret keys to your `.env.local` file

## AI Service Setup

For AI features, you'll need one or more of the following:

- OpenAI API key from https://platform.openai.com/
- Anthropic API key from https://console.anthropic.com/
- Google AI API key from https://ai.google.dev/

Note: The application currently uses Google AI (Gemini) for generating questions and career plans. You can modify the AI provider in the API routes if you prefer to use a different service.

Once you've completed these steps, you can run the development server with `npm run dev`.
