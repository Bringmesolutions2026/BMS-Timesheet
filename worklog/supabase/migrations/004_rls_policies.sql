-- 004_rls_policies.sql

-- Enable RLS
ALTER TABLE public.profiles    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shifts       ENABLE ROW LEVEL SECURITY;

-- Helper: is current user admin?
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ── PROFILES ──────────────────────────────────────────────────────
DROP POLICY IF EXISTS "profiles_select_own"  ON public.profiles;
DROP POLICY IF EXISTS "profiles_select_admin" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_own"  ON public.profiles;

CREATE POLICY "profiles_select_own"
  ON public.profiles FOR SELECT
  USING (id = auth.uid() OR public.is_admin());

CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE
  USING (id = auth.uid() OR public.is_admin());

CREATE POLICY "profiles_insert_admin"
  ON public.profiles FOR INSERT
  WITH CHECK (public.is_admin() OR id = auth.uid());

-- ── TEAM MEMBERS ──────────────────────────────────────────────────
DROP POLICY IF EXISTS "team_members_select" ON public.team_members;
DROP POLICY IF EXISTS "team_members_insert" ON public.team_members;
DROP POLICY IF EXISTS "team_members_update" ON public.team_members;

CREATE POLICY "team_members_select"
  ON public.team_members FOR SELECT
  USING (true); -- all logged-in users can read

CREATE POLICY "team_members_insert"
  ON public.team_members FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "team_members_update"
  ON public.team_members FOR UPDATE
  USING (public.is_admin());

-- ── SHIFTS ────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "shifts_select_own"   ON public.shifts;
DROP POLICY IF EXISTS "shifts_insert_own"   ON public.shifts;
DROP POLICY IF EXISTS "shifts_update_own"   ON public.shifts;
DROP POLICY IF EXISTS "shifts_select_admin" ON public.shifts;
DROP POLICY IF EXISTS "shifts_update_admin" ON public.shifts;
DROP POLICY IF EXISTS "shifts_delete_admin" ON public.shifts;

CREATE POLICY "shifts_select_own"
  ON public.shifts FOR SELECT
  USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "shifts_insert_own"
  ON public.shifts FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "shifts_update_own"
  ON public.shifts FOR UPDATE
  USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "shifts_delete_admin"
  ON public.shifts FOR DELETE
  USING (public.is_admin());
