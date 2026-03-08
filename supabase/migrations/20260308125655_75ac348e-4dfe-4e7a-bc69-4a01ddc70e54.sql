
-- Voice notes table
CREATE TABLE public.voice_notes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  transcript TEXT NOT NULL,
  title TEXT,
  duration_seconds INTEGER,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.voice_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own voice notes" ON public.voice_notes FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own voice notes" ON public.voice_notes FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own voice notes" ON public.voice_notes FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Add outcome tracking to decision_logs
ALTER TABLE public.decision_logs ADD COLUMN IF NOT EXISTS outcome TEXT;
ALTER TABLE public.decision_logs ADD COLUMN IF NOT EXISTS outcome_date TIMESTAMP WITH TIME ZONE;
ALTER TABLE public.decision_logs ADD COLUMN IF NOT EXISTS satisfaction_score INTEGER;

-- Allow users to update their decisions (for adding outcomes)
CREATE POLICY "Users can update own decisions" ON public.decision_logs FOR UPDATE TO authenticated USING (auth.uid() = user_id);
