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

    // Create a detailed prompt for comprehensive career plan generation
    const prompt = `You are an expert career advisor tasked with creating a personalized, comprehensive career development plan for a user. Analyze their background, interests, skills, and goals to provide a detailed roadmap.

User's initial background information:
${Object.entries(initialAnswers)
  .map(([question, answer]) => `${question}: ${answer}`)
  .join('\n')}

User's detailed responses to follow-up questions:
${Object.entries(detailedAnswers)
  .map(([index, answer]) => `Follow-up Question ${parseInt(index) + 1}: ${answer}`)
  .join('\n')}

INSTRUCTIONS:
Create a comprehensive career development plan with the following components:

1. FLOWCHART (6-8 steps in a strict vertical downward structure):
   - Each step should represent a milestone or phase in the career journey
   - Steps should be logically sequential and build upon each other in a vertical flow
   - Number the steps clearly (Step 1, Step 2, etc.)
   - Each step should have a concise, descriptive label (5-10 words max)
   - Create edges that connect each step in a straight vertical line
   - Use sequential IDs: "1", "2", "3", etc.
   - Connect each step to the next: 1->2, 2->3, 3->4, etc.
   - NO branching paths, NO feedback loops, strictly linear progression

   EXAMPLE FLOWCHART STRUCTURE:
   Nodes: [{id: "1", label: "Step 1: Learn Python Basics"}, {id: "2", label: "Step 2: Build Portfolio Projects"}, ...]
   Edges: [{from: "1", to: "2"}, {from: "2", to: "3"}, ...]

2. DETAILED MARKDOWN EXPLANATION:
   For each step in the flowchart, provide:
   - A clear heading with the step title
   - A detailed description of what this step entails
   - Specific resources (courses, books, websites, tools) with actual links where possible
   - Time estimates for completion (be realistic)
   - Potential challenges and how to overcome them
   - Success metrics or milestones to track progress
   - Tips for staying motivated and on track

ADDITIONAL REQUIREMENTS:
- Tailor the advice specifically to the user's background and interests
- Include both short-term (0-1 year) and long-term (3-5 year) goals
- Suggest networking opportunities and community involvement
- Recommend relevant certifications, degrees, or skill-building activities
- Address potential career pivots or alternative paths
- Provide salary expectations where relevant
- Include work-life balance considerations
- Mention emerging trends in the field

FORMAT YOUR RESPONSE AS FOLLOWS:
- Flowchart: A structured object with nodes and edges in the exact format specified
- Explanation: A well-formatted markdown document with headers, lists, and clear sections

Remember to be encouraging, practical, and specific in your recommendations.`;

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