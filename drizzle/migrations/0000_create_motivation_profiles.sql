CREATE TABLE public.motivation_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  answers jsonb NOT NULL DEFAULT '{}'::jsonb,
  scores jsonb NOT NULL DEFAULT '{}'::jsonb,
  primary_driver text,
  consent boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.motivation_profiles TO authenticated;
GRANT ALL ON public.motivation_profiles TO service_role;
ALTER TABLE public.motivation_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own motivation profile" ON public.motivation_profiles FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users insert own motivation profile" ON public.motivation_profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own motivation profile" ON public.motivation_profiles FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users delete own motivation profile" ON public.motivation_profiles FOR DELETE TO authenticated USING (auth.uid() = user_id);