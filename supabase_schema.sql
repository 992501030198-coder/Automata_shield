-- ============================================================================
-- AUTOMATASHIELD - SUPABASE DATABASE SCHEMA
-- Theory of Computation: Finite Automata Brute-Force Attack Detection
-- ============================================================================

-- 1. Create Users Table
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    failed_attempts INTEGER NOT NULL DEFAULT 0,
    is_locked BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2. Create Security Event Logs Table
CREATE TABLE IF NOT EXISTS public.security_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username TEXT NOT NULL,
    event_type TEXT NOT NULL, -- 'REGISTER', 'LOGIN_SUCCESS', 'LOGIN_FAILED', 'ATTACK_DETECTED', 'ACCOUNT_LOCKED', 'ACCOUNT_UNLOCKED'
    risk_level TEXT NOT NULL, -- 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'
    dfa_state TEXT NOT NULL, -- 'q0', 'q1', 'q2', 'q3', 'q4', 'q5'
    details TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3. Create Indexes for High Performance
CREATE INDEX IF NOT EXISTS idx_users_username ON public.users(username);
CREATE INDEX IF NOT EXISTS idx_security_logs_username ON public.security_logs(username);
CREATE INDEX IF NOT EXISTS idx_security_logs_created_at ON public.security_logs(created_at DESC);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.security_logs ENABLE ROW LEVEL SECURITY;

-- 5. Create Permissive Policies for the Demo / Web Application (Anon Key Access)
-- Drop existing policies if re-running
DROP POLICY IF EXISTS "Allow anon read users" ON public.users;
DROP POLICY IF EXISTS "Allow anon insert users" ON public.users;
DROP POLICY IF EXISTS "Allow anon update users" ON public.users;

DROP POLICY IF EXISTS "Allow anon read security_logs" ON public.security_logs;
DROP POLICY IF EXISTS "Allow anon insert security_logs" ON public.security_logs;
DROP POLICY IF EXISTS "Allow anon delete security_logs" ON public.security_logs;

-- Policies for public.users
CREATE POLICY "Allow anon read users"
ON public.users FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "Allow anon insert users"
ON public.users FOR INSERT
TO anon, authenticated
WITH CHECK (true);

CREATE POLICY "Allow anon update users"
ON public.users FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);

-- Policies for public.security_logs
CREATE POLICY "Allow anon read security_logs"
ON public.security_logs FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "Allow anon insert security_logs"
ON public.security_logs FOR INSERT
TO anon, authenticated
WITH CHECK (true);

CREATE POLICY "Allow anon delete security_logs"
ON public.security_logs FOR DELETE
TO anon, authenticated
USING (true);

-- 6. Insert Initial Demo Users
INSERT INTO public.users (username, password, failed_attempts, is_locked)
VALUES 
    ('test1', 'palak', 0, false),
    ('test2', 'palak', 2, false),
    ('test3', 'palak', 5, true)
ON CONFLICT (username) DO NOTHING;

-- 7. Insert Initial Logs
INSERT INTO public.security_logs (username, event_type, risk_level, dfa_state, details)
VALUES 
    ('test1', 'REGISTER', 'LOW', 'q0', 'User registered successfully'),
    ('test1', 'LOGIN_SUCCESS', 'LOW', 'q0', 'Authentication verified. DFA state reset to q0'),
    ('test2', 'LOGIN_FAILED', 'LOW', 'q1', 'Incorrect password entered'),
    ('test2', 'LOGIN_FAILED', 'LOW', 'q2', 'Incorrect password entered (consecutive attempt 2)'),
    ('test3', 'LOGIN_FAILED', 'MEDIUM', 'q3', 'Threshold warning: 3 consecutive failures'),
    ('test3', 'LOGIN_FAILED', 'HIGH', 'q4', 'High risk threshold reached'),
    ('test1', 'ATTACK_DETECTED', 'CRITICAL', 'q5', 'Brute-force pattern identified. Account locked.'),
    ('test2', 'LOGIN_BLOCKED', 'CRITICAL', 'q5', 'Login rejected: account is in locked state')
ON CONFLICT DO NOTHING;

