import { NextResponse } from 'next/server';
import { dbConnect, Submission } from '@/lib/db';

export async function PATCH(req, { params }) {
  try {
    const { id } = params;
    const { status } = await req.json();

    if (!['Pending', 'Approved', 'Rejected'].includes(status)) {
      return NextResponse.json({ success: false, message: 'Invalid status value.' }, { status: 400 });
    }

    await dbConnect();

    const updatedSubmission = await Submission.findOneAndUpdate(
      { id: id },
      { status: status },
      { new: true }
    );

    if (!updatedSubmission) {
      return NextResponse.json({ success: false, message: 'Submission not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: `Status updated to ${status} successfully.`, submission: updatedSubmission });
  } catch (error) {
    console.error('Error updating status via Next.js API route:', error);
    return NextResponse.json({ success: false, message: 'Internal server error.' }, { status: 500 });
  }
}
