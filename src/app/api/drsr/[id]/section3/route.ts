import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { DRSR } from '@/models';

export const dynamic = 'force-dynamic';

/**
 * POST /api/drsr/[id]/section3
 * Append-only: add a new action entry to a domain section in Section 3
 * or update evidence index entries. Existing entries cannot be modified.
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectToMongoDB();
    const { id } = params;
    const body = await request.json();

    const drsr = await DRSR.findById(id);
    if (!drsr) {
      return NextResponse.json({ error: 'DRSR not found' }, { status: 404 });
    }

    if (!drsr.section3_content) {
      return NextResponse.json({ error: 'Section 3 has not been generated' }, { status: 400 });
    }

    const s3 = drsr.section3_content as any;
    const { action, domainIndex, entry } = body;

    if (action === 'add_action') {
      if (domainIndex === undefined || domainIndex < 0 || domainIndex >= s3.domainSections.length) {
        return NextResponse.json({ error: 'Invalid domain index' }, { status: 400 });
      }
      if (!entry?.date || !entry?.actionType || !entry?.description) {
        return NextResponse.json({ error: 'Action entry requires date, actionType, and description' }, { status: 400 });
      }

      const newEntry = {
        id: `ACT-${Date.now()}`,
        date: entry.date,
        actionType: entry.actionType,
        description: entry.description,
        evidenceRef: entry.evidenceRef || '',
        createdAt: new Date().toISOString(),
      };

      s3.domainSections[domainIndex].actions.push(newEntry);
      s3.registerIntegrity.lastEntryAdded = new Date().toISOString().split('T')[0];

    } else if (action === 'add_evidence') {
      if (!entry?.ref || !entry?.description) {
        return NextResponse.json({ error: 'Evidence entry requires ref and description' }, { status: 400 });
      }

      const existing = s3.evidenceIndex.find((e: any) => e.ref === entry.ref);
      if (existing && existing.description) {
        return NextResponse.json({ error: 'Evidence entry already exists and cannot be modified' }, { status: 400 });
      }

      if (existing) {
        existing.description = entry.description;
        existing.date = entry.date || '';
        existing.locationCustodian = entry.locationCustodian || '';
      } else {
        s3.evidenceIndex.push({
          ref: entry.ref,
          description: entry.description,
          date: entry.date || '',
          locationCustodian: entry.locationCustodian || '',
        });
      }

    } else if (action === 'update_reasonableness') {
      if (domainIndex === undefined || domainIndex < 0 || domainIndex >= s3.domainSections.length) {
        return NextResponse.json({ error: 'Invalid domain index' }, { status: 400 });
      }
      if (!entry?.text) {
        return NextResponse.json({ error: 'Reasonableness statement text is required' }, { status: 400 });
      }
      s3.domainSections[domainIndex].reasonablenessStatement = entry.text;

    } else {
      return NextResponse.json({ error: 'Invalid action. Use: add_action, add_evidence, or update_reasonableness' }, { status: 400 });
    }

    drsr.section3_content = s3;
    drsr.markModified('section3_content');
    drsr.updated_at = new Date();
    await drsr.save();

    return NextResponse.json({
      message: 'Section 3 updated successfully',
      section3: s3,
    });
  } catch (error: any) {
    console.error('Section 3 update error:', error);
    return NextResponse.json({ error: error.message || 'Failed to update Section 3' }, { status: 500 });
  }
}
