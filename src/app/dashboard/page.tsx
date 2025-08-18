'use client';

import { useState, useEffect } from 'react';
import { createClerkSupabaseClientWithAuth } from '@/lib/supabase';
import { useUser, useAuth } from '@clerk/nextjs';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// Define types for our data
interface CareerPlan {
  id: string;
  created_at: string;
  markdown_explanation: string;
  career_sessions: {
    user_id: string;
    id: string;
  };
  session_answers: [
    {
      initial_answers: Record<string, string> | null;
    }
  ] | null;
}

interface SupabaseCareerPlan {
  id: string;
  created_at: string;
  markdown_explanation: string;
  career_sessions: {
    user_id: string;
    id: string;
  };
}

interface SessionAnswer {
  initial_answers: Record<string, string> | null;
}

export default function CareerDashboard() {
  const [plans, setPlans] = useState<CareerPlan[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const { user } = useUser();
  const { getToken } = useAuth();
  const router = useRouter();

  // Fetch career plans
  useEffect(() => {
    const fetchCareerPlans = async () => {
      if (!user) return;

      setLoading(true);

      try {
        // Create a Supabase client with Clerk auth
        const supabase = createClerkSupabaseClientWithAuth(getToken);

        // First, get the career plans with session info
        const { data, error: plansError } = await supabase
          .from('career_plans')
          .select(
            `
            id,
            created_at,
            markdown_explanation,
            career_sessions (user_id, id)
          `
          )
          .order('created_at', { ascending: false });

        if (plansError) {
          console.error('Error fetching career plans:', plansError);
          setLoading(false);
          return;
        }

        const plansData: SupabaseCareerPlan[] = data as unknown as SupabaseCareerPlan[];
        

        // Extract session IDs from the plans
        const sessionIds = plansData.map(plan => plan.career_sessions?.id);

        // Fetch session answers for all sessions
        const { data: answersData, error: answersError } = await supabase
          .from('session_answers')
          .select('session_id, initial_answers')
          .in('session_id', sessionIds);

        if (answersError) {
          console.error('Error fetching session answers:', answersError);
          setLoading(false);
          return;
        }

        // Create a map of session_id to initial_answers for easy lookup
        const answersMap = new Map<string, Record<string, string> | null>();
        answersData.forEach(answer => {
          answersMap.set(answer.session_id, answer.initial_answers);
        });

        // Combine the data
        const combinedPlans = plansData.map(plan => {
          const sessionId = plan.career_sessions.id;
          const initialAnswers = answersMap.get(sessionId) || null;
          
          return {
            ...plan,
            session_answers: initialAnswers ? [{ initial_answers: initialAnswers }] : null
          };
        });

        // Use type assertion to match our interface
        setPlans(combinedPlans as unknown as CareerPlan[]);
      } catch (error) {
        console.error('Error fetching career plans:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCareerPlans();
  }, [user, getToken]);

  // Format date for display
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  // Get preview of interests from initial answers
  const getInterestsPreview = (
    initialAnswers: Record<string, string> | null
  ) => {
    if (!initialAnswers) return 'No details available';

    const interests = initialAnswers['What are your interests and hobbies?'];
    if (interests) {
      // Truncate if too long
      return interests.length > 50
        ? `${interests.substring(0, 50)}...`
        : interests;
    }

    return 'No interests specified';
  };

  // Truncate markdown explanation for preview
  const truncateMarkdown = (markdown: string, maxLength: number = 150) => {
    // Remove markdown formatting for preview
    const plainText = markdown
      .replace(/[#*_[\]()~`>]/g, '') // Remove common markdown characters
      .replace(/\n/g, ' ') // Replace newlines with spaces
      .trim();
    
    if (plainText.length <= maxLength) return plainText;
    
    return plainText.substring(0, maxLength) + '...';
  };

  // If user is not authenticated, don't render the dashboard
  if (!user) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <Card className="p-8 text-center">
          <h2 className="mb-2 text-xl font-semibold">Authentication Required</h2>
          <p className="text-muted-foreground mb-4">
            Please sign in to access your career plans dashboard.
          </p>
          <Button onClick={() => router.push('/')}>
            Go to Home
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Career Plans Dashboard</h1>
        <Button onClick={() => router.push('/career-planner')}>
          Create New Plan
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-gray-900"></div>
        </div>
      ) : plans.length === 0 ? (
        <Card className="p-8 text-center">
          <h2 className="mb-2 text-xl font-semibold">No Career Plans Yet</h2>
          <p className="text-muted-foreground mb-4">
            You haven{`'`}t created any career plans. Get started by creating your
            first plan!
          </p>
          <Button onClick={() => router.push('/career-planner')}>
            Create Your First Plan
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {plans.map((plan) => (
            <Card
              key={plan.id}
              className="cursor-pointer p-6 transition-shadow hover:shadow-md"
              onClick={() => router.push(`/career-plan/${plan.id}`)}
            >
              <div className="mb-4 flex items-start justify-between">
                <h2 className="text-lg font-semibold">Career Plan</h2>
                <span className="text-muted-foreground text-sm">
                  {formatDate(plan.created_at)}
                </span>
              </div>

              <div className="mb-4">
                <h3 className="text-muted-foreground mb-1 text-sm font-medium">
                  Based on your interests:
                </h3>
                <p className="text-sm">
                  {getInterestsPreview(
                    plan.session_answers?.[0]?.initial_answers || null
                  )}
                </p>
              </div>

              <div className="mb-4">
                <h3 className="text-muted-foreground mb-1 text-sm font-medium">
                  Summary:
                </h3>
                <p className="text-sm">
                  {truncateMarkdown(plan.markdown_explanation)}
                </p>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-muted-foreground text-xs">
                  {plan.session_answers?.[0]?.initial_answers
                    ? `${Object.keys(plan.session_answers[0].initial_answers).length} questions answered`
                    : 'No questions answered'}
                </span>
                <Button variant="outline" size="sm">
                  View Plan
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}