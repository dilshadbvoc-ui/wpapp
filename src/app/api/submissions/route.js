import { NextResponse } from 'next/server';
import { dbConnect, Submission } from '@/lib/db';

export async function GET() {
  try {
    await dbConnect();
    const submissions = await Submission.find().sort({ submittedAt: -1 });
    return NextResponse.json(submissions);
  } catch (error) {
    console.error('Error fetching submissions via Next.js API route:', error);
    return NextResponse.json({ success: false, message: 'Internal server error.' }, { status: 500 });
  }
}
export const dynamic = 'force-dynamic';
