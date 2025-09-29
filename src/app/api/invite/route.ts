import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabaseClient';
import { sendEmailViaSMTP } from '@/lib/emailService';

async function sendInviteEmail(email: string, inviteId: string, inviterName: string | null) {
  const inviteLink = `${process.env.NEXT_PUBLIC_SITE_URL}/auth/sign-up?invite=${inviteId}`;
  
  const subject = 'You are invited to join RegIntel';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>You are invited to join RegIntel</h2>
      <p>Hello!</p>
      <p>${inviterName ? `${inviterName} has` : 'You have been'} invited you to join RegIntel, a comprehensive regulatory intelligence platform.</p>
      <p>Click the link below to accept your invitation and create your account:</p>
      <a href="${inviteLink}" style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block;">Accept Invitation</a>
      <p>If the button does not work, copy and paste this link into your browser:</p>
      <p>${inviteLink}</p>
      <p>Best regards,<br>The RegIntel Team</p>
    </div>
  `;
  
  await sendEmailViaSMTP({
    to: email,
    subject,
    html,
  });
}

export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.split(' ')[1];
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized – no token provided' }, { status: 401 });
    }

    const { data, error } = await supabase.auth.getUser(token);
    const user = data?.user;
    if (error || !user) {
      console.error('Session error:', error);
      return NextResponse.json({ error: 'Unauthorized. Please login.' }, { status: 401 });
    }

    const userId = user.id;
    const body = await request.json();
    const { invited_email } = body;

    if (!invited_email || !/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(invited_email)) {
      return NextResponse.json({ error: 'Valid email is required' }, { status: 400 });
    }

    // 1. Get company profile of inviter
    const { data: companyProfile, error: companyProfileError } = await supabase
      .from('company_profiles')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (companyProfileError || !companyProfile) {
      return NextResponse.json({ error: 'Company profile not found for this user' }, { status: 400 });
    }

    const company_id = companyProfile.id;

    // 2. Check if the invited email is already registered
    const { data: existingUser } = await supabase
      .from('profiles')
      .select('id')
      .eq('email', invited_email)
      .single();

    if (existingUser) {
      return NextResponse.json({ error: 'This user is already registered. No need to invite.' }, { status: 400 });
    }

    // 3. Check for existing invite to the same company
    const { data: existingInvite } = await supabase
      .from('invites')
      .select('id')
      .eq('invited_email', invited_email)
      .eq('company_id', company_id)
      .single();

    if (existingInvite) {
      return NextResponse.json({ error: 'An invite already exists for this email and company' }, { status: 400 });
    }

    // 4. Create invite
    const { data: invite, error: inviteError } = await supabase
      .from('invites')
      .insert([{
        invited_email,
        invited_by_user_id: userId,
        company_id,
        status: 'pending',
        invited_at: new Date().toISOString(),
      }])
      .select()
      .single();

    if (inviteError) {
      return NextResponse.json({ error: 'Failed to create invite' }, { status: 500 });
    }

    // 5. Get inviter's name
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('username')
      .eq('id', userId)
      .single();

    const inviterName = profile?.username || null;

    // 6. Send email
    try {
      await sendInviteEmail(invited_email, invite.id, inviterName);

      await supabase
        .from('invites')
        .update({ status: 'email_sent' })
        .eq('id', invite.id);

      return NextResponse.json({
        message: 'Invite created and email sent',
        inviteId: invite.id,
      });
    } catch (emailError) {
      console.error('Email sending error:', emailError);
      return NextResponse.json({ error: 'Failed to send email invite' }, { status: 500 });
    }

  } catch (err) {
    console.error('Unexpected error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.split(' ')[1];
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized – no token provided' }, { status: 401 });
    }

    const { data, error } = await supabase.auth.getUser(token);
    const user = data?.user;
    if (error || !user) {
      console.error('Session error:', error);
      return NextResponse.json({ error: 'Unauthorized. Please login.' }, { status: 401 });
    }

    const userId = user.id;

    const { data: invites, error: invitesError } = await supabase
      .from('invites')
      .select('*')
      .eq('invited_by_user_id', userId);

    if (invitesError) {
      console.error('Invite fetch error:', invitesError);
      return NextResponse.json({ error: 'Failed to fetch invites' }, { status: 500 });
    }

    return NextResponse.json({ invites });
  } catch (err) {
    console.error('Unexpected error in GET:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}