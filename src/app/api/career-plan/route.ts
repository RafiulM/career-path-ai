import { generateObject } from 'ai';
import { auth } from '@clerk/nextjs/server';
import { google } from '@ai-sdk/google';
import { z } from 'zod';

// Define types for our data
interface FlowchartNode {
  id: string;
  label: string;
}

interface FlowchartEdge {
  from: string;
  to: string;
}

interface FlowchartData {
  nodes: FlowchartNode[];
  edges: FlowchartEdge[];
}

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
    const { initialAnswers, detailedAnswers } = await req.json();

    // Create a prompt based on all user answers
    const prompt = `Based on the user's answers, generate a comprehensive career plan with a flowchart and detailed explanation.

User's initial answers:
${Object.entries(initialAnswers)
  .map(([question, answer]) => `${question}: ${answer}`)
  .join('\n')}

User's detailed answers:
${Object.entries(detailedAnswers)
  .map(([index, answer]) => `Question ${parseInt(index) + 1}: ${answer}`)
  .join('\n')}

Please generate:
1. A flowchart with 4-6 steps showing the recommended career path
2. A detailed markdown explanation for each step with resources and time estimates`;

    const { object } = await generateObject({
      model: google('gemini-2.5-flash'),
      schema: z.object({
        flowchart: z.object({
          nodes: z.array(
            z.object({
              id: z.string(),
              label: z.string(),
            })
          ),
          edges: z.array(
            z.object({
              from: z.string(),
              to: z.string(),
            })
          ),
        }),
        explanation: z.string(),
      }),
      prompt,
    });

    return new Response(JSON.stringify(object), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Career Plan API error:', error);
    return new Response(
      JSON.stringify({
        error:
          'Failed to generate career plan. Please try again later.',
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}