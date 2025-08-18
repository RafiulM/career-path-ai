import { generateObject } from 'ai';
import { auth } from '@clerk/nextjs/server';
import { google } from '@ai-sdk/google';
import { z } from 'zod';

export async function POST(req: Request) {
  const { userId } = await auth();

  if (!userId) {
    return new Response('Unauthorized', { status: 401 });
  }

  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    return new Response(
      JSON.stringify({
        error:
          'Google AI API key not configured. Please add GOOGLE_GENERATIVE_AI_API_KEY to your environment variables.',
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }

  try {
    const { initialAnswers } = await req.json();

    // Create a prompt based on the user's initial answers
    const prompt = `Based on the user's initial answers, generate 3-5 specific follow-up questions that will help us better understand their career goals and preferences.

User's initial answers:
${Object.entries(initialAnswers)
  .map(([question, answer]) => `${question}: ${answer}`)
  .join('\n')}

Please generate relevant follow-up questions that will help us create a more personalized career plan for this user.`;

    const { object } = await generateObject({
      model: google('gemini-2.5-flash'),
      schema: z.object({
        questions: z.array(z.string()).min(3).max(5),
      }),
      prompt,
    });

    return new Response(JSON.stringify(object), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Questions API error:', error);
    return new Response(
      JSON.stringify({
        error:
          'Failed to generate questions. Please try again later.',
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}