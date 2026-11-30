/*
# Harden functions: fixed search_path and trigger-only execution

## Changes
1. `public.app_role()` — add an explicit, immutable `search_path` to clear the
   "function_search_path_mutable" lint. The function only reads `auth.jwt()`,
   no relation lookups, so `search_path = pg_catalog` is safe.
2. `public.handle_new_user()` — this is a BEFORE INSERT trigger on
   `auth.users` and must never be called as an RPC. Revoke EXECUTE from
   PUBLIC, anon and authenticated so it cannot be invoked via the Data API.
   Trigger invocation is unaffected (triggers run as the function owner).

## Security
- No data changes.
- Reduces the externally-callable surface of SECURITY DEFINER functions.
*/

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.app_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = pg_catalog
AS $$
  SELECT COALESCE(
    auth.jwt() -> 'app_metadata' ->> 'role',
    'resident'
  );
$$;
