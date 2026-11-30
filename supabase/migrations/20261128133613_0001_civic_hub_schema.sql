/*
# Community Insight Hub - Core Schema

## Purpose
Community issue-reporting and management platform. Residents report local
problems; Admins review, update status, add remarks and resolve them; a
Moderator manages Admin accounts. Initial community: Sheela Nagar,
Visakhapatnam, Andhra Pradesh (configurable from the frontend).

## 1. New Tables
- `profiles` — mirrors auth.users with full_name, role, phone, created_at.
  - `id` uuid PK -> auth.users(id) ON DELETE CASCADE
  - `full_name` text NOT NULL
  - `role` text NOT NULL DEFAULT 'resident' CHECK in (resident, admin, moderator)
  - `phone` text
  - `active` boolean DEFAULT true (used to deactivate admins)
  - `created_at` timestamptz DEFAULT now()
- `issues` — community issue reports.
  - `id` uuid PK
  - `report_id` text UNIQUE (human readable, e.g. RPT-000123)
  - `resident_id` uuid NOT NULL DEFAULT auth.uid() -> auth.users
  - `title`, `description`, `category`, `severity`, `locality`, `address` text
  - `image_path` text (storage object path, nullable)
  - `status` text NOT NULL DEFAULT 'Submitted'
  - `created_at`, `updated_at` timestamptz
- `issue_updates` — history of status changes + remarks on an issue.
  - `id` uuid PK
  - `issue_id` uuid -> issues(id) ON DELETE CASCADE
  - `status` text
  - `remark` text
  - `updated_by` uuid -> auth.users
  - `created_at` timestamptz DEFAULT now()
- `announcements` — community announcements published by admins.
  - `id` uuid PK
  - `title`, `content` text
  - `author_id` uuid -> auth.users
  - `created_at` timestamptz DEFAULT now()

## 2. Sequences
- `report_id_seq` — feeds the human-readable report_id default.

## 3. Functions
- `app_role()` — returns the caller's role from JWT app_metadata (resident/admin/moderator).
- `handle_new_user()` — BEFORE INSERT trigger on auth.users that defaults
  raw_app_meta_data.role to 'resident' when not already set (so service-role
  created admins/moderators keep their assigned role, public sign-ups get resident).

## 4. Security
- RLS enabled on profiles, issues, issue_updates, announcements.
- Column-level grants: profiles UPDATE restricted to (full_name, phone) so users
  cannot change their own role/active flag.
- issues: residents read/update own; admins/moderators read all and update
  status fields; residents insert own.
- issue_updates: residents read updates on their own issues; admins/moderators
  read all and insert updates.
- announcements: all authenticated can read; admins/moderators write.
- Storage bucket `issue-photos` created; policies for upload (owner) and read.
- Grants target `authenticated` (the app requires sign-in). `service_role` gets
  full grants for edge functions that manage admin accounts.
*/

-- ---------- helper: role from JWT ----------
CREATE OR REPLACE FUNCTION public.app_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY INVOKER
AS $$
  SELECT COALESCE(
    auth.jwt() -> 'app_metadata' ->> 'role',
    'resident'
  );
$$;

-- ---------- profiles ----------
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  role text NOT NULL DEFAULT 'resident' CHECK (role IN ('resident','admin','moderator')),
  phone text,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.profiles TO authenticated, anon;
GRANT UPDATE (full_name, phone) ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;

DROP POLICY IF EXISTS "profiles_select_self_or_staff" ON public.profiles;
CREATE POLICY "profiles_select_self_or_staff"
ON public.profiles FOR SELECT
TO authenticated
USING (id = auth.uid() OR public.app_role() IN ('admin','moderator'));

DROP POLICY IF EXISTS "profiles_update_self" ON public.profiles;
CREATE POLICY "profiles_update_self"
ON public.profiles FOR UPDATE
TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

-- ---------- report id sequence ----------
CREATE SEQUENCE IF NOT EXISTS public.report_id_seq START 1;

