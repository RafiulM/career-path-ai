'use client';

import { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { createClerkSupabaseClientWithAuth } from '@/lib/supabase';
import { useUser, useAuth } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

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

export default function CareerPlanner() {
  const [userId, setUserId] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [step, setStep] = useState<number>(1); // 1: initial questions, 2: AI questions, 3: results
  const [initialAnswers, setInitialAnswers] = useState<Record<string, string>>(
    {}
  );
  const [detailedAnswers, setDetailedAnswers] = useState<
    Record<string, string>
  >({});
  const [aiQuestions, setAiQuestions] = useState<string[]>([]);
  const [isGeneratingQuestions, setIsGeneratingQuestions] =
    useState<boolean>(false);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState<boolean>(false);
  const [flowchartData, setFlowchartData] = useState<FlowchartData | null>(
    null
  );
  const [markdownExplanation, setMarkdownExplanation] = useState<string>('');
  const { user, isLoaded } = useUser();
  const { getToken } = useAuth();
  const router = useRouter();

  // Redirect to home if user is not authenticated
  useEffect(() => {
    if (isLoaded && !user) {
      router.push('/');
    }
  }, [isLoaded, user, router]);

  // Initialize user ID from Clerk
  useEffect(() => {
    if (user) {
      setUserId(user.id);
    }
  }, [user]);

  // Create a new session
  const startNewSession = async () => {
    if (!userId) return;

    const newSessionId = uuidv4();
    setSessionId(newSessionId);

    // Create a Supabase client with Clerk auth
    const supabase = createClerkSupabaseClientWithAuth(getToken);

    const { error } = await supabase
      .from('career_sessions')
      .insert([{ user_id: userId, id: newSessionId }]).select();

    if (error) {
      console.error('Error creating session:', error);
    }
  };

  // Handle initial question changes
  const handleInitialAnswerChange = (question: string, value: string) => {
    setInitialAnswers((prev) => ({ ...prev, [question]: value }));
  };

  // Handle detailed question changes
  const handleDetailedAnswerChange = (index: number, value: string) => {
    setDetailedAnswers((prev) => ({ ...prev, [index]: value }));
  };

  // Submit initial answers and get AI questions
  const submitInitialAnswers = async () => {
    if (!sessionId || !userId) return;

    setIsGeneratingQuestions(true);

    // Create a Supabase client with Clerk auth
    const supabase = createClerkSupabaseClientWithAuth(getToken);

    // Save initial answers to database
    const { error: saveError } = await supabase.from('session_answers').insert([
      {
        session_id: sessionId,
        initial_answers: initialAnswers,
      },
    ]);

    if (saveError) {
      console.error('Error saving initial answers:', saveError);
      setIsGeneratingQuestions(false);
      return;
    }

    try {
      // Call our API to generate questions
      const response = await fetch('/api/questions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ initialAnswers }),
      });

      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
      }

      const { questions } = await response.json();

      setAiQuestions(questions);
      setStep(2);
    } catch (error) {
      console.error('Error generating AI questions:', error);
      // Fallback to mock questions if API fails
      const mockQuestions = [
        'Based on your interest in technology and skills in data analysis, are you more interested in a Data Scientist role focused on research or a Data Analyst role focused on business reporting?',
        'Do you prefer working in a startup environment with fast-paced changes or a corporate environment with structured processes?',
        'What type of industry are you most interested in working in? (e.g., finance, healthcare, tech, e-commerce)',
      ];
      setAiQuestions(mockQuestions);
      setStep(2);
    } finally {
      setIsGeneratingQuestions(false);
    }
  };

  // Submit detailed answers and generate career plan
  const submitDetailedAnswers = async () => {
    if (!sessionId || !userId) return;

    setIsGeneratingPlan(true);

    // Create a Supabase client with Clerk auth
    const supabase = createClerkSupabaseClientWithAuth(getToken);

    // Save detailed answers to database
    const { error: updateError } = await supabase
      .from('session_answers')
      .update({ detailed_answers: detailedAnswers })
      .eq('session_id', sessionId);

    if (updateError) {
      console.error('Error saving detailed answers:', updateError);
      setIsGeneratingPlan(false);
      return;
    }

    try {
      // Call our API to generate career plan
      const response = await fetch('/api/career-plan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ initialAnswers, detailedAnswers }),
      });

      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
      }

      const { flowchart, explanation } = await response.json();

      // Save career plan to database
      const { data, error: planError } = await supabase.from('career_plans').insert([
        {
          session_id: sessionId,
          flowchart_data: flowchart,
          markdown_explanation: explanation,
        },
      ]).select();

      if (planError) {
        console.error('Error saving career plan:', planError);
        setIsGeneratingPlan(false);
        return;
      }

      // Get the ID of the newly created plan
      const newPlanId = data[0].id;

      setFlowchartData(flowchart);
      setMarkdownExplanation(explanation);
      setStep(3);
      
      // Redirect to the career plan page
      router.push(`/career-plan/${newPlanId}`);
    } catch (error) {
      console.error('Error generating career plan:', error);
      // Fallback to mock plan if API fails
      const mockFlowchartData: FlowchartData = {
        nodes: [
          { id: '1', label: 'Learn Python' },
          { id: '2', label: 'Take Data Analysis Course' },
          { id: '3', label: 'Apply for Internship' },
          { id: '4', label: 'Get Entry-Level Job' },
          { id: '5', label: 'Specialize in Machine Learning' },
        ],
        edges: [
          { from: '1', to: '2' },
          { from: '2', to: '3' },
          { from: '3', to: '4' },
          { from: '4', to: '5' },
        ],
      };

      const mockMarkdownExplanation = `
## Career Path Plan

### Step 1: Learn Python
Start with the basics of Python programming. This is essential for data analysis and machine learning.

**Recommended Resources:**
- [Python.org Tutorial](https://docs.python.org/3/tutorial/)
- [Automate the Boring Stuff with Python](https://automatetheboringstuff.com/)

**Estimated Time:** 2-3 months

### Step 2: Take Data Analysis Course
Learn how to manipulate and analyze data using Python libraries like pandas and numpy.

**Recommended Resources:**
- [Kaggle Learn](https://www.kaggle.com/learn)
- [DataCamp](https://www.datacamp.com/)

**Estimated Time:** 1-2 months

### Step 3: Apply for Internship
Gain practical experience by applying for data analysis internships.

**Tips:**
- Build a portfolio with projects on GitHub
- Network through LinkedIn and local meetups

**Estimated Time:** 3-6 months

### Step 4: Get Entry-Level Job
Apply for entry-level data analyst positions.

**Tips:**
- Tailor your resume for each application
- Prepare for technical interviews

**Estimated Time:** 2-4 months

### Step 5: Specialize in Machine Learning
Once you have experience as a data analyst, consider specializing in machine learning.

**Recommended Resources:**
- [Coursera Machine Learning Course](https://www.coursera.org/learn/machine-learning)
- [Fast.ai](https://www.fast.ai/)

**Estimated Time:** 6-12 months
      `;

      // Save mock career plan to database
      const { data, error: planError } = await supabase.from('career_plans').insert([
        {
          session_id: sessionId,
          flowchart_data: mockFlowchartData,
          markdown_explanation: mockMarkdownExplanation,
        },
      ]).select();

      if (planError) {
        console.error('Error saving career plan:', planError);
        setIsGeneratingPlan(false);
        return;
      }

      // Get the ID of the newly created plan
      const newPlanId = data[0].id;

      setFlowchartData(mockFlowchartData);
      setMarkdownExplanation(mockMarkdownExplanation);
      setStep(3);
      
      // Redirect to the career plan page
      router.push(`/career-plan/${newPlanId}`);
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  // Initial questions
  const initialQuestions = [
    'What are your interests and hobbies?',
    'What are your soft skills? (e.g., communication, leadership)',
    'What are your hard skills? (e.g., programming, design)',
    'What is your educational background?',
    'Do you have any work experience? If so, please describe.',
    'What values are important to you in a job? (e.g., high salary, work-life balance, social contribution)',
  ];

  // Show loading state while checking auth
  if (!isLoaded) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <div className="flex items-center justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-gray-900"></div>
        </div>
      </div>
    );
  }

  // If user is not authenticated, don't render the planner
  if (!user) {
    return null;
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-8 text-center text-3xl font-bold">
        Career Path Planner
      </h1>

      {step === 1 && (
        <Card className="p-6">
          <h2 className="mb-4 text-xl font-semibold">Initial Questions</h2>
          <p className="text-muted-foreground mb-6">
            Please answer the following questions to help us understand your
            background and interests.
          </p>

          <div className="space-y-6">
            {initialQuestions.map((question, index) => (
              <div key={index}>
                <Label htmlFor={`question-${index}`} className="text-base">
                  {question}
                </Label>
                {question.includes('describe') ? (
                  <Textarea
                    id={`question-${index}`}
                    value={initialAnswers[question] || ''}
                    onChange={(e) =>
                      handleInitialAnswerChange(question, e.target.value)
                    }
                    className="mt-2"
                    rows={3}
                  />
                ) : (
                  <Input
                    id={`question-${index}`}
                    value={initialAnswers[question] || ''}
                    onChange={(e) =>
                      handleInitialAnswerChange(question, e.target.value)
                    }
                    className="mt-2"
                  />
                )}
              </div>
            ))}
          </div>

          <div className="mt-8 flex justify-between">
            <Button variant="outline" onClick={() => router.push('/')}>
              Back
            </Button>
            <Button
              onClick={async () => {
                await startNewSession();
                await submitInitialAnswers();
              }}
              disabled={isGeneratingQuestions}
            >
              {isGeneratingQuestions ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating Questions...
                </>
              ) : (
                'Next: AI Questions'
              )}
            </Button>
          </div>
        </Card>
      )}

      {step === 2 && (
        <Card className="p-6">
          <h2 className="mb-4 text-xl font-semibold">AI-Generated Questions</h2>
          <p className="text-muted-foreground mb-6">
            Based on your answers, we have some more specific questions for you.
          </p>

          <div className="space-y-6">
            {aiQuestions.map((question, index) => (
              <div key={index}>
                <Label htmlFor={`ai-question-${index}`} className="text-base">
                  {question}
                </Label>
                <Textarea
                  id={`ai-question-${index}`}
                  value={detailedAnswers[index] || ''}
                  onChange={(e) =>
                    handleDetailedAnswerChange(index, e.target.value)
                  }
                  className="mt-2"
                  rows={3}
                />
              </div>
            ))}
          </div>

          <div className="mt-8 flex justify-between">
            <Button variant="outline" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button onClick={submitDetailedAnswers} disabled={isGeneratingPlan}>
              {isGeneratingPlan ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating Plan...
                </>
              ) : (
                'Generate Career Plan'
              )}
            </Button>
          </div>
        </Card>
      )}

      {step === 3 && (
        <Card className="p-6">
          <h2 className="mb-4 text-xl font-semibold">Generating Your Career Plan</h2>
          <div className="flex items-center justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-gray-900"></div>
          </div>
          <p className="text-muted-foreground text-center">
            Redirecting to your career plan...
          </p>
        </Card>
      )}
    </div>
  );
}