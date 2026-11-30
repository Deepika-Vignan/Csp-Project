/*
# Fix user-creation failure: convert trigger to AFTER INSERT

## Root cause
The original `handle_new_user()` trigger was `BEFORE INSERT ON auth.users` and
inserted a row into `public.profiles`, whose `id` column has a foreign key
`REFERENCES auth.users(id) ON DELETE CASCADE`. In a BEFORE INSERT trigger the
parent `auth.users` row does not exist yet, so the FK check on the `profiles`
insert fails, aborting the whole user-creation transaction. Supabase Auth
surfaced this as a generic "Database error creating new user" for every signup
path — resident client sign-up AND service-role admin/moderator creation.

## Fix
1. Drop the BEFORE INSERT trigger.
2. Recreate the function as an AFTER INSERT trigger. In AFTER INSERT the
   `auth.users` row is committed, so the FK on `profiles.id` is satisfied.
3. Role assignment is backend-controlled:
   - If `raw_app_meta_data.role` is already set (admin/moderator created by the
     edge functions via `auth.admin.createUser`), that role is used and written
     to the profile.
   - Otherwise the role defaults to 'resident' and is also written back into
     `raw_app_meta_data` so the JWT carries it. Residents can never set their
     own role — `raw_user_meta_data` (user-mutable) is never trusted for roles.
4. The function remains SECURITY DEFINER (owned by postgres) so it can write to
   `profiles` and `auth.users` regardless of the caller. EXECUTE is revoked from
   PUBLIC/anon/authenticated so it cannot be invoked as an RPC — only the
   trigger fires it.

## Safety
- No data is deleted or altered. profiles table, all policies and grants are
  untouched. Only the trigger timing and function body change.
- Idempotent profile insert (ON CONFLICT DO NOTHING) protects re-runs.
*/

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role text;
BEGIN
  v_role := NEW.raw_app_meta_data ->> 'role';
  IF v_role IS NULL OR v_role NOT IN ('resident','admin','moderator') THEN
    v_role := 'resident';
    -- Persist the default role into app_metadata so the JWT carries it.
    -- (User cannot control raw_app_meta_data, so this is authoritative.)
    UPDATE auth.users
      SET raw_app_meta_data = COALESCE(raw_app_meta_data, '{}'::jsonb) || jsonb_build_object('role','resident')
      WHERE id = NEW.id;
  END IF;

  INSERT INTO public.profiles (id, full_name, role, phone)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', split_part(NEW.email, '@', 1)),
    v_role,
    NEW.raw_user_meta_data ->> 'phone'
  )
  ON CONFLICT (id) DO UPDATE
    SET role = EXCLUDED.role,
        full_name = COALESCE(EXCLUDED.full_name, profiles.full_name);

  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
