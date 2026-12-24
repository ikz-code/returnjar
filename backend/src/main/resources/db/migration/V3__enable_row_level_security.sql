-- Keep application data accessible only through the trusted Spring backend.
-- Supabase roles and its optional event-trigger helper are supplied by Supabase.
ALTER TABLE public.app_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.returns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.return_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_imports ENABLE ROW LEVEL SECURITY;

REVOKE ALL PRIVILEGES ON TABLE
  public.app_users,
  public.orders,
  public.returns,
  public.return_events,
  public.email_imports
FROM anon, authenticated;

