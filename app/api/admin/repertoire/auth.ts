import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

/**
 * Shared guard for the repertoire admin routes: returns a Supabase client for a
 * signed-in admin, or a 401 response to send back.
 *
 *   const supabase = await adminClient();
 *   if (supabase instanceof NextResponse) return supabase;
 */
export async function adminClient() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return supabase;
}

export function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}

export function serverError(where: string, error: unknown) {
  console.error(`Error in ${where}:`, error);
  return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
}
