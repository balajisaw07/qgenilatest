import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '..', '.env') });

import Course from '../src/models/Course.js';
import User from '../src/models/User.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/qgenii';

const checkData = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB\n');

    // Get a mentor
    const mentor = await User.findOne({ email: 'sarah.mentor@qgenii.com' });
    console.log('Mentor ID:', mentor._id.toString());
    console.log('Mentor Object ID type:', typeof mentor._id);
    
    // Get a course by this mentor
    const course = await Course.findOne({ mentor: mentor._id });
    console.log('\nCourse found:', course.title);
    console.log('Course mentor field:', course.mentor);
    console.log('Course mentor type:', typeof course.mentor);
    console.log('Course mentor toString():', course.mentor.toString());
    
    // Check comparison
    console.log('\nComparison test:');
    console.log('mentor._id.toString():', mentor._id.toString());
    console.log('course.mentor.toString():', course.mentor.toString());
    console.log('Are they equal?', mentor._id.toString() === course.mentor.toString());
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

checkData();
