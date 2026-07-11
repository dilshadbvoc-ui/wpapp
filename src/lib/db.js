import mongoose from 'mongoose';

const MONGO_URI = process.env.MONGODB_URI || 'mongodb+srv://dilshadbvoc_db_user:wp123@appwp.eqccdhy.mongodb.net/world_passport?appName=appwp';

if (!MONGO_URI) {
  throw new Error('Please define the MONGO_URI database connection string.');
}

/**
  Global is used here to maintain a cached connection across hot reloads
  in development. This prevents connections growing exponentially
  during API route usage.
 */
let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

export async function dbConnect() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    cached.promise = mongoose.connect(MONGO_URI, opts).then((mongoose) => {
      console.log('MongoDB connected successfully via Mongoose cache.');
      return mongoose;
    });
  }
  
  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}

// Model Definition
const submissionSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  submittedAt: { type: String, required: true },
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
  personalInfo: {
    name: { type: String, required: true },
    dob: String,
    email: String,
    phone: { type: String, required: true },
    address: String,
    gender: String
  },
  educationalInfo: {
    highestQualification: String,
    college: String,
    passingYear: String
  },
  courseInfo: {
    programName: String,
    ielts: String,
    registrationDate: String,
    internship: String,
    placement: String,
    paymentMode: String,
    paymentDate: String
  },
  documents: {
    proofDoc: String,         // base64 data URI
    qualificationDoc: String, // base64 data URI
    proofOriginalName: String,
    qualificationOriginalName: String
  }
});

export const Submission = mongoose.models.Submission || mongoose.model('Submission', submissionSchema);
