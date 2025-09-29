import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabaseClient';

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const { id } = params;

        if (!id) {
            return NextResponse.json({ error: 'ID parameter is required' }, { status: 400 });
        }

        // Get cached data from the regulation_feed_cache
        const { data: cached, error } = await supabase
            .from('regulation_feed_cache')
            .select('*')
            .eq('id', id)
            .limit(1)
            .single();
            console.log(cached)
        if (error) {
            console.error('Supabase error:', error);
            return NextResponse.json({ error: 'Database error' }, { status: 500 });
        }

        if (!cached) {
            return NextResponse.json({ error: 'No cached data available' }, { status: 404 });
        }

        // // Find the specific regulation by ID in the feed_items
        // const feedItems = cached.data.feed_items || [];
        // const regulation = feedItems.find((item: any) => item.id === id);

        // if (!regulation) {
        //     return NextResponse.json({ error: 'Regulation not found' }, { status: 404 });
        // }

        return NextResponse.json(cached);

    } catch (error) {
        console.error('Error fetching regulation:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
