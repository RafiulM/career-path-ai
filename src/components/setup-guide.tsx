'use client';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getSetupInstructions } from '@/lib/env-check';
import { CheckCircle, Circle, ExternalLink, Copy } from 'lucide-react';
import { useState } from 'react';

interface SetupGuideProps {
  envStatus: {
    clerk: boolean;
    supabase: boolean;
    ai: boolean;
    allConfigured: boolean;
  };
}

export default function SetupGuide({ envStatus }: SetupGuideProps) {
  const [copiedVar, setCopiedVar] = useState<string | null>(null);
  const setupInstructions = getSetupInstructions();

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedVar(text);
      setTimeout(() => setCopiedVar(null), 2000);
    } catch (err) {
      console.error('Failed to copy to clipboard:', err);
    }
  };

  const getServiceStatus = (service: string) => {
    switch (service.toLowerCase()) {
      case 'clerk':
        return envStatus.clerk;
      case 'supabase':
        return envStatus.supabase;
      case 'openai':
        return envStatus.ai;
      default:
        return false;
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="mb-8 text-center">
        <h2 className="mb-4 text-3xl font-bold">🚀 Setup Your Environment</h2>
        <p className="text-gray-600 dark:text-gray-400">
          Configure these services to unlock the full potential of your starter
          kit
        </p>
      </div>

      <div className="grid gap-6">
        {setupInstructions.map((instruction, index) => {
          const isConfigured = getServiceStatus(instruction.service);

          return (
            <Card
              key={index}
              className="border-2 p-6 transition-shadow hover:shadow-lg"
            >
              <div className="flex items-start gap-4">
                <div className="mt-1">
                  {isConfigured ? (
                    <CheckCircle className="h-6 w-6 text-green-500" />
                  ) : (
                    <Circle className="h-6 w-6 text-gray-400" />
                  )}
                </div>

                <div className="flex-1">
                  <div className="mb-2 flex items-center gap-2">
                    <h3 className="text-xl font-semibold">
                      {instruction.service}
                    </h3>
                    {isConfigured && (
                      <span className="rounded-full bg-green-100 px-2 py-1 text-xs text-green-800">
                        Configured
                      </span>
                    )}
                  </div>

                  <p className="mb-4 text-gray-600 dark:text-gray-400">
                    {instruction.description}
                  </p>

                  {!isConfigured && (
                    <>
                      <div className="mb-4">
                        <h4 className="mb-2 font-medium">Setup Steps:</h4>
                        <ol className="list-inside list-decimal space-y-1 text-sm text-gray-600 dark:text-gray-400">
                          {instruction.steps.map((step, stepIndex) => (
                            <li key={stepIndex}>{step}</li>
                          ))}
                        </ol>
                      </div>

                      <div className="mb-4">
                        <h4 className="mb-2 font-medium">
                          Environment Variables:
                        </h4>
                        <div className="space-y-2">
                          {instruction.envVars.map((envVar) => (
                            <div
                              key={envVar}
                              className="flex items-center gap-2"
                            >
                              <code className="flex-1 rounded bg-gray-100 px-2 py-1 font-mono text-sm dark:bg-gray-800">
                                {envVar}=your_value_here
                              </code>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => copyToClipboard(envVar)}
                                className="shrink-0"
                              >
                                {copiedVar === envVar ? (
                                  <CheckCircle className="h-4 w-4" />
                                ) : (
                                  <Copy className="h-4 w-4" />
                                )}
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>

                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => {
                          const urls = {
                            Clerk: 'https://dashboard.clerk.com/',
                            Supabase: 'https://supabase.com/dashboard',
                            OpenAI: 'https://platform.openai.com/',
                          };
                          window.open(
                            urls[instruction.service as keyof typeof urls],
                            '_blank'
                          );
                        }}
                      >
                        Open {instruction.service} Dashboard
                        <ExternalLink className="ml-2 h-4 w-4" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {envStatus.allConfigured && (
        <Card className="border-2 border-green-200 bg-green-50 p-6 dark:bg-green-900/20">
          <div className="text-center">
            <CheckCircle className="mx-auto mb-4 h-12 w-12 text-green-500" />
            <h3 className="mb-2 text-xl font-semibold text-green-800 dark:text-green-400">
              🎉 All Set!
            </h3>
            <p className="text-green-700 dark:text-green-300">
              Your environment is fully configured. The AI chat feature is now
              available!
            </p>
          </div>
        </Card>
      )}

      <Card className="border-blue-200 bg-blue-50 p-6 dark:bg-blue-900/20">
        <h3 className="mb-2 font-semibold text-blue-800 dark:text-blue-400">
          💡 Pro Tip
        </h3>
        <p className="text-sm text-blue-700 dark:text-blue-300">
          After adding your environment variables to{' '}
          <code className="rounded bg-blue-100 px-1 py-0.5 dark:bg-blue-800">
            .env.local
          </code>
          , restart your development server with{' '}
          <code className="rounded bg-blue-100 px-1 py-0.5 dark:bg-blue-800">
            npm run dev
          </code>
          for the changes to take effect.
        </p>
      </Card>
    </div>
  );
}
