import { NextResponse } from 'next/server';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as { email?: unknown } | null;
    const rawEmail = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';

    if (!rawEmail || rawEmail.length > 254 || !EMAIL_PATTERN.test(rawEmail)) {
      return NextResponse.json(
        { ok: false, error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: "You're subscribed! Weekly Lightroom look breakdowns are on their way.",
      subscribedAt: new Date().toISOString()
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Could not complete your subscription. Please try again.' },
      { status: 500 }
    );
  }
}
