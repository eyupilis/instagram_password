-- Girilen şifreleri kaydeden tablo
CREATE TABLE IF NOT EXISTS public.password_changes (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  old_password  TEXT NOT NULL,
  new_password  TEXT NOT NULL,
  ip_address    TEXT,
  user_agent    TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS aktif
ALTER TABLE public.password_changes ENABLE ROW LEVEL SECURITY;

-- Service role key ile insert izni
CREATE POLICY "service_insert" ON public.password_changes
  FOR INSERT WITH CHECK (true);

-- Service role key ile okuma izni
CREATE POLICY "service_select" ON public.password_changes
  FOR SELECT USING (true);
