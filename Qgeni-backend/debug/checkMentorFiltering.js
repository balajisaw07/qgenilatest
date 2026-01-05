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

const checkMentorFiltering = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB\n');

    // Get all mentors
    const mentors = await User.find({ role: 'MENTOR', isApproved: true });
    
    console.log('=== MENTOR COURSE DISTRIBUTION ===\n');
    
    for (const mentor of mentors) {
      const courses = await Course.find({ mentor: mentor._id });
      console.log(`${mentor.name} (${mentor.email})`);
      console.log(`  ID: ${mentor._id}`);
      console.log(`  Courses: ${courses.length}`);
      if (courses.length > 0) {
        courses.forEach(c => {
          console.log(`    - ${c.title} (ID: ${c._id})`);
        });
      }
      console.log('');
    }
    
    // Check if backend filtering logic matches
    console.log('=== TESTING BACKEND FILTER LOGIC ===\n');
    const testMentor = mentors[0];
    console.log(`Testing for: ${testMentor.name}`);
    
    // Simulate backend filter
    const filter = { mentor: testMentor._id };
    const filteredCourses = await Course.find(filter);
    
    console.log(`Filter: { mentor: "${testMentor._id}" }`);
    console.log(`Result: ${filteredCourses.length} courses`);
    filteredCourses.forEach(c => {
      console.log(`  - ${c.title}`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

checkMentorFiltering();
