import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
    // Only purchases recorded by the payment webhook, never synthetic admin locks.
    const requested = new URL(request.url).searchParams.get('id');
    const requestedId = requested === null ? null : Number(requested);
    if (requestedId !== null && (!Number.isInteger(requestedId) || requestedId < 1 || requestedId > 1000000)) return NextResponse.json({ error: 'Invalid lock number' }, { status: 400 });
    let query = db.from('transactions')
      .select('lock_id').eq('type', 'new_lock').gt('amount', 0)
      .not('stripe_event_id', 'is', null);
    if (requestedId !== null) query = query.eq('lock_id', requestedId);
    const { data: purchases, error } = await query.order('lock_id', { ascending: false }).limit(requestedId === null ? 500 : 1);
    if (error) throw error;
    const ids = Array.from(new Set((purchases || []).map(p => Number(p.lock_id)).filter(id => Number.isInteger(id) && id > 0 && id <= 1000000)));
    if (!ids.length) return NextResponse.json({ locks: [], limited: false });
    const locks: { id: number; zone: string; skin: string; status: string; story: string | null }[] = [];
    for (let i = 0; i < ids.length; i += 100) {
      const { data, error: lockError } = await db.from('locks')
        .select('id,zone,skin,status,is_private,content_text')
        .in('id', ids.slice(i, i+100)).in('status', ['Active', 'For_Sale']);
      if (lockError) throw lockError;
      for (const lock of data || []) {
        locks.push({ id: Number(lock.id), zone: lock.zone, skin: lock.skin, status: lock.status,
          story: lock.is_private === false && typeof lock.content_text === 'string' ? lock.content_text.slice(0, 1500) : null });
      }
    }
    return NextResponse.json({ locks, limited: purchases?.length === 500 }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Bridge inventory temporarily unavailable' }, { status: 503 });
  }
}
