// utils/regintelx-utils.ts
import { supabase } from '../lib/supabaseClient'; // adjust path as needed

export async function getDocsForUser({
  domains = [],
  jurisdictions = [],
  agencies = [],
}: {
  domains: string[];
  jurisdictions: string[];
  agencies?: string[];
}) {
  const lastMonday = getLastMonday().toISOString();

  const { data, error } = await supabase
    .from('regintel_docs')
    .select('*')
    .gte('date_published', lastMonday)
    .or(
      [
        `domain.in.(${domains.join(',')})`,
        `jurisdiction.in.(${jurisdictions.join(',')})`,
        ...(agencies?.length ? [`agency.in.(${agencies.join(',')})`] : [])
      ].join(',')
    )
    .order('date_published', { ascending: false })
    .limit(5);

  if (error) {
    console.error('[getDocsForUser] Supabase error:', error);
    return [];
  }

  return data;
}

export async function getRegIntelXHighlight(userId: string, excludeDocIds: string[] = []) {
  const lastMonday = getLastMonday().toISOString();

  const { data, error } = await supabase
    .from('regintel_docs')
    .select('*')
    .gte('date_published', lastMonday)
    .not('doc_id', 'in', `(${excludeDocIds.join(',') || 'none'})`)
    .in('domain', ['AI', 'Blockchain', 'Crypto', 'DeFi'])
    .order('strategic_value', { ascending: false })
    .limit(1);

  if (error || !data || data.length === 0) {
    console.warn('[getRegIntelXHighlight] No highlight found or Supabase error:', error);
    return null;
  }

  const doc = data[0];

  return {
    title: `📌 RegIntelX Highlights: ${doc.title}`,
    summary: `
**What happened:** ${doc.summary_a}

**Why it matters:** ${doc.relevance_tags?.join(', ') || 'Key industry shift'}

**Operator takeaway:** ${doc.operator_takeaway || 'Monitor evolving compliance demands across jurisdictions.'}
    `,
  };
}

function getLastMonday(): Date {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1); // Sunday is 0
  return new Date(now.setDate(diff));
}
