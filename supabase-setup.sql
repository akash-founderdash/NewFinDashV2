-- Create the afford_sessions table for the "Can I Afford This?" tool
CREATE TABLE IF NOT EXISTS afford_sessions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    income NUMERIC NOT NULL CHECK (income > 0),
    expenses NUMERIC NOT NULL CHECK (expenses >= 0),
    savings NUMERIC NOT NULL CHECK (savings >= 0),
    purchase NUMERIC NOT NULL CHECK (purchase > 0),
    result TEXT NOT NULL CHECK (result IN ('yes', 'savings', 'no')),
    note TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE
    afford_sessions ENABLE ROW LEVEL SECURITY;

-- Create a policy that allows anyone to read and insert (since this is a public tool)
CREATE POLICY "Allow public access to afford_sessions" ON afford_sessions FOR ALL USING (true);

-- Add an index on created_at for better performance
CREATE INDEX IF NOT EXISTS afford_sessions_created_at_idx ON afford_sessions (created_at DESC);

-- Add comments for documentation
COMMENT ON TABLE afford_sessions IS 'Stores affordability calculation sessions for the "Can I Afford This?" tool';

COMMENT ON COLUMN afford_sessions.income IS 'Monthly income in rupees';

COMMENT ON COLUMN afford_sessions.expenses IS 'Monthly expenses in rupees';

COMMENT ON COLUMN afford_sessions.savings IS 'Current savings in rupees';

COMMENT ON COLUMN afford_sessions.purchase IS 'Purchase amount in rupees';

COMMENT ON COLUMN afford_sessions.result IS 'Affordability result: yes, savings, or no';

COMMENT ON COLUMN afford_sessions.note IS 'Explanation message for the result';