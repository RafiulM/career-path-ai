'use client';

import { useChat } from 'ai/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { checkEnvironmentVariables } from '@/lib/env-check';
import SetupGuide from '@/components/setup-guide';
import { AlertCircle, Bot, User } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function Chat() {
  const [envStatus, setEnvStatus] = useState({
    clerk: false,
    supabase: false,
    ai: false,
    allConfigured: false,
  });
  const [isLoading, setIsLoading] = useState(true);

  const {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    error,
    isLoading: chatLoading,
  } = useChat({
    onError: (error) => {
      console.error('Chat error:', error);
    },
  });

  useEffect(() => {
    const status = checkEnvironmentVariables();
    setEnvStatus(status);
    setIsLoading(false);
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (!envStatus.ai) {
    return (
      <div className="mx-auto max-w-4xl">
        <Card className="mb-6 border-amber-200 bg-amber-50 p-6 dark:bg-amber-900/20">
          <div className="mb-3 flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-amber-600" />
            <h3 className="font-semibold text-amber-800 dark:text-amber-400">
              AI Chat Not Available
            </h3>
          </div>
          <p className="text-sm text-amber-700 dark:text-amber-300">
            The AI chat feature requires an OpenAI API key to be configured.
            Please set up your environment variables to enable this
            functionality.
          </p>
        </Card>
        <SetupGuide envStatus={envStatus} />
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col">
      <div className="mb-6 text-center">
        <h2 className="mb-2 text-2xl font-bold">🤖 AI Chat</h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Powered by OpenAI GPT-4o • Protected by Clerk Authentication
        </p>
      </div>

      {error && (
        <Card className="mb-4 border-red-200 bg-red-50 p-4 dark:bg-red-900/20">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <span className="text-sm text-red-700 dark:text-red-300">
              {error.message ||
                'An error occurred while processing your request.'}
            </span>
          </div>
        </Card>
      )}

      <div className="mb-4 max-h-[600px] min-h-[400px] space-y-4 overflow-y-auto">
        {messages.length === 0 ? (
          <Card className="border-dashed p-6 text-center">
            <Bot className="mx-auto mb-4 h-12 w-12 text-gray-400" />
            <h3 className="mb-2 font-medium text-gray-700 dark:text-gray-300">
              Start a conversation
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Ask me anything! I&apos;m here to help with coding, questions, or
              just chat.
            </p>
          </Card>
        ) : (
          messages.map((m) => (
            <Card key={m.id} className="p-4">
              <div className="mb-2 flex items-center gap-2">
                {m.role === 'user' ? (
                  <User className="h-4 w-4 text-blue-600" />
                ) : (
                  <Bot className="h-4 w-4 text-green-600" />
                )}
                <span className="text-sm font-semibold">
                  {m.role === 'user' ? 'You' : 'AI Assistant'}
                </span>
              </div>
              <div className="pl-6 text-sm leading-relaxed whitespace-pre-wrap">
                {m.content}
              </div>
            </Card>
          ))
        )}

        {chatLoading && (
          <Card className="p-4">
            <div className="mb-2 flex items-center gap-2">
              <Bot className="h-4 w-4 text-green-600" />
              <span className="text-sm font-semibold">AI Assistant</span>
            </div>
            <div className="pl-6">
              <div className="flex space-x-1">
                <div className="h-2 w-2 animate-bounce rounded-full bg-gray-400"></div>
                <div
                  className="h-2 w-2 animate-bounce rounded-full bg-gray-400"
                  style={{ animationDelay: '0.1s' }}
                ></div>
                <div
                  className="h-2 w-2 animate-bounce rounded-full bg-gray-400"
                  style={{ animationDelay: '0.2s' }}
                ></div>
              </div>
            </div>
          </Card>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex space-x-2">
        <Input
          value={input}
          placeholder="Type your message..."
          onChange={handleInputChange}
          className="flex-1"
          disabled={chatLoading}
        />
        <Button type="submit" disabled={chatLoading || !input.trim()}>
          {chatLoading ? 'Sending...' : 'Send'}
        </Button>
      </form>
    </div>
  );
}
