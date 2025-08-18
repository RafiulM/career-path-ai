'use client';

import { useState, useEffect } from 'react';
import { createClerkSupabaseClientWithAuth } from '@/lib/supabase';
import { useUser, useAuth } from '@clerk/nextjs';
import { useParams, useRouter } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowLeft } from 'lucide-react';
import ReactFlow, { 
  Controls, 
  Background, 
  MiniMap,
  useNodesState, 
  useEdgesState, 
  addEdge,
  type Node,
  type Edge
} from 'reactflow';
import 'reactflow/dist/style.css';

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

interface CareerPlan {
  id: string;
  created_at: string;
  markdown_explanation: string;
  flowchart_data: FlowchartData;
}

// Custom node component
const CustomNode = ({ data }: { data: { label: string } }) => {
  return (
    <div className="px-4 py-3 shadow-md rounded-md bg-blue-500 text-white border-2 border-blue-600 min-w-[200px]">
      <div className="font-medium text-sm text-center">
        {data.label.length > 30 ? `${data.label.substring(0, 27)}...` : data.label}
      </div>
    </div>
  );
};

const nodeTypes = {
  custom: CustomNode,
};

// Flowchart Visualization Component
const FlowchartVisualization = ({ data }: { data: FlowchartData }) => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  
  useEffect(() => {
    if (!data || !data.nodes || data.nodes.length === 0) return;
    
    // Calculate positions for a vertical layout
    const nodeWidth = 200;
    const nodeHeight = 60;
    const verticalSpacing = 120;
    
    // Convert nodes to React Flow format with vertical positioning
    const flowNodes: Node[] = data.nodes.map((node, index) => ({
      id: node.id,
      type: 'custom',
      position: { x: 300, y: index * verticalSpacing },
      data: { label: node.label },
    }));
    
    // Convert edges to React Flow format
    const flowEdges: Edge[] = data.edges.map((edge) => ({
      id: `e${edge.from}-${edge.to}`,
      source: edge.from,
      target: edge.to,
      animated: true,
      style: { stroke: '#94a3b8', strokeWidth: 2 },
      markerEnd: {
        type: 'arrowclosed',
        color: '#94a3b8',
      },
    }));
    
    setNodes(flowNodes);
    setEdges(flowEdges);
  }, [data, setNodes, setEdges]);
  
  const onConnect = (params: any) => setEdges((eds) => addEdge(params, eds));

  if (!data || !data.nodes || data.nodes.length === 0) {
    return (
      <div className="flex min-h-[300px] items-center justify-center rounded-lg border bg-gray-50 p-4 dark:bg-gray-800">
        <p className="text-muted-foreground">No flowchart data available</p>
      </div>
    );
  }

  return (
    <div className="h-[500px] w-full rounded-lg border bg-gray-50 dark:bg-gray-800">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        fitView
        className="rounded-lg"
        proOptions={{ hideAttribution: true }}
      >
        <Controls />
        <MiniMap />
        <Background gap={12} size={1} />
      </ReactFlow>
    </div>
  );
};

export default function CareerPlanPage() {
  const [plan, setPlan] = useState<CareerPlan | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const { user, isLoaded } = useUser();
  const { getToken } = useAuth();
  const router = useRouter();
  const params = useParams()

  // Fetch career plan
  useEffect(() => {
    const fetchCareerPlan = async () => {
      if (!user || !params.id) return;

      setLoading(true);

      try {
        // Create a Supabase client with Clerk auth
        const supabase = createClerkSupabaseClientWithAuth(getToken);

        // Fetch the career plan
        const { data, error } = await supabase
          .from('career_plans')
          .select('*')
          .eq('id', params.id)
          .single();

        if (error) {
          console.error('Error fetching career plan:', error);
          router.push('/dashboard');
          return;
        }

        setPlan(data);
      } catch (error) {
        console.error('Error fetching career plan:', error);
        router.push('/dashboard');
      } finally {
        setLoading(false);
      }
    };

    if (isLoaded && user) {
      fetchCareerPlan();
    }
  }, [user, isLoaded, getToken, params.id, router]);

  // Format date for display
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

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

  // If user is not authenticated, redirect to home
  if (!user) {
    router.push('/');
    return null;
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <Button 
        variant="outline" 
        className="mb-6"
        onClick={() => router.push('/dashboard')}
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Dashboard
      </Button>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-gray-900"></div>
        </div>
      ) : plan ? (
        <Card className="p-6">
          <div className="mb-6 flex items-center justify-between">
            <h1 className="text-2xl font-bold">Career Plan</h1>
            <span className="text-muted-foreground text-sm">
              {formatDate(plan.created_at)}
            </span>
          </div>

          <div className="mb-8">
            <h2 className="mb-4 text-xl font-semibold">Career Path Flowchart</h2>
            <FlowchartVisualization data={plan.flowchart_data} />
          </div>

          <div>
            <h2 className="mb-4 text-xl font-semibold">Detailed Plan</h2>
            <div className="prose dark:prose-invert max-w-none">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {plan.markdown_explanation}
              </ReactMarkdown>
            </div>
          </div>
        </Card>
      ) : (
        <Card className="p-8 text-center">
          <h2 className="mb-2 text-xl font-semibold">Career Plan Not Found</h2>
          <p className="text-muted-foreground mb-4">
            The career plan you are looking for doesn{`'`}t exist or you don{`'`}t have access to it.
          </p>
          <Button onClick={() => router.push('/dashboard')}>
            Back to Dashboard
          </Button>
        </Card>
      )}
    </div>
  );
}