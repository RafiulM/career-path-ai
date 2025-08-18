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

    // Create a detailed prompt for generating targeted follow-up questions
    const prompt = `You are an expert career advisor conducting an in-depth consultation. Based on the user's initial self-assessment, generate 3-5 highly targeted follow-up questions that will help you create a personalized career development plan.

User's initial self-assessment:
${Object.entries(initialAnswers)
  .map(([question, answer]) => `${question}: ${answer}`)
  .join('\n')}

INSTRUCTIONS:
Generate 3-5 follow-up questions that will help you understand:

1. The user's specific career interests and passions
2. Their preferred work environment and culture
3. Long-term career aspirations and goals
4. Any concerns or obstacles they might face
5. Their preferred learning and development approaches
6. Work-life balance priorities
7. Geographic preferences or constraints
8. Financial considerations or salary expectations

REQUIREMENTS FOR QUESTIONS:
- Be specific and tailored to the user's background
- Avoid generic questions that could apply to anyone
- Focus on uncovering deeper motivations and preferences
- Include at least one question about potential challenges
- Include at least one question about success metrics
- Make questions open-ended to encourage detailed responses

FORMAT YOUR RESPONSE AS:
- A JSON object with a "questions" array containing 3-5 strings`;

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