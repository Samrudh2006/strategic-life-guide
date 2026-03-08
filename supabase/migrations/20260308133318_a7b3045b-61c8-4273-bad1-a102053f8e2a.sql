
CREATE TABLE public.life_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  health INTEGER NOT NULL DEFAULT 50,
  career INTEGER NOT NULL DEFAULT 50,
  relationships INTEGER NOT NULL DEFAULT 50,
  finance INTEGER NOT NULL DEFAULT 50,
  growth INTEGER NOT NULL DEFAULT 50,
  overall INTEGER GENERATED ALWAYS AS ((health + career + relationships + finance + growth) / 5) STORED,
  recorded_at DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, recorded_at)
);

ALTER TABLE public.life_scores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own scores" ON public.life_scores
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own scores" ON public.life_scores
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own scores" ON public.life_scores
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);
