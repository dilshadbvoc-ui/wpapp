import { NextResponse } from 'next/server';
import { dbConnect, Submission } from '@/lib/db';

export async function POST(req) {
  try {
    await dbConnect();
    const formData = await req.formData();

    // ── Personal Info ────────────────────────────────
    const name  = formData.get('name');
    const phone = formData.get('phone');
    const dob     = formData.get('dob')     || '';
    const email   = formData.get('email')   || '';
    const address = formData.get('address') || '';
    const gender  = formData.get('gender')  || '';

    // ── Educational Info ─────────────────────────────
    const highestQualification = formData.get('highestQualification') || '';
    const college     = formData.get('college')     || '';
    const passingYear = formData.get('passingYear') || '';

    // ── Course Info ──────────────────────────────────
    const programName      = formData.get('programName')      || '';
    const ielts            = formData.get('ielts')            || 'not_interested';
    const registrationDate = formData.get('registrationDate') || '';
    const internship       = formData.get('internship')       || 'not';
    const placement        = formData.get('placement')        || 'not';
    const paymentMode      = formData.get('paymentMode')      || '';
    const paymentDate      = formData.get('paymentDate')      || '';

    // ── Validation ───────────────────────────────────
    if (!name || !phone) {
      return NextResponse.json(
        { success: false, message: 'Name and Phone number are required.' },
        { status: 400 }
      );
    }

    // ── File Handling (Base64 — works on serverless) ──
    // No filesystem writes; store as data URIs in MongoDB.
    async function fileToBase64(file) {
      if (!file || typeof file === 'string' || file.size === 0) return null;
      const bytes  = await file.arrayBuffer();
      const base64 = Buffer.from(bytes).toString('base64');
      const mime   = file.type || 'application/octet-stream';
      return { dataUri: `data:${mime};base64,${base64}`, name: file.name };
    }

    const [proofResult, qualResult] = await Promise.all([
      fileToBase64(formData.get('proofDoc')),
      fileToBase64(formData.get('qualificationDoc')),
    ]);

    // ── Save to MongoDB ───────────────────────────────
    const newSubmission = new Submission({
      id:          'APP-' + Date.now(),
      submittedAt: new Date().toISOString(),
      status:      'Pending',
      personalInfo: { name, dob, email, phone, address, gender },
      educationalInfo: { highestQualification, college, passingYear },
      courseInfo: {
        programName,
        ielts,
        registrationDate,
        internship,
        placement,
        paymentMode,
        paymentDate,
      },
      documents: {
        proofDoc:                proofResult?.dataUri       ?? null,
        qualificationDoc:        qualResult?.dataUri        ?? null,
        proofOriginalName:       proofResult?.name          ?? null,
        qualificationOriginalName: qualResult?.name         ?? null,
      },
    });

    await newSubmission.save();

    return NextResponse.json({
      success: true,
      message: 'Application submitted successfully!',
      submissionId: newSubmission.id,
    });

  } catch (error) {
    console.error('Error submitting application:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error.', detail: error.message },
      { status: 500 }
    );
  }
}
