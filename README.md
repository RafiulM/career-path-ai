# Career Path AI

Career Path AI is an application designed to help users discover and plan their career paths through interactive AI-powered questionnaires. The app generates visual flowcharts and detailed markdown explanations of recommended career steps.

## Features

- **Simple User Management**: Users can save their career planning sessions based on a unique ID without registration
- **Interactive Initial Screening**: Sessions begin with general questions about interests, skills, education, and work experience
- **Dynamic AI-Powered Questions**: Based on initial answers, the AI generates more specific follow-up questions
- **Career Plan Generation**: AI processes all answers to create a visual flowchart and detailed markdown explanation
- **Dashboard & History**: Simple page to view previously generated career plans

## Setup Instructions

1. Create a `.env.local` file with the required environment variables (see `SETUP.md`)
2. Set up Supabase database with the schema in `INITIAL_SCHEMA.sql`
3. Configure Clerk authentication
4. (Optional) Set up AI service keys for OpenAI or Anthropic

## Development

This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

### Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/basic-features/font-optimization) to automatically optimize and load Inter, a custom Google Font.

### Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Author

**Rafiul M**
- GitHub: [@RafiulM](https://github.com/RafiulM)

### Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.
