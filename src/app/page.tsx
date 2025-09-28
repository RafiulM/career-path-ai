'use client';

import { useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Users,
  FileText,
  BarChart3,
  Calendar,
  ArrowRight,
  Brain,
  Target,
  Map,
  LogIn,
  UserPlus,
} from 'lucide-react';
import { SignInButton, SignUpButton } from '@clerk/nextjs';
import { ErrorBoundary } from '@/components/error-boundary';

export default function HomePage() {
  const { user, isLoaded } = useUser();
  const router = useRouter();

  useEffect(() => {
    // Redirect authenticated users to the dashboard
    if (isLoaded && user) {
      router.push('/dashboard');
    }
  }, [isLoaded, user, router]);

  // Features list
  const features = [
    {
      icon: <Brain className="h-6 w-6" />,
      title: 'AI-Powered Insights',
      description:
        'Get personalized career recommendations based on your unique profile and goals.',
    },
    {
      icon: <Target className="h-6 w-6 text-white" />,
      title: 'Personalized Pathways',
      description:
        'Receive customized step-by-step plans tailored to your interests and skills.',
    },
    {
      icon: <Map className="h-6 w-6" />,
      title: 'Visual Roadmaps',
      description:
        'See your career journey visualized in easy-to-follow flowcharts.',
    },
  ];

  // Stats data
  const stats = [
    { icon: <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />, value: '10K+', label: 'Users' },
    {
      icon: <FileText className="h-4 w-4 text-blue-600 dark:text-blue-400" />,
      value: '50K+',
      label: 'Plans Generated',
    },
    {
      icon: <BarChart3 className="h-4 w-4 text-blue-600 dark:text-blue-400" />,
      value: '95%',
      label: 'Satisfaction',
    },
    {
      icon: <Calendar className="h-4 w-4 text-blue-600 dark:text-blue-400" />,
      value: '24/7',
      label: 'Availability',
    },
  ];

  return (
    <ErrorBoundary>
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16 sm:pt-24">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="mb-6 bg-gradient-to-r from-blue-600 via-blue-500 to-blue-400 bg-clip-text text-4xl font-bold text-transparent sm:text-5xl lg:text-6xl">
            <span className="block">Chart Your Career Path</span>
            <span className="block mt-2">with AI</span>
          </h1>
          <p className="text-muted-foreground mb-10 text-lg sm:text-xl">
            Discover your ideal career journey with personalized plans powered
            by artificial intelligence. Sign up to get started with your career planning journey.
          </p>

          {/* Conditionally render login/signup buttons or planning button based on auth status */}
          {!isLoaded ? (
            <div className="mb-16 flex justify-center">
              <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-blue-500"></div>
            </div>
          ) : !user ? (
            <div className="mb-16 flex flex-col justify-center gap-4 sm:flex-row">
              <SignInButton mode="modal">
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-6 text-base hover:from-blue-700 hover:to-indigo-700"
                >
                  <LogIn className="mr-2 h-5 w-5" />
                  Get Started
                </Button>
              </SignInButton>
              <SignUpButton mode="modal">
                <Button
                  size="lg"
                  variant="outline"
                  className="px-8 py-6 text-base"
                >
                  <UserPlus className="mr-2 h-5 w-5" />
                  Sign Up
                </Button>
              </SignUpButton>
            </div>
          ) : (
            <div className="mb-16 flex flex-col justify-center gap-4 sm:flex-row">
              <Button
                size="lg"
                className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-6 text-base hover:from-blue-700 hover:to-indigo-700"
                onClick={() => router.push('/career-planner')}
              >
                Start Planning Now
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="px-8 py-6 text-base"
                onClick={() => router.push('/dashboard')}
              >
                View Your Plans
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Stats Section */}
      <div className="container mx-auto mb-16 px-4">
        <div className="mx-auto grid max-w-4xl grid-cols-2 gap-6 md:grid-cols-4">
          {stats.map((stat, index) => (
            <Card key={index} className="p-4 text-center">
              <div className="mb-2 flex justify-center">
                <div className="rounded-full bg-blue-100 p-2 dark:bg-blue-900/30">
                  <div className="text-blue-600 dark:text-blue-400">
                    {stat.icon}
                  </div>
                </div>
              </div>
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stat.value}</div>
              <div className="text-blue-600/80 dark:text-blue-400/80 text-sm">{stat.label}</div>
            </Card>
          ))}
        </div>
      </div>

      {/* Features Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <h2 className="mb-4 text-2xl font-bold sm:text-3xl">
            How Career Path AI Works
          </h2>
          <p className="text-muted-foreground">
            Our intelligent system guides you through a personalized career
            planning experience
          </p>
        </div>

        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 md:grid-cols-3">
          {features.map((feature, index) => (
            <Card key={index} className="p-6 transition-shadow hover:shadow-lg">
              <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-lg ${
                index === 1 
                  ? 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white' 
                  : 'bg-blue-100 dark:bg-blue-900/30'
              }`}>
                {feature.icon}
              </div>
              <h3 className="mb-2 text-lg font-semibold">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </Card>
          ))}
        </div>
      </div>

      {/* CTA Section */}
      <div className="container mx-auto px-4 py-16">
        <Card className="mx-auto max-w-3xl p-8 text-center">
          <h2 className="mb-4 text-2xl font-bold sm:text-3xl">
            Ready to Plan Your Future?
          </h2>
          <p className="text-muted-foreground mb-6">
            Join thousands of users who have discovered their ideal career paths
            with our AI-powered platform.
          </p>
          {!user ? (
            <div className="flex flex-col justify-center gap-4 sm:flex-row">
              <SignInButton mode="modal">
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-6 text-base hover:from-blue-700 hover:to-indigo-700"
                >
                  <LogIn className="mr-2 h-5 w-5" />
                  Sign In to Get Started
                </Button>
              </SignInButton>
              <SignUpButton mode="modal">
                <Button
                  size="lg"
                  variant="outline"
                  className="px-8 py-6 text-base"
                >
                  <UserPlus className="mr-2 h-5 w-5" />
                  Create Account
                </Button>
              </SignUpButton>
            </div>
          ) : (
            <Button
              size="lg"
              className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-6 text-base hover:from-blue-700 hover:to-indigo-700"
              onClick={() => router.push('/career-planner')}
            >
              Continue Planning
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          )}
        </Card>
      </div>
    </div>
    </ErrorBoundary>
  );
}
