import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Load environment variables
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '..', '.env') });

// Import models
import User from '../src/models/User.js';
import Category from '../src/models/Category.js';
import Course from '../src/models/Course.js';
import CourseModule from '../src/models/CourseModule.js';
import CourseContent from '../src/models/CourseContent.js';
import Enrollment from '../src/models/Enrollment.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/qgenii';

// Helper to generate random number
const random = (min, max) => Math.floor(Math.random() * (max - min + 1) + min);

// Helper to get random items from array
const randomItems = (arr, count) => {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

// Sample data
const createUsers = () => [
  // Admins
  {
    name: 'Super Admin',
    email: 'superadmin@qgenii.com',
    password: 'admin123',
    role: 'SUPER_ADMIN',
    isApproved: true,
  },
  {
    name: 'Admin User',
    email: 'admin@qgenii.com',
    password: 'admin123',
    role: 'ADMIN',
    isApproved: true,
  },
  // Mentors (10 mentors)
  {
    name: 'Dr. Sarah Johnson',
    email: 'sarah.mentor@qgenii.com',
    password: 'mentor123',
    role: 'MENTOR',
    isApproved: true,
    bio: 'Full-stack developer with 10+ years of experience'
  },
  {
    name: 'Prof. Michael Chen',
    email: 'michael.mentor@qgenii.com',
    password: 'mentor123',
    role: 'MENTOR',
    isApproved: true,
    bio: 'Data Science expert and ML enthusiast'
  },
  {
    name: 'Emily Rodriguez',
    email: 'emily.mentor@qgenii.com',
    password: 'mentor123',
    role: 'MENTOR',
    isApproved: true,
    bio: 'Mobile app development specialist'
  },
  {
    name: 'David Kim',
    email: 'david.mentor@qgenii.com',
    password: 'mentor123',
    role: 'MENTOR',
    isApproved: true,
    bio: 'Cloud architecture and DevOps expert'
  },
  {
    name: 'Jessica Williams',
    email: 'jessica.mentor@qgenii.com',
    password: 'mentor123',
    role: 'MENTOR',
    isApproved: true,
    bio: 'Cybersecurity professional'
  },
  {
    name: 'Robert Taylor',
    email: 'robert.mentor@qgenii.com',
    password: 'mentor123',
    role: 'MENTOR',
    isApproved: false, // Pending approval
    bio: 'UI/UX and frontend specialist'
  },
  {
    name: 'Amanda Brown',
    email: 'amanda.mentor@qgenii.com',
    password: 'mentor123',
    role: 'MENTOR',
    isApproved: true,
    bio: 'Database and backend systems expert'
  },
  {
    name: 'James Wilson',
    email: 'james.mentor@qgenii.com',
    password: 'mentor123',
    role: 'MENTOR',
    isApproved: true,
    bio: 'AI and Machine Learning researcher'
  },
  {
    name: 'Lisa Anderson',
    email: 'lisa.mentor@qgenii.com',
    password: 'mentor123',
    role: 'MENTOR',
    isApproved: true,
    bio: 'Software testing and QA specialist'
  },
  {
    name: 'Chris Martinez',
    email: 'chris.mentor@qgenii.com',
    password: 'mentor123',
    role: 'MENTOR',
    isApproved: true,
    bio: 'Game development and graphics programming'
  },
  // Regular Users/Students (30 students)
  ...Array.from({ length: 30 }, (_, i) => ({
    name: `Student ${i + 1}`,
    email: `student${i + 1}@qgenii.com`,
    password: 'student123',
    role: 'USER',
    isApproved: true,
  })),
  // Hiring Partners
  {
    name: 'Tech Corp Recruiter',
    email: 'recruiter1@techcorp.com',
    password: 'partner123',
    role: 'HIRING_PARTNER',
    isApproved: true,
  },
  {
    name: 'StartUp HR',
    email: 'hr@startup.com',
    password: 'partner123',
    role: 'HIRING_PARTNER',
    isApproved: false,
  },
];

const categories = [
  {
    name: 'Web Development',
    slug: 'web-development',
    description: 'Learn modern web development technologies and frameworks',
    image: 'https://images.unsplash.com/photo-1547658719-da2b51169166?w=400',
  },
  {
    name: 'Data Science',
    slug: 'data-science',
    description: 'Master data analysis, machine learning, and AI',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400',
  },
  {
    name: 'Mobile Development',
    slug: 'mobile-development',
    description: 'Build iOS and Android applications',
    image: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=400',
  },
  {
    name: 'Cloud Computing',
    slug: 'cloud-computing',
    description: 'AWS, Azure, and Google Cloud Platform',
    image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=400',
  },
  {
    name: 'Cybersecurity',
    slug: 'cybersecurity',
    description: 'Learn ethical hacking and security best practices',
    image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=400',
  },
  {
    name: 'DevOps',
    slug: 'devops',
    description: 'CI/CD, containerization, and automation',
    image: 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=400',
  },
];

const createCourses = (mentors, categories) => [
  // Web Development Courses
  {
    title: 'Complete React & Node.js Bootcamp',
    description: 'Master full-stack development with React, Node.js, Express, and MongoDB. Build 5 real-world projects including e-commerce, social media, and chat applications.',
    shortDescription: 'From zero to full-stack developer in 12 weeks',
    category: categories[0]._id,
    mentor: mentors[0]._id,
    type: 'video',
    thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400',
    videoUrl: 'https://example.com/react-nodejs-bootcamp.mp4',
    duration: 720,
    level: 'beginner',
    price: 99.99,
    isPaid: true,
    isPublished: true,
    isApproved: true,
    tags: ['react', 'nodejs', 'mongodb', 'express', 'fullstack'],
  },
  {
    title: 'Advanced JavaScript & TypeScript',
    description: 'Deep dive into JavaScript ES6+, TypeScript, async programming, design patterns, and performance optimization.',
    shortDescription: 'Master modern JavaScript',
    category: categories[0]._id,
    mentor: mentors[0]._id,
    type: 'video',
    thumbnail: 'https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?w=400',
    duration: 480,
    level: 'advanced',
    price: 79.99,
    isPaid: true,
    isPublished: true,
    isApproved: true,
    tags: ['javascript', 'typescript', 'es6', 'async'],
  },
  {
    title: 'Vue.js 3 Complete Course',
    description: 'Learn Vue.js 3 with Composition API, Pinia state management, Vue Router, and build modern SPAs.',
    shortDescription: 'Progressive JavaScript framework',
    category: categories[0]._id,
    mentor: mentors[5]._id,
    type: 'video',
    thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400',
    duration: 420,
    level: 'intermediate',
    price: 0,
    isPaid: false,
    isPublished: true,
    isApproved: true,
    tags: ['vue', 'vuejs', 'pinia', 'spa'],
  },
  {
    title: 'CSS & Tailwind Mastery',
    description: 'Master CSS Grid, Flexbox, animations, and Tailwind CSS. Build beautiful responsive websites.',
    shortDescription: 'Modern CSS techniques',
    category: categories[0]._id,
    mentor: mentors[5]._id,
    type: 'text',
    thumbnail: 'https://images.unsplash.com/photo-1507721999472-8ed4421c4af2?w=400',
    duration: 300,
    level: 'beginner',
    price: 49.99,
    isPaid: true,
    isPublished: true,
    isApproved: true,
    tags: ['css', 'tailwind', 'flexbox', 'grid'],
  },
  // Data Science Courses
  {
    title: 'Python for Data Science',
    description: 'Learn Python, NumPy, Pandas, Matplotlib, Seaborn, and machine learning fundamentals with scikit-learn.',
    shortDescription: 'Data science with Python',
    category: categories[1]._id,
    mentor: mentors[1]._id,
    type: 'video',
    thumbnail: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=400',
    duration: 540,
    level: 'beginner',
    price: 0,
    isPaid: false,
    isPublished: true,
    isApproved: true,
    tags: ['python', 'data-science', 'pandas', 'numpy', 'matplotlib'],
  },
  {
    title: 'Machine Learning A-Z',
    description: 'Complete ML course covering supervised/unsupervised learning, neural networks, deep learning, and NLP.',
    shortDescription: 'Comprehensive machine learning',
    category: categories[1]._id,
    mentor: mentors[1]._id,
    type: 'video',
    thumbnail: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=400',
    duration: 660,
    level: 'intermediate',
    price: 129.99,
    isPaid: true,
    isPublished: true,
    isApproved: true,
    tags: ['machine-learning', 'ai', 'neural-networks', 'deep-learning'],
  },
  {
    title: 'Deep Learning with TensorFlow',
    description: 'Master TensorFlow, Keras, CNNs, RNNs, GANs, and deploy ML models to production.',
    shortDescription: 'Advanced deep learning',
    category: categories[1]._id,
    mentor: mentors[7]._id,
    type: 'video',
    thumbnail: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400',
    duration: 600,
    level: 'advanced',
    price: 149.99,
    isPaid: true,
    isPublished: true,
    isApproved: true,
    tags: ['tensorflow', 'keras', 'deep-learning', 'cnn', 'rnn'],
  },
  {
    title: 'Data Visualization Mastery',
    description: 'Create stunning visualizations with Matplotlib, Seaborn, Plotly, and Tableau.',
    shortDescription: 'Tell stories with data',
    category: categories[1]._id,
    mentor: mentors[7]._id,
    type: 'video',
    thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400',
    duration: 360,
    level: 'beginner',
    price: 59.99,
    isPaid: true,
    isPublished: true,
    isApproved: true,
    tags: ['visualization', 'matplotlib', 'seaborn', 'plotly'],
  },
  // Mobile Development Courses
  {
    title: 'React Native - Build Mobile Apps',
    description: 'Build cross-platform iOS and Android apps with React Native, Expo, and native modules.',
    shortDescription: 'Cross-platform mobile development',
    category: categories[2]._id,
    mentor: mentors[2]._id,
    type: 'video',
    thumbnail: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=400',
    duration: 510,
    level: 'intermediate',
    price: 89.99,
    isPaid: true,
    isPublished: true,
    isApproved: true,
    tags: ['react-native', 'mobile', 'ios', 'android', 'expo'],
  },
  {
    title: 'iOS Development with Swift & SwiftUI',
    description: 'Master iOS app development with Swift 5, SwiftUI, Core Data, and publish to App Store.',
    shortDescription: 'Native iOS development',
    category: categories[2]._id,
    mentor: mentors[2]._id,
    type: 'video',
    thumbnail: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=400',
    duration: 540,
    level: 'beginner',
    price: 99.99,
    isPaid: true,
    isPublished: true,
    isApproved: true,
    tags: ['swift', 'swiftui', 'ios', 'mobile'],
  },
  {
    title: 'Android Development with Kotlin',
    description: 'Build modern Android apps with Kotlin, Jetpack Compose, Room, and MVVM architecture.',
    shortDescription: 'Native Android development',
    category: categories[2]._id,
    mentor: mentors[2]._id,
    type: 'video',
    thumbnail: 'https://images.unsplash.com/photo-1607252650355-f7fd0460ccdb?w=400',
    duration: 520,
    level: 'intermediate',
    price: 0,
    isPaid: false,
    isPublished: true,
    isApproved: true,
    tags: ['kotlin', 'android', 'jetpack-compose', 'mobile'],
  },
  {
    title: 'Flutter Complete Course',
    description: 'Build beautiful cross-platform apps with Flutter and Dart. From basics to advanced state management.',
    shortDescription: 'Flutter for mobile & web',
    category: categories[2]._id,
    mentor: mentors[2]._id,
    type: 'video',
    thumbnail: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=400',
    duration: 480,
    level: 'beginner',
    price: 79.99,
    isPaid: true,
    isPublished: true,
    isApproved: true,
    tags: ['flutter', 'dart', 'mobile', 'cross-platform'],
  },
  // Cloud Computing Courses
  {
    title: 'AWS Certified Solutions Architect',
    description: 'Prepare for AWS certification. Master EC2, S3, Lambda, RDS, VPC, and cloud architecture patterns.',
    shortDescription: 'AWS certification prep',
    category: categories[3]._id,
    mentor: mentors[3]._id,
    type: 'video',
    thumbnail: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400',
    duration: 720,
    level: 'intermediate',
    price: 119.99,
    isPaid: true,
    isPublished: true,
    isApproved: true,
    tags: ['aws', 'cloud', 'certification', 'architecture'],
  },
  {
    title: 'Microsoft Azure Fundamentals',
    description: 'Learn Azure services, virtual machines, storage, databases, and hybrid cloud solutions.',
    shortDescription: 'Azure cloud platform',
    category: categories[3]._id,
    mentor: mentors[3]._id,
    type: 'video',
    thumbnail: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=400',
    duration: 540,
    level: 'beginner',
    price: 0,
    isPaid: false,
    isPublished: true,
    isApproved: true,
    tags: ['azure', 'cloud', 'microsoft', 'certification'],
  },
  {
    title: 'Google Cloud Platform Complete Guide',
    description: 'Master GCP services including Compute Engine, Cloud Functions, BigQuery, and Kubernetes Engine.',
    shortDescription: 'GCP mastery',
    category: categories[3]._id,
    mentor: mentors[3]._id,
    type: 'video',
    thumbnail: 'https://images.unsplash.com/photo-1573164713714-d95e436ab8d6?w=400',
    duration: 600,
    level: 'intermediate',
    price: 99.99,
    isPaid: true,
    isPublished: true,
    isApproved: true,
    tags: ['gcp', 'google-cloud', 'kubernetes', 'bigquery'],
  },
  {
    title: 'Serverless Architecture with AWS Lambda',
    description: 'Build scalable serverless applications with AWS Lambda, API Gateway, DynamoDB, and Step Functions.',
    shortDescription: 'Serverless computing',
    category: categories[3]._id,
    mentor: mentors[3]._id,
    type: 'video',
    thumbnail: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=400',
    duration: 420,
    level: 'advanced',
    price: 89.99,
    isPaid: true,
    isPublished: true,
    isApproved: true,
    tags: ['serverless', 'lambda', 'aws', 'api-gateway'],
  },
  // Cybersecurity Courses
  {
    title: 'Ethical Hacking & Penetration Testing',
    description: 'Learn ethical hacking, penetration testing, network security, and vulnerability assessment.',
    shortDescription: 'Become an ethical hacker',
    category: categories[4]._id,
    mentor: mentors[4]._id,
    type: 'video',
    thumbnail: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=400',
    duration: 600,
    level: 'advanced',
    price: 149.99,
    isPaid: true,
    isPublished: true,
    isApproved: true,
    tags: ['security', 'hacking', 'penetration-testing', 'ethical-hacking'],
  },
  {
    title: 'Web Application Security',
    description: 'Protect web applications from OWASP Top 10 vulnerabilities, XSS, SQL injection, and CSRF attacks.',
    shortDescription: 'Secure web applications',
    category: categories[4]._id,
    mentor: mentors[4]._id,
    type: 'video',
    thumbnail: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=400',
    duration: 480,
    level: 'intermediate',
    price: 79.99,
    isPaid: true,
    isPublished: true,
    isApproved: true,
    tags: ['security', 'web-security', 'owasp', 'vulnerabilities'],
  },
  {
    title: 'Network Security Fundamentals',
    description: 'Master firewalls, VPNs, IDS/IPS, network protocols, and security architecture.',
    shortDescription: 'Secure your networks',
    category: categories[4]._id,
    mentor: mentors[4]._id,
    type: 'text',
    thumbnail: 'https://images.unsplash.com/photo-1563206767-5b18f218e8de?w=400',
    duration: 420,
    level: 'beginner',
    price: 0,
    isPaid: false,
    isPublished: true,
    isApproved: true,
    tags: ['network-security', 'firewall', 'vpn', 'security'],
  },
  // DevOps Course
  {
    title: 'Complete DevOps Engineer Bootcamp',
    description: 'Master Docker, Kubernetes, Jenkins, CI/CD, Terraform, Ansible, and monitoring with Prometheus.',
    shortDescription: 'End-to-end DevOps',
    category: categories[5]._id,
    mentor: mentors[6]._id,
    type: 'video',
    thumbnail: 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=400',
    duration: 780,
    level: 'intermediate',
    price: 139.99,
    isPaid: true,
    isPublished: true,
    isApproved: true,
    tags: ['devops', 'docker', 'kubernetes', 'jenkins', 'terraform'],
  },
];

const reviewTexts = [
  'Excellent course! Very well structured and easy to follow.',
  'The instructor explains complex concepts in a simple way. Highly recommend!',
  'Great content but could use more practical examples.',
  'This course changed my career! Worth every penny.',
  'Good course overall, but some videos could be shorter.',
  'Amazing depth of knowledge. The projects are very practical.',
  'Best course I\'ve taken on this platform!',
  'Very comprehensive and up-to-date with latest technologies.',
  'The instructor is very knowledgeable and responsive.',
  'Could be better organized, but content is solid.',
  'Fantastic course! Learned so much in a short time.',
  'Perfect for beginners. Step-by-step instructions.',
  'Advanced topics are well covered. Great for experienced developers.',
  'Good value for money. Covers all the important topics.',
  'The hands-on projects really helped solidify my understanding.',
  'Instructor is engaging and makes learning fun!',
  'Some sections were rushed, but overall great content.',
  'This course exceeded my expectations!',
  'Very practical and applicable to real-world scenarios.',
  'Would recommend to anyone looking to learn this technology.',
];

const replyTexts = [
  'Thank you so much for your feedback! Glad you enjoyed the course.',
  'I appreciate your kind words! Happy to help you learn.',
  'Thanks for the suggestion! I\'ll add more examples in the next update.',
  'Wonderful to hear it helped your career! That\'s my goal.',
  'Thank you for the feedback. I\'ll work on making videos more concise.',
  'Great to hear you found the projects useful!',
  'Your support means a lot! Keep learning and growing.',
  'Thanks! I work hard to keep content current.',
  'Thank you! Feel free to reach out if you have questions.',
  'I appreciate the honest feedback. Will improve organization.',
];

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting comprehensive database seed...\n');

    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    // Clear existing data
    console.log('🧹 Clearing existing data...');
    await User.deleteMany({});
    await Category.deleteMany({});
    await Course.deleteMany({});
    await CourseModule.deleteMany({});
    await CourseContent.deleteMany({});
    await Enrollment.deleteMany({});
    console.log('✅ Cleared existing data\n');

    // Create users
    console.log('👥 Creating users...');
    const usersData = createUsers();
    const createdUsers = await User.create(usersData);
    console.log(`✅ Created ${createdUsers.length} users\n`);

    // Get user groups
    const superAdmin = createdUsers.find(u => u.role === 'SUPER_ADMIN');
    const mentors = createdUsers.filter(u => u.role === 'MENTOR');
    const students = createdUsers.filter(u => u.role === 'USER');
    console.log(`   - ${mentors.length} mentors`);
    console.log(`   - ${students.length} students\n`);

    // Create categories
    console.log('📚 Creating categories...');
    const categoryDocs = categories.map(cat => ({
      ...cat,
      createdBy: superAdmin._id,
    }));
    const createdCategories = await Category.create(categoryDocs);
    console.log(`✅ Created ${createdCategories.length} categories\n`);

    // Create courses
    console.log('🎓 Creating 20 courses...');
    const coursesData = createCourses(mentors, createdCategories);
    
    // Generate slugs
    coursesData.forEach(course => {
      course.slug = course.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
    });

    const createdCourses = await Course.create(coursesData);
    console.log(`✅ Created ${createdCourses.length} courses\n`);

    // Create modules and content for each course
    console.log('📖 Creating modules and content for each course...');
    let totalModules = 0;
    let totalContent = 0;

    for (const course of createdCourses) {
      const moduleCount = random(3, 6); // 3-6 modules per course
      
      for (let i = 0; i < moduleCount; i++) {
        const module = await CourseModule.create({
          course: course._id,
          title: `Module ${i + 1}: ${['Introduction', 'Fundamentals', 'Advanced Concepts', 'Practical Applications', 'Best Practices', 'Final Project'][i] || 'Additional Topics'}`,
          description: `Learn the essential concepts and techniques in this module.`,
          order: i + 1,
          isPublished: true,
          createdBy: course.mentor,
        });
        totalModules++;

        // Create content for each module
        const contentCount = random(4, 8); // 4-8 content items per module
        const contentTypes = ['text', 'video', 'link', 'question', 'quiz', 'assignment'];

        for (let j = 0; j < contentCount; j++) {
          const type = contentTypes[random(0, contentTypes.length - 1)];
          const content = {
            course: course._id,
            module: module._id,
            title: `Lesson ${j + 1}: ${type === 'video' ? 'Video Tutorial' : type === 'text' ? 'Reading Material' : type === 'link' ? 'External Resource' : type === 'quiz' ? 'Knowledge Check' : type === 'question' ? 'Practice Question' : 'Hands-on Assignment'}`,
            type,
            order: j + 1,
            description: `Important content for mastering this topic.`,
            isPublished: true,
            isFree: j === 0, // First item in each module is free
            createdBy: course.mentor,
          };

          // Add type-specific fields
          if (type === 'text') {
            content.textContent = 'This is comprehensive educational content covering key concepts and practical examples.';
          } else if (type === 'video') {
            content.videoUrl = 'https://example.com/video.mp4';
            content.videoProvider = 'youtube';
            content.videoDuration = random(300, 1800);
          } else if (type === 'link') {
            content.linkUrl = 'https://example.com/resource';
            content.linkDescription = 'Additional learning resource';
          } else if (type === 'question' || type === 'quiz') {
            content.question = 'What is the correct approach to solve this problem?';
            content.options = [
              { text: 'Option A - Correct approach', isCorrect: true },
              { text: 'Option B - Incorrect approach', isCorrect: false },
              { text: 'Option C - Another incorrect approach', isCorrect: false },
              { text: 'Option D - Wrong answer', isCorrect: false },
            ];
            content.explanation = 'Option A is correct because...';
          } else if (type === 'assignment') {
            content.assignmentDescription = 'Complete this hands-on project to demonstrate your understanding.';
          }

          await CourseContent.create(content);
          totalContent++;
        }
      }
    }
    console.log(`✅ Created ${totalModules} modules`);
    console.log(`✅ Created ${totalContent} content items\n`);

    // Enroll students in courses with reviews
    console.log('📝 Creating enrollments and reviews...');
    let totalEnrollments = 0;
    let totalReviews = 0;
    let totalReplies = 0;

    for (const course of createdCourses) {
      // Enroll 20-30 random students in each course
      const enrollCount = random(20, 30);
      const enrolledStudents = randomItems(students, enrollCount);

      for (const student of enrolledStudents) {
        const progress = random(0, 100);
        const completed = progress === 100;
        const enrollment = {
          user: student._id,
          course: course._id,
          progress,
          completed,
          completedAt: completed ? new Date(Date.now() - random(1, 30) * 24 * 60 * 60 * 1000) : null,
          createdAt: new Date(Date.now() - random(1, 60) * 24 * 60 * 60 * 1000), // Enrolled 1-60 days ago
        };

        // 70% of students leave a review
        if (Math.random() < 0.7) {
          enrollment.rating = random(3, 5); // Ratings between 3-5
          enrollment.review = reviewTexts[random(0, reviewTexts.length - 1)];
          totalReviews++;

          // 60% of reviews get a reply from instructor
          if (Math.random() < 0.6) {
            enrollment.reviewReply = replyTexts[random(0, replyTexts.length - 1)];
            enrollment.reviewReplyBy = course.mentor;
            enrollment.reviewReplyAt = new Date(enrollment.createdAt.getTime() + random(1, 7) * 24 * 60 * 60 * 1000);
            totalReplies++;
          }
        }

        // 10% of enrollments are blocked (for testing)
        if (Math.random() < 0.1) {
          enrollment.blocked = true;
          enrollment.blockedReason = 'Violation of course policies';
          enrollment.blockedBy = course.mentor;
          enrollment.blockedAt = new Date();
        }

        await Enrollment.create(enrollment);
        totalEnrollments++;
      }

      // Update course enrollment count and rating
      const courseEnrollments = await Enrollment.find({ course: course._id });
      const reviewsWithRating = courseEnrollments.filter(e => e.rating);
      
      course.enrollmentCount = courseEnrollments.length;
      
      if (reviewsWithRating.length > 0) {
        const avgRating = reviewsWithRating.reduce((sum, e) => sum + e.rating, 0) / reviewsWithRating.length;
        course.rating = avgRating.toFixed(1);
        course.reviewCount = reviewsWithRating.length;
      }
      
      await course.save();
    }

    console.log(`✅ Created ${totalEnrollments} enrollments`);
    console.log(`✅ Created ${totalReviews} reviews`);
    console.log(`✅ Created ${totalReplies} instructor replies\n`);

    // Update category course counts
    console.log('🔄 Updating category course counts...');
    for (const category of createdCategories) {
      const count = await Course.countDocuments({ category: category._id });
      category.courseCount = count;
      await category.save();
    }
    console.log('✅ Updated category course counts\n');

    console.log('═══════════════════════════════════════════════════════');
    console.log('🎉 Database seeded successfully!');
    console.log('═══════════════════════════════════════════════════════\n');
    
    console.log('📊 Summary:');
    console.log(`   • ${createdUsers.length} users (${mentors.length} mentors, ${students.length} students)`);
    console.log(`   • ${createdCategories.length} categories`);
    console.log(`   • ${createdCourses.length} courses`);
    console.log(`   • ${totalModules} modules`);
    console.log(`   • ${totalContent} content items`);
    console.log(`   • ${totalEnrollments} enrollments`);
    console.log(`   • ${totalReviews} reviews`);
    console.log(`   • ${totalReplies} instructor replies`);
    console.log(`   • ~${Math.floor(totalEnrollments * 0.1)} blocked enrollments\n`);

    console.log('📧 Test Credentials:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Super Admin: superadmin@qgenii.com / admin123');
    console.log('Admin: admin@qgenii.com / admin123');
    console.log('Mentors: sarah.mentor@qgenii.com / mentor123');
    console.log('         michael.mentor@qgenii.com / mentor123');
    console.log('         (and 8 more mentors)');
    console.log('Students: student1@qgenii.com / student123');
    console.log('          student2@qgenii.com / student123');
    console.log('          (through student30@qgenii.com)');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seedDatabase();
