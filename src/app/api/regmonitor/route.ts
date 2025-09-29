import { NextRequest, NextResponse } from 'next/server';

import { supabase } from '@/lib/supabaseClient';

const CACHE_EXPIRY_MINUTES = 10;
async function fetchFromSource() {
    const res = await fetch('https://digitalregintel.com/chat/myregmonitorfeed/');

    if (!res.ok) {
        console.error(`Source API error: ${res.status} ${res.statusText}`);
        throw new Error('Source API failed');
    }

    return res.json();
}

async function refreshInBackground(id: string) {
    fetchFromSource()
        .then(async (freshData) => {
            await supabase.from('regulation_feed_cache').upsert({
                id,
                data: freshData,
                updated_at: new Date().toISOString(),
            });
            console.log('Cache updated in background');
        })
        .catch((err) => console.error('Background refresh failed:', err));
}


export async function GET() {
    const now = new Date();

    // 1. Get cached data
    const { data: cached, error } = await supabase
        .from('regulation_feed_cache')
        .select('*')
        .limit(100); // better than .single() for no-row cases
    if (error) {
        console.error('Supabase error:', error);
        return NextResponse.json({ error: 'DB error' }, { status: 500 });
    }

    // 2. If cache exists & not expired
    return NextResponse.json(cached);
    // 3. No cache — fetch and store
    // 3. No cache — fetch and store
    try {
        const freshData = await fetchFromSource();

        const { error: upsertError } = await supabase
            .from('regulation_feed_cache')
            .upsert({ id, data: freshData, updated_at: now.toISOString() }, { onConflict: 'id' });

        if (upsertError) {
            console.error('Supabase upsert error:', upsertError);
        }

        return NextResponse.json(freshData);

    } catch (err) {
        console.error('Fresh fetch failed:', err);

        // Try serving stale cache if it exists
        const { data: staleCache } = await supabase
            .from('regulation_feed_cache')
            .select('*')
            .eq('id', id)
            .maybeSingle();

        if (staleCache) {
            console.warn('Serving stale cache due to source failure');
            return NextResponse.json(staleCache.data);
        }

        return NextResponse.json({ error: 'Failed to fetch feed' }, { status: 500 });
    }
} 