-- ---------- issues ----------
CREATE TABLE IF NOT EXISTS public.issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id text UNIQUE NOT NULL DEFAULT ('RPT-' || lpad(nextval('public.report_id_seq')::text, 6, '0')),
  resident_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL,
  category text NOT NULL,
  severity text NOT NULL,
  locality text NOT NULL,
  address text NOT NULL,
  image_path text,
  status text NOT NULL DEFAULT 'Submitted' CHECK (status IN ('Submitted','Under Review','In Progress','Resolved','Rejected','Reopened')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS issues_resident_idx ON public.issues(resident_id);
CREATE INDEX IF NOT EXISTS issues_status_idx ON public.issues(status);
CREATE INDEX IF NOT EXISTS issues_created_idx ON public.issues(created_at DESC);

ALTER TABLE public.issues ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON public.issues TO authenticated;
GRANT ALL ON public.issues TO service_role;
GRANT USAGE ON SEQUENCE public.report_id_seq TO authenticated;

DROP POLICY IF EXISTS "issues_select_own_or_staff" ON public.issues;
CREATE POLICY "issues_select_own_or_staff"
ON public.issues FOR SELECT
TO authenticated
USING (resident_id = auth.uid() OR public.app_role() IN ('admin','moderator'));

DROP POLICY IF EXISTS "issues_insert_own_resident" ON public.issues;
CREATE POLICY "issues_insert_own_resident"
ON public.issues FOR INSERT
TO authenticated
WITH CHECK (resident_id = auth.uid());

DROP POLICY IF EXISTS "issues_update_staff" ON public.issues;
CREATE POLICY "issues_update_staff"
ON public.issues FOR UPDATE
TO authenticated
USING (public.app_role() IN ('admin','moderator'))
WITH CHECK (public.app_role() IN ('admin','moderator'));

-- ---------- issue_updates ----------
CREATE TABLE IF NOT EXISTS public.issue_updates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  issue_id uuid NOT NULL REFERENCES public.issues(id) ON DELETE CASCADE,
  status text,
  remark text,
  updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS issue_updates_issue_idx ON public.issue_updates(issue_id);

ALTER TABLE public.issue_updates ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON public.issue_updates TO authenticated;
GRANT ALL ON public.issue_updates TO service_role;

DROP POLICY IF EXISTS "updates_select_own_or_staff" ON public.issue_updates;
CREATE POLICY "updates_select_own_or_staff"
ON public.issue_updates FOR SELECT
TO authenticated
USING (
  EXISTS (SELECT 1 FROM public.issues i WHERE i.id = issue_updates.issue_id AND i.resident_id = auth.uid())
  OR public.app_role() IN ('admin','moderator')
);

DROP POLICY IF EXISTS "updates_insert_staff" ON public.issue_updates;
CREATE POLICY "updates_insert_staff"
ON public.issue_updates FOR INSERT
TO authenticated
WITH CHECK (public.app_role() IN ('admin','moderator'));

-- ---------- announcements ----------
CREATE TABLE IF NOT EXISTS public.announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  author_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS announcements_created_idx ON public.announcements(created_at DESC);

ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.announcements TO authenticated, anon;
GRANT INSERT, UPDATE, DELETE ON public.announcements TO authenticated;
GRANT ALL ON public.announcements TO service_role;

DROP POLICY IF EXISTS "announcements_select_all" ON public.announcements;
CREATE POLICY "announcements_select_all"
ON public.announcements FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "announcements_insert_staff" ON public.announcements;
CREATE POLICY "announcements_insert_staff"
ON public.announcements FOR INSERT
TO authenticated
WITH CHECK (public.app_role() IN ('admin','moderator'));

DROP POLICY IF EXISTS "announcements_update_staff" ON public.announcements;
CREATE POLICY "announcements_update_staff"
ON public.announcements FOR UPDATE
TO authenticated
USING (public.app_role() IN ('admin','moderator'))
WITH CHECK (public.app_role() IN ('admin','moderator'));

DROP POLICY IF EXISTS "announcements_delete_staff" ON public.announcements;
CREATE POLICY "announcements_delete_staff"
ON public.announcements FOR DELETE
TO authenticated
USING (public.app_role() IN ('admin','moderator'));

-- ---------- auth.users trigger: default role resident ----------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.raw_app_meta_data ->> 'role' IS NULL THEN
    NEW.raw_app_meta_data := COALESCE(NEW.raw_app_meta_data, '{}'::jsonb) || jsonb_build_object('role','resident');
  END IF;
  INSERT INTO public.profiles (id, full_name, role, phone)
  VALUES (NEW.id, NEW.raw_user_meta_data ->> 'full_name', NEW.raw_app_meta_data ->> 'role', NEW.raw_user_meta_data ->> 'phone')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
BEFORE INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ---------- storage bucket for issue photos ----------
INSERT INTO storage.buckets (id, name, public)
VALUES ('issue-photos', 'issue-photos', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "photos_upload_owner" ON storage.objects;
CREATE POLICY "photos_upload_owner"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'issue-photos' AND owner = auth.uid());

DROP POLICY IF EXISTS "photos_read_public" ON storage.objects;
CREATE POLICY "photos_read_public"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'issue-photos');

DROP POLICY IF EXISTS "photos_delete_owner" ON storage.objects;
CREATE POLICY "photos_delete_owner"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'issue-photos' AND owner = auth.uid());
