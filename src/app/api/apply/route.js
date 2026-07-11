import { NextResponse } from 'next/server';
import { dbConnect, Submission } from '@/lib/db';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

export async function POST(req) {
  try {
    await dbConnect();
    const formData = await req.formData();

    const name = formData.get('name');
    const phone = formData.get('phone');
    const dob = formData.get('dob');
    const email = formData.get('email');
    const address = formData.get('address');
    const gender = formData.get('gender');

    const highestQualification = formData.get('highestQualification');
    const college = formData.get('college');
    const passingYear = formData.get('passingYear');

    const programName = formData.get('programName');
    const ielts = formData.get('ielts') || 'no';
    const registrationDate = formData.get('registrationDate');
    const internship = formData.get('internship') || 'not';
    const placement = formData.get('placement') || 'not';

    if (!name || !phone) {
      return NextResponse.json({ success: false, message: 'Name and Phone number are required.' }, { status: 400 });
    }

    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
    await mkdir(uploadsDir, { recursive: true });

    let proofDocUrl = null;
    let proofOriginalName = null;
    const proofFile = formData.get('proofDoc');
    if (proofFile && typeof proofFile !== 'string' && proofFile.size > 0) {
      const bytes = await proofFile.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      const ext = path.extname(proofFile.name) || '.pdf';
      const filename = `proofDoc-${uniqueSuffix}${ext}`;
      await writeFile(path.join(uploadsDir, filename), buffer);
      proofDocUrl = `/uploads/${filename}`;
      proofOriginalName = proofFile.name;
    }

    let qualDocUrl = null;
    let qualOriginalName = null;
    const qualFile = formData.get('qualificationDoc');
    if (qualFile && typeof qualFile !== 'string' && qualFile.size > 0) {
      const bytes = await qualFile.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      const ext = path.extname(qualFile.name) || '.pdf';
      const filename = `qualificationDoc-${uniqueSuffix}${ext}`;
      await writeFile(path.join(uploadsDir, filename), buffer);
      qualDocUrl = `/uploads/${filename}`;
      qualOriginalName = qualFile.name;
    }

    const newSubmission = new Submission({
      id: 'APP-' + Date.now(),
      submittedAt: new Date().toISOString(),
      status: 'Pending',
      personalInfo: { name, dob, email, phone, address, gender },
      educationalInfo: { highestQualification, college, passingYear },
      courseInfo: { programName, ielts, registrationDate, internship, placement },
      documents: {
        proofDoc: proofDocUrl,
        qualificationDoc: qualDocUrl,
        proofOriginalName: proofOriginalName,
        qualificationOriginalName: qualOriginalName
      }
    });

    await newSubmission.save();

    return NextResponse.json({ success: true, message: 'Application submitted successfully!', submissionId: newSubmission.id });
  } catch (error) {
    console.error('Error submitting application via Next.js API route:', error);
    return NextResponse.json({ success: false, message: 'Internal server error.' }, { status: 500 });
  }
}
