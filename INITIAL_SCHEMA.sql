-- Create career_sessions table
CREATE TABLE career_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'in_progress',
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Create session_answers table
CREATE TABLE session_answers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES career_sessions(id) ON DELETE CASCADE,
    initial_answers JSONB,
    detailed_answers JSONB,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Create career_plans table
CREATE TABLE career_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID UNIQUE REFERENCES career_sessions(id) ON DELETE CASCADE,
    flowchart_data JSONB NOT NULL,
    markdown_explanation TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE career_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE career_plans ENABLE ROW LEVEL SECURITY;

-- Career Sessions policies
CREATE POLICY "Users can view their own career sessions"
ON career_sessions
FOR SELECT
TO authenticated
USING (auth.jwt()->>'sub' = user_id);

CREATE POLICY "Users can create their own career sessions"
ON career_sessions
FOR INSERT
TO authenticated
WITH CHECK (auth.jwt()->>'sub' = user_id);

CREATE POLICY "Users can update their own career sessions"
ON career_sessions
FOR UPDATE
TO authenticated
USING (auth.jwt()->>'sub' = user_id);

-- Session Answers policies
CREATE POLICY "Users can view their own session answers"
ON session_answers
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 
        FROM career_sessions 
        WHERE career_sessions.id = session_answers.session_id 
        AND career_sessions.user_id = auth.jwt()->>'sub'
    )
);

CREATE POLICY "Users can create session answers for their own sessions"
ON session_answers
FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 
        FROM career_sessions 
        WHERE career_sessions.id = session_answers.session_id 
        AND career_sessions.user_id = auth.jwt()->>'sub'
    )
);

CREATE POLICY "Users can update their own session answers"
ON session_answers
FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1 
        FROM career_sessions 
        WHERE career_sessions.id = session_answers.session_id 
        AND career_sessions.user_id = auth.jwt()->>'sub'
    )
);

-- Career Plans policies
CREATE POLICY "Users can view their own career plans"
ON career_plans
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 
        FROM career_sessions 
        WHERE career_sessions.id = career_plans.session_id 
        AND career_sessions.user_id = auth.jwt()->>'sub'
    )
);

CREATE POLICY "Users can create career plans for their own sessions"
ON career_plans
FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 
        FROM career_sessions 
        WHERE career_sessions.id = career_plans.session_id 
        AND career_sessions.user_id = auth.jwt()->>'sub'
    )
);

CREATE POLICY "Users can update their own career plans"
ON career_plans
FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1 
        FROM career_sessions 
        WHERE career_sessions.id = career_plans.session_id 
        AND career_sessions.user_id = auth.jwt()->>'sub'
    )
);