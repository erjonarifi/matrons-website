import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  await supabase.auth.signOut();

  const referer = request.headers.get('referer') || '/sq';
  return NextResponse.redirect(new URL(referer, request.url));
}
