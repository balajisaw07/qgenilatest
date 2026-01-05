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

const checkMentorCourses = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB\n');

    const mentorId1 = '690cd8cd798739d14693bf69';
    const mentorId2 = '690cd8cd798739d14693bf6d';
    
    const mentor1 = await User.findById(mentorId1);
    const mentor2 = await User.findById(mentorId2);
    
    console.log('Mentor 1:', mentor1?.name, mentor1?.email);
    console.log('Mentor 2:', mentor2?.name, mentor2?.email);
    
    const courses1 = await Course.find({ mentor: mentorId1 }).select('title mentor');
    const courses2 = await Course.find({ mentor: mentorId2 }).select('title mentor');
    
    console.log('\nCourses for Mentor 1 (' + mentor1?.name + '):');
    courses1.forEach(c => console.log('  -', c.title, '(ID:', c._id.toString() + ')'));
    
    console.log('\nCourses for Mentor 2 (' + mentor2?.name + '):');
    courses2.forEach(c => console.log('  -', c.title, '(ID:', c._id.toString() + ')'));
    
    // Check the problematic course
    const problemCourse = await Course.findById('690cd8d0798739d14693bfdd');
    console.log('\nProblematic Course ID 690cd8d0798739d14693bfdd:');
    console.log('  Title:', problemCourse?.title);
    console.log('  Mentor:', problemCourse?.mentor.toString());
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

checkMentorCourses();
