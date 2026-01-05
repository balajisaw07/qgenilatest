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
import BlogPost from '../src/models/BlogPost.js';
import JobPosting from '../src/models/JobPosting.js';
import JobApplication from '../src/models/JobApplication.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/qgenii';

// Sample data
const users = [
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
  {
    name: 'John Mentor',
    email: 'mentor@qgenii.com',
    password: 'mentor123',
    role: 'MENTOR',
    isApproved: false, // Pending approval
  },
  {
    name: 'Jane Mentor',
    email: 'mentor2@qgenii.com',
    password: 'mentor123',
    role: 'MENTOR',
    isApproved: true,
  },
  {
    name: 'Hiring Partner',
    email: 'partner@qgenii.com',
    password: 'partner123',
    role: 'HIRING_PARTNER',
    isApproved: false, // Pending approval
  },
  {
    name: 'Tech Corp Recruiter',
    email: 'recruiter@techcorp.com',
    password: 'partner123',
    role: 'HIRING_PARTNER',
    isApproved: true,
  },
  {
    name: 'StartUp HR Manager',
    email: 'hr@startup.com',
    password: 'partner123',
    role: 'HIRING_PARTNER',
    isApproved: true,
  },
  {
    name: 'Global Solutions Talent',
    email: 'talent@globalsolutions.com',
    password: 'partner123',
    role: 'HIRING_PARTNER',
    isApproved: true,
  },
  {
    name: 'Regular User',
    email: 'user@qgenii.com',
    password: 'user123',
    role: 'USER',
    isApproved: true,
  },
  // Additional users for job applications
  {
    name: 'Alice Johnson',
    email: 'alice.j@email.com',
    password: 'user123',
    role: 'USER',
    isApproved: true,
  },
  {
    name: 'Bob Smith',
    email: 'bob.smith@email.com',
    password: 'user123',
    role: 'USER',
    isApproved: true,
  },
  {
    name: 'Charlie Davis',
    email: 'charlie.d@email.com',
    password: 'user123',
    role: 'USER',
    isApproved: true,
  },
  {
    name: 'Diana Martinez',
    email: 'diana.m@email.com',
    password: 'user123',
    role: 'USER',
    isApproved: true,
  },
  {
    name: 'Ethan Wilson',
    email: 'ethan.w@email.com',
    password: 'user123',
    role: 'USER',
    isApproved: true,
  },
  {
    name: 'Fiona Brown',
    email: 'fiona.b@email.com',
    password: 'user123',
    role: 'USER',
    isApproved: true,
  },
  {
    name: 'George Taylor',
    email: 'george.t@email.com',
    password: 'user123',
    role: 'USER',
    isApproved: true,
  },
  {
    name: 'Hannah Lee',
    email: 'hannah.l@email.com',
    password: 'user123',
    role: 'USER',
    isApproved: true,
  },
  {
    name: 'Ian Chen',
    email: 'ian.c@email.com',
    password: 'user123',
    role: 'USER',
    isApproved: true,
  },
  {
    name: 'Julia Rodriguez',
    email: 'julia.r@email.com',
    password: 'user123',
    role: 'USER',
    isApproved: true,
  },
  // New hiring partner with many postings
  {
    name: 'Innovation Labs Recruiter',
    email: 'jobs@innovationlabs.com',
    password: 'partner123',
    role: 'HIRING_PARTNER',
    isApproved: true,
  },
  // Additional 50 applicant users for the new hiring partner
  ...Array.from({ length: 50 }, (_, i) => ({
    name: `Applicant ${i + 11}`,
    email: `applicant${i + 11}@email.com`,
    password: 'user123',
    role: 'USER',
    isApproved: true,
  })),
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
];

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seed...');

    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Category.deleteMany({});
    await Course.deleteMany({});
    await BlogPost.deleteMany({});
    await JobPosting.deleteMany({});
    await JobApplication.deleteMany({});
    console.log('🧹 Cleared existing data');

    // Create users
    const createdUsers = await User.create(users);
    console.log(`✅ Created ${createdUsers.length} users`);

    // Get super admin and approved mentor
    const superAdmin = createdUsers.find((u) => u.role === 'SUPER_ADMIN');
    const approvedMentor = createdUsers.find(
      (u) => u.role === 'MENTOR' && u.isApproved
    );
    const pendingMentor = createdUsers.find(
      (u) => u.role === 'MENTOR' && !u.isApproved
    );

    // Create categories
    const categoryDocs = categories.map((cat) => ({
      ...cat,
      createdBy: superAdmin._id,
    }));
    const createdCategories = await Category.create(categoryDocs);
    console.log(`✅ Created ${createdCategories.length} categories`);

    // Create sample courses
    const courses = [
      {
        title: 'Complete Web Development Bootcamp',
        slug: 'complete-web-development-bootcamp',
        description:
          'Learn HTML, CSS, JavaScript, React, Node.js, and MongoDB. Build 10+ real-world projects.',
        shortDescription: 'From zero to full-stack developer',
        category: createdCategories[0]._id,
        type: 'video',
        thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400',
        videoUrl: 'https://example.com/video1.mp4',
        duration: 480,
        level: 'beginner',
        price: 49.99,
        isPaid: true,
        isPublished: true,
        isApproved: true,
        mentor: approvedMentor._id,
        tags: ['html', 'css', 'javascript', 'react', 'nodejs'],
      },
      {
        title: 'React Advanced Patterns',
        slug: 'react-advanced-patterns',
        description: 'Master advanced React patterns, hooks, context, and performance optimization.',
        shortDescription: 'Level up your React skills',
        category: createdCategories[0]._id,
        type: 'video',
        thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400',
        duration: 360,
        level: 'advanced',
        price: 79.99,
        isPaid: true,
        isPublished: true,
        isApproved: true,
        mentor: approvedMentor._id,
        tags: ['react', 'hooks', 'context', 'performance'],
      },
      {
        title: 'Python for Data Science',
        slug: 'python-for-data-science',
        description:
          'Learn Python, NumPy, Pandas, Matplotlib, and machine learning fundamentals.',
        shortDescription: 'Data science with Python',
        category: createdCategories[1]._id,
        type: 'text',
        thumbnail: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=400',
        duration: 420,
        level: 'intermediate',
        price: 0,
        isPaid: false,
        isPublished: true,
        isApproved: true,
        mentor: approvedMentor._id,
        tags: ['python', 'data-science', 'pandas', 'numpy'],
      },
      {
        title: 'Machine Learning A-Z',
        slug: 'machine-learning-a-z',
        description:
          'Master ML algorithms, regression, classification, clustering, and neural networks.',
        shortDescription: 'Complete machine learning course',
        category: createdCategories[1]._id,
        type: 'video',
        thumbnail: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=400',
        videoUrl: 'https://example.com/video2.mp4',
        duration: 540,
        level: 'intermediate',
        price: 89.99,
        isPaid: true,
        isPublished: true,
        isApproved: true,
        mentor: approvedMentor._id,
        tags: ['machine-learning', 'ai', 'python', 'tensorflow'],
      },
      {
        title: 'iOS Development with Swift',
        slug: 'ios-development-with-swift',
        description: 'Build iOS apps from scratch using Swift and SwiftUI.',
        shortDescription: 'Create your first iOS app',
        category: createdCategories[2]._id,
        type: 'video',
        thumbnail: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=400',
        duration: 400,
        level: 'beginner',
        price: 69.99,
        isPaid: true,
        isPublished: true,
        isApproved: true,
        mentor: approvedMentor._id,
        tags: ['swift', 'ios', 'mobile', 'swiftui'],
      },
      {
        title: 'AWS Certified Solutions Architect',
        slug: 'aws-certified-solutions-architect',
        description: 'Prepare for AWS certification and learn cloud architecture.',
        shortDescription: 'Master AWS cloud services',
        category: createdCategories[3]._id,
        type: 'video',
        thumbnail: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400',
        duration: 600,
        level: 'intermediate',
        price: 99.99,
        isPaid: true,
        isPublished: true,
        isApproved: true,
        mentor: approvedMentor._id,
        tags: ['aws', 'cloud', 'architecture', 'certification'],
      },
      {
        title: 'Ethical Hacking & Penetration Testing',
        slug: 'ethical-hacking-penetration-testing',
        description: 'Learn cybersecurity, ethical hacking, and penetration testing.',
        shortDescription: 'Become an ethical hacker',
        category: createdCategories[4]._id,
        type: 'video',
        thumbnail: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=400',
        duration: 480,
        level: 'advanced',
        price: 129.99,
        isPaid: true,
        isPublished: true,
        isApproved: true,
        mentor: approvedMentor._id,
        tags: ['security', 'hacking', 'penetration-testing', 'cybersecurity'],
      },
      {
        title: 'Node.js API Development',
        slug: 'nodejs-api-development',
        description: 'Build RESTful APIs with Node.js, Express, and MongoDB.',
        shortDescription: 'Backend development with Node.js',
        category: createdCategories[0]._id,
        type: 'text',
        thumbnail: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=400',
        duration: 320,
        level: 'intermediate',
        price: 0,
        isPaid: false,
        isPublished: true,
        isApproved: true,
        mentor: approvedMentor._id,
        tags: ['nodejs', 'express', 'api', 'mongodb'],
      },
      // Courses by pending mentor (mentor@qgenii.com) - for testing
      {
        title: 'JavaScript ES6+ Masterclass',
        slug: 'javascript-es6-masterclass',
        description: 'Master modern JavaScript including ES6+, async/await, promises, and more.',
        shortDescription: 'Modern JavaScript from scratch',
        category: createdCategories[0]._id,
        type: 'video',
        thumbnail: 'https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?w=400',
        videoUrl: 'https://example.com/video-js.mp4',
        duration: 380,
        level: 'intermediate',
        price: 59.99,
        isPaid: true,
        isPublished: true,
        isApproved: false, // Pending approval
        mentor: pendingMentor._id,
        tags: ['javascript', 'es6', 'async', 'promises'],
      },
      {
        title: 'TypeScript Complete Guide',
        slug: 'typescript-complete-guide',
        description: 'Learn TypeScript from basics to advanced concepts with real-world projects.',
        shortDescription: 'TypeScript for JavaScript developers',
        category: createdCategories[0]._id,
        type: 'video',
        thumbnail: 'https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=400',
        duration: 420,
        level: 'intermediate',
        price: 0,
        isPaid: false,
        isPublished: true,
        isApproved: true,
        mentor: pendingMentor._id,
        tags: ['typescript', 'javascript', 'types', 'static-typing'],
      },
    ];

    const createdCourses = await Course.create(courses);
    console.log(`✅ Created ${createdCourses.length} courses`);

    // Update category course counts
    for (const category of createdCategories) {
      const count = createdCourses.filter(
        (course) => course.category.toString() === category._id.toString()
      ).length;
      category.courseCount = count;
      await category.save();
    }
    console.log('✅ Updated category course counts');

    // Create blog posts
    const blogTitles = [
      { title: 'Getting Started with React Hooks', tags: ['react', 'javascript', 'hooks'], difficulty: 'beginner' },
      { title: 'Understanding JavaScript Closures', tags: ['javascript', 'programming', 'fundamentals'], difficulty: 'intermediate' },
      { title: 'Building RESTful APIs with Node.js and Express', tags: ['nodejs', 'api', 'backend'], difficulty: 'intermediate' },
      { title: 'Introduction to Machine Learning with Python', tags: ['python', 'machine-learning', 'ai'], difficulty: 'beginner' },
      { title: 'Mastering CSS Grid and Flexbox', tags: ['css', 'web-design', 'frontend'], difficulty: 'beginner' },
      { title: 'Advanced TypeScript Patterns', tags: ['typescript', 'javascript', 'patterns'], difficulty: 'advanced' },
      { title: 'Docker for Developers: A Complete Guide', tags: ['docker', 'devops', 'containerization'], difficulty: 'intermediate' },
      { title: 'State Management in React: Redux vs Context API', tags: ['react', 'redux', 'state-management'], difficulty: 'intermediate' },
      { title: 'GraphQL vs REST: Which Should You Use?', tags: ['graphql', 'rest', 'api'], difficulty: 'intermediate' },
      { title: 'Building Responsive Websites with Tailwind CSS', tags: ['tailwind', 'css', 'responsive-design'], difficulty: 'beginner' },
      { title: 'Introduction to Kubernetes for Beginners', tags: ['kubernetes', 'devops', 'cloud'], difficulty: 'beginner' },
      { title: 'Testing React Applications with Jest and Testing Library', tags: ['react', 'testing', 'jest'], difficulty: 'intermediate' },
      { title: 'Understanding Async/Await in JavaScript', tags: ['javascript', 'async', 'promises'], difficulty: 'intermediate' },
      { title: 'Building a Full-Stack Application with MERN Stack', tags: ['mern', 'mongodb', 'react', 'nodejs'], difficulty: 'advanced' },
      { title: 'Python Data Analysis with Pandas', tags: ['python', 'pandas', 'data-science'], difficulty: 'intermediate' },
      { title: 'Securing Your Node.js Applications', tags: ['nodejs', 'security', 'best-practices'], difficulty: 'advanced' },
      { title: 'Introduction to Web Accessibility (A11y)', tags: ['accessibility', 'web-development', 'a11y'], difficulty: 'beginner' },
      { title: 'Microservices Architecture Explained', tags: ['microservices', 'architecture', 'backend'], difficulty: 'advanced' },
      { title: 'Git and GitHub Best Practices', tags: ['git', 'github', 'version-control'], difficulty: 'beginner' },
      { title: 'Building Real-Time Applications with WebSockets', tags: ['websockets', 'real-time', 'nodejs'], difficulty: 'intermediate' },
      { title: 'Modern JavaScript: ES2023 Features', tags: ['javascript', 'es2023', 'modern-js'], difficulty: 'intermediate' },
      { title: 'Database Design Fundamentals', tags: ['database', 'sql', 'design'], difficulty: 'beginner' },
      { title: 'Optimizing React Performance', tags: ['react', 'performance', 'optimization'], difficulty: 'advanced' },
      { title: 'Cloud Computing with AWS: A Beginner\'s Guide', tags: ['aws', 'cloud', 'devops'], difficulty: 'beginner' },
      { title: 'Understanding Design Patterns in Software Engineering', tags: ['design-patterns', 'software-engineering', 'architecture'], difficulty: 'advanced' },
    ];

    const blogContents = [
      `React Hooks revolutionized the way we write React components by allowing us to use state and other React features without writing class components.

In this comprehensive guide, we'll explore the most commonly used hooks including useState, useEffect, useContext, and more. We'll also dive into creating custom hooks to encapsulate reusable logic.

Let's start with useState - the most fundamental hook that allows functional components to have state. Here's a simple example:

const [count, setCount] = useState(0);

This single line replaces what used to require an entire class component with a constructor and setState method. The useState hook returns an array with two elements: the current state value and a function to update it.

Next, we have useEffect, which handles side effects in functional components. It combines the functionality of componentDidMount, componentDidUpdate, and componentWillUnmount into a single API.

By the end of this article, you'll have a solid understanding of how to leverage hooks to write cleaner, more maintainable React code.`,

      `Closures are one of the most powerful and fundamental concepts in JavaScript, yet they often confuse developers who are new to the language.

At its core, a closure is the combination of a function bundled together with references to its surrounding state (the lexical environment). In other words, a closure gives you access to an outer function's scope from an inner function.

Here's a classic example:

function outer() {
  const message = 'Hello';
  function inner() {
    console.log(message);
  }
  return inner;
}

const myFunc = outer();
myFunc(); // Logs: "Hello"

Even though outer() has finished executing, inner() still has access to the 'message' variable. This is closure in action!

Closures are commonly used for data privacy, creating function factories, and in event handlers. Understanding closures is crucial for mastering JavaScript and writing efficient, elegant code.`,

      `Building robust RESTful APIs is a fundamental skill for backend developers. In this guide, we'll walk through creating a production-ready API using Node.js and Express.

REST (Representational State Transfer) is an architectural style that defines a set of constraints for creating web services. A RESTful API uses HTTP methods (GET, POST, PUT, DELETE) to perform CRUD operations.

Let's start by setting up our Express server:

const express = require('express');
const app = express();

app.use(express.json());

app.get('/api/users', (req, res) => {
  // Get all users
});

app.post('/api/users', (req, res) => {
  // Create a new user
});

We'll cover essential topics including:
- Proper routing and HTTP methods
- Request validation and error handling
- Authentication and authorization
- Database integration with MongoDB
- API versioning and documentation
- Security best practices

By following this guide, you'll be able to build scalable, maintainable APIs that follow industry standards.`,

      `Machine Learning has become one of the most sought-after skills in technology. Python, with its rich ecosystem of libraries, is the perfect language to start your ML journey.

In this introductory guide, we'll cover the basics of machine learning using Python. We'll explore fundamental concepts like supervised and unsupervised learning, training and testing datasets, and model evaluation.

Key libraries we'll use:
- NumPy for numerical computations
- Pandas for data manipulation
- Scikit-learn for machine learning algorithms
- Matplotlib for data visualization

We'll build our first machine learning model - a simple linear regression to predict house prices. You'll learn how to:

1. Load and explore your dataset
2. Prepare data for training
3. Choose and train a model
4. Evaluate model performance
5. Make predictions on new data

No advanced math required - just a willingness to learn and experiment! By the end, you'll have built your first working ML model.`,

      `CSS Grid and Flexbox are two powerful layout systems that have revolutionized web design. Understanding when and how to use each is essential for modern frontend development.

Flexbox excels at one-dimensional layouts (either rows or columns), while Grid is perfect for two-dimensional layouts (rows and columns simultaneously).

Let's start with Flexbox:

.container {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

This simple code creates a flexible container that distributes space between child elements and centers them vertically.

CSS Grid provides even more control:

.grid-container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

This creates a responsive three-column grid with consistent spacing.

We'll build several real-world examples including:
- Responsive navigation bars
- Card layouts
- Photo galleries
- Complex page layouts

Master these tools and you'll be able to create any layout with ease!`,

      `TypeScript has become the standard for large-scale JavaScript applications. In this advanced guide, we'll explore sophisticated patterns that will take your TypeScript skills to the next level.

We'll cover advanced topics including:

1. Generic Constraints and Type Inference
2. Conditional Types and Mapped Types
3. Utility Types and Type Manipulation
4. Decorator Patterns and Metadata
5. Advanced Module Patterns

Here's an example of a generic constraint:

interface HasId {
  id: number;
}

function processEntity<T extends HasId>(entity: T): T {
  console.log('Processing entity with ID:', entity.id);
  return entity;
}

This ensures that any entity passed to processEntity must have an id property.

We'll also explore real-world scenarios where these patterns shine, including building type-safe API clients, creating reusable component libraries, and implementing complex business logic with full type safety.

These patterns are used in production by companies like Microsoft, Airbnb, and Google.`,

      `Docker has transformed how we develop, ship, and run applications. This comprehensive guide will take you from Docker basics to advanced containerization strategies.

Containers solve the "it works on my machine" problem by packaging your application with all its dependencies into a standardized unit. Docker makes creating and managing containers simple and efficient.

Let's start with a basic Dockerfile:

FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "start"]

This Dockerfile creates a lightweight container for a Node.js application.

We'll cover:
- Understanding Docker architecture
- Writing efficient Dockerfiles
- Managing images and containers
- Docker Compose for multi-container applications
- Networking and volumes
- Best practices for security and performance
- CI/CD integration

By the end, you'll be able to containerize any application and deploy it anywhere - from your laptop to production Kubernetes clusters.`,

      `State management is one of the most crucial aspects of building React applications. The choice between Redux and Context API can significantly impact your application's architecture and maintainability.

Context API is built into React and provides a way to share data across the component tree without prop drilling. It's perfect for simpler state management needs:

const ThemeContext = React.createContext();

function App() {
  const [theme, setTheme] = useState('light');
  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      <ComponentTree />
    </ThemeContext.Provider>
  );
}

Redux, on the other hand, is a powerful state management library that provides:
- Predictable state updates through reducers
- Powerful debugging with Redux DevTools
- Middleware for handling side effects
- Excellent for complex, large-scale applications

We'll compare both approaches across various criteria:
- Learning curve and complexity
- Performance considerations
- DevTools and debugging
- Community and ecosystem
- Scalability

The right choice depends on your specific use case - and we'll help you make that decision!`,

      `GraphQL and REST are two approaches to building APIs, each with its own strengths. Understanding the differences will help you choose the right tool for your project.

REST has been the standard for years. It uses multiple endpoints, each returning fixed data structures:

GET /api/users
GET /api/users/:id
GET /api/users/:id/posts

GraphQL uses a single endpoint and lets clients specify exactly what data they need:

query {
  user(id: "123") {
    name
    email
    posts {
      title
      content
    }
  }
}

Key differences:

REST Pros:
- Simple and well-understood
- Great HTTP caching
- Easier to get started

GraphQL Pros:
- No over-fetching or under-fetching
- Strong typing and introspection
- Single request for complex data
- Real-time subscriptions

We'll build the same API with both approaches, comparing:
- Performance and efficiency
- Developer experience
- Learning curve
- Ecosystem and tooling

The answer isn't one-size-fits-all - we'll help you understand when each approach shines.`,

      `Tailwind CSS has revolutionized how developers approach styling. Instead of writing custom CSS, you compose designs using utility classes directly in your HTML.

Traditional CSS:

.button {
  background-color: blue;
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 0.25rem;
}

Tailwind approach:

<button class="bg-blue-500 text-white px-4 py-2 rounded">
  Click me
</button>

At first glance, this might seem like inline styles, but Tailwind offers much more:

1. Responsive design with built-in breakpoints
2. Consistency through a design system
3. Dark mode support
4. Smaller CSS bundle sizes
5. No naming fatigue

We'll build a complete responsive website including:
- Mobile-first navigation
- Hero sections
- Card layouts
- Forms and buttons
- Footer sections

You'll learn Tailwind's responsive modifiers (sm:, md:, lg:), state variants (hover:, focus:), and how to customize the configuration for your brand.

By the end, you'll be creating beautiful, responsive websites faster than ever before!`,

      `Kubernetes is the industry standard for container orchestration, but its complexity can be intimidating. This beginner-friendly guide will help you understand Kubernetes concepts and get started with confidence.

Kubernetes automates deployment, scaling, and management of containerized applications. Think of it as an operating system for your cluster.

Core concepts:

1. Pods - The smallest deployable units
2. Services - Expose your applications
3. Deployments - Manage pod replicas
4. ConfigMaps & Secrets - Manage configuration
5. Namespaces - Organize resources

Here's a simple deployment:

apiVersion: apps/v1
kind: Deployment
metadata:
  name: my-app
spec:
  replicas: 3
  selector:
    matchLabels:
      app: my-app
  template:
    spec:
      containers:
      - name: my-app
        image: my-app:1.0

This deploys three replicas of your application with automatic load balancing and self-healing.

We'll cover:
- Setting up a local Kubernetes cluster with Minikube
- Deploying your first application
- Scaling and updating applications
- Monitoring and debugging
- Understanding kubectl commands

Kubernetes might seem complex, but once you grasp the fundamentals, it becomes an incredibly powerful tool!`,

      `Testing is crucial for building reliable React applications. Jest and React Testing Library are the industry standard tools that make testing React components straightforward and effective.

React Testing Library encourages testing from the user's perspective rather than implementation details. This leads to more maintainable tests that actually verify your app works.

Here's a simple test:

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

test('button click updates counter', async () => {
  render(<Counter />);
  const button = screen.getByRole('button', { name: /increment/i });
  await userEvent.click(button);
  expect(screen.getByText('Count: 1')).toBeInTheDocument();
});

Notice how we're testing behavior, not implementation. We don't care about state or methods - we care that clicking the button updates the display.

We'll cover:
- Writing effective unit tests
- Testing user interactions
- Mocking API calls and external dependencies
- Testing async operations
- Snapshot testing
- Code coverage

Testing might seem like extra work, but it saves time by catching bugs early and gives you confidence to refactor. Let's make testing a natural part of your development workflow!`,

      `Asynchronous programming is essential in JavaScript, but it can be confusing. Async/await syntax makes working with promises much more readable and maintainable.

Before async/await, we had callback hell:

getData(function(a) {
  getMoreData(a, function(b) {
    getMoreData(b, function(c) {
      console.log(c);
    });
  });
});

With async/await:

async function fetchData() {
  const a = await getData();
  const b = await getMoreData(a);
  const c = await getMoreData(b);
  console.log(c);
}

Much cleaner and easier to understand!

Key concepts we'll cover:

1. Understanding Promises
2. async/await syntax
3. Error handling with try/catch
4. Parallel execution with Promise.all
5. Sequential vs parallel operations
6. Common pitfalls and best practices

We'll build real-world examples:
- Fetching data from APIs
- Handling multiple async operations
- Error handling and retry logic
- Building async middleware
- Testing async code

Master async/await and you'll write cleaner, more maintainable asynchronous code!`,

      `The MERN stack (MongoDB, Express, React, Node.js) is one of the most popular technology stacks for building modern web applications. This guide will walk you through building a complete full-stack application from scratch.

We'll build a task management application with authentication, CRUD operations, and real-time updates. You'll learn how each piece of the stack works together:

Backend (Node.js + Express + MongoDB):
- RESTful API design
- MongoDB schemas with Mongoose
- JWT authentication
- Input validation and error handling
- File uploads and image processing

Frontend (React):
- Component architecture
- React Router for navigation
- State management with Context API
- Form handling and validation
- API integration with Axios
- Responsive design

We'll also cover:
- Environment configuration
- Security best practices
- Deployment to production
- Testing strategies

The project structure:
├── client (React app)
├── server (Node.js API)
└── shared (common types/utilities)

By the end, you'll have a fully functional application and the skills to build any MERN stack project. This is the perfect portfolio piece that demonstrates full-stack development expertise!`,

      `Python's Pandas library is the Swiss Army knife of data analysis. Whether you're cleaning messy datasets, performing complex aggregations, or preparing data for machine learning, Pandas is your go-to tool.

Let's start with the basics:

import pandas as pd

# Load data
df = pd.read_csv('data.csv')

# Explore the data
print(df.head())
print(df.describe())
print(df.info())

Pandas provides two main data structures:
- Series (1-dimensional)
- DataFrame (2-dimensional)

Common operations we'll cover:

1. Data Loading and Saving
   - CSV, Excel, JSON, SQL
2. Data Cleaning
   - Handling missing values
   - Removing duplicates
   - Type conversions
3. Data Selection and Filtering
   - Boolean indexing
   - loc and iloc
4. Data Transformation
   - apply, map, applymap
   - Groupby operations
   - Pivot tables
5. Data Visualization
   - Integration with Matplotlib

We'll work with real-world datasets including:
- Sales data analysis
- Time series analysis
- Merging multiple datasets
- Creating reports and summaries

Pandas might seem overwhelming at first, but once you learn the patterns, you'll analyze data faster than you ever thought possible!`,

      `Security should never be an afterthought. In this comprehensive guide, we'll explore essential security practices for Node.js applications that will protect your users and your business.

Common vulnerabilities we'll address:

1. Injection Attacks (SQL, NoSQL, Command)
2. Cross-Site Scripting (XSS)
3. Cross-Site Request Forgery (CSRF)
4. Authentication and Session Management
5. Sensitive Data Exposure
6. Security Misconfiguration

Practical security measures:

// Input validation with Joi
const schema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required()
});

// Rate limiting
const rateLimit = require('express-rate-limit');
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});

// Helmet for security headers
app.use(helmet());

// Environment variables
require('dotenv').config();

We'll implement:
- JWT authentication with refresh tokens
- Password hashing with bcrypt
- API rate limiting
- CORS configuration
- SQL injection prevention
- XSS protection
- Secure file uploads
- Logging and monitoring

Security is a journey, not a destination. These practices will significantly improve your application's security posture!`,

      `Web accessibility (a11y) ensures that websites are usable by everyone, including people with disabilities. It's not just the right thing to do - it's often legally required and improves the experience for all users.

The Web Content Accessibility Guidelines (WCAG) define four principles:

1. Perceivable - Information must be presentable to users
2. Operable - Interface must be navigable
3. Understandable - Information and UI must be comprehensible
4. Robust - Content must work with assistive technologies

Practical implementation:

// Semantic HTML
<button>Click me</button>  ✓
<div onclick="...">Click me</div>  ✗

// Alt text for images
<img src="logo.png" alt="Company Logo">

// ARIA labels when necessary
<button aria-label="Close dialog">×</button>

// Keyboard navigation
<a href="#" tabindex="0">Link</a>

// Color contrast
/* Ensure text meets WCAG contrast ratios */

We'll cover:
- Screen reader testing
- Keyboard navigation
- Focus management
- ARIA attributes
- Forms and labels
- Color contrast
- Responsive design considerations

Tools we'll use:
- WAVE browser extension
- axe DevTools
- Lighthouse audits
- Screen readers (NVDA, JAWS)

Making your site accessible expands your audience and improves SEO. Let's build the web for everyone!`,

      `Microservices architecture has become the standard for building large-scale, maintainable applications. But it comes with complexity - let's demystify it!

Monolithic vs Microservices:

Monolithic:
- Single codebase
- Easier to develop initially
- Harder to scale
- Technology lock-in

Microservices:
- Multiple independent services
- Each service has its own database
- Scales independently
- Technology diversity

Key principles:

1. Single Responsibility
   Each service does one thing well

2. Decentralized Data Management
   Each service owns its data

3. Infrastructure Automation
   Automated deployment and scaling

4. Design for Failure
   Services must handle failures gracefully

Example architecture:

┌─────────────┐
│   Gateway   │
└──────┬──────┘
       │
   ┌───┴────┬────────┬─────────┐
   │        │        │         │
┌──▼──┐ ┌──▼──┐ ┌──▼───┐ ┌───▼───┐
│User │ │Order│ │Product│ │Payment│
│Svc  │ │ Svc │ │  Svc  │ │  Svc  │
└─────┘ └─────┘ └──────┘ └───────┘

Communication patterns:
- Synchronous (REST, gRPC)
- Asynchronous (Message queues, Event-driven)

Challenges we'll address:
- Service discovery
- Load balancing
- Distributed transactions
- Monitoring and logging
- Testing strategies

Microservices aren't always the answer, but when your application reaches scale, they provide the flexibility and resilience needed!`,

      `Git and GitHub are essential tools for modern software development. Mastering them will make you a more effective developer and better team collaborator.

Basic Git workflow:

git init
git add .
git commit -m "Initial commit"
git push origin main

But there's so much more!

Best Practices:

1. Commit Messages
   - Use present tense: "Add feature" not "Added feature"
   - First line: short summary (50 chars)
   - Body: detailed explanation if needed

2. Branching Strategy
   - main: production-ready code
   - develop: integration branch
   - feature/*: new features
   - hotfix/*: urgent fixes

3. Pull Requests
   - Keep PRs small and focused
   - Write descriptive titles
   - Request reviews from teammates
   - Address feedback promptly

Advanced Git:

# Interactive rebase
git rebase -i HEAD~3

# Cherry-pick commits
git cherry-pick abc123

# Stash changes
git stash save "work in progress"

# Search commit history
git log --grep="bug fix"

GitHub features:
- Issues and project boards
- Actions for CI/CD
- Code reviews and discussions
- Security scanning
- Package registry

We'll also cover:
- Resolving merge conflicts
- Undoing mistakes
- Working with remote repositories
- Git hooks for automation
- .gitignore best practices

Good Git practices make development smoother and collaboration easier!`,

      `Real-time features like chat, notifications, and live updates have become essential in modern web applications. WebSockets make building these features straightforward and efficient.

WebSockets vs HTTP:

HTTP: Request-response model
Client ──request──> Server
Client <──response── Server

WebSocket: Persistent connection
Client <══════> Server

Setting up a WebSocket server with Node.js:

const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: 8080 });

wss.on('connection', (ws) => {
  console.log('Client connected');
  
  ws.on('message', (message) => {
    // Broadcast to all clients
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  });
  
  ws.on('close', () => {
    console.log('Client disconnected');
  });
});

Client-side:

const socket = new WebSocket('ws://localhost:8080');

socket.onopen = () => {
  console.log('Connected');
  socket.send('Hello Server!');
};

socket.onmessage = (event) => {
  console.log('Received:', event.data);
};

Real-world applications:
- Chat applications
- Live dashboards
- Collaborative editing
- Gaming
- Stock tickers
- Notifications

We'll build a complete chat application with:
- User authentication
- Private messaging
- Rooms and channels
- Typing indicators
- Online status
- Message history

Advanced topics:
- Scaling WebSockets
- Reconnection strategies
- Message queuing
- Security considerations

WebSockets open up a new world of interactive, real-time features!`,

      `JavaScript continues to evolve with new features that make the language more powerful and expressive. ES2023 introduced several exciting additions that will change how you write JavaScript.

New Features in ES2023:

1. Array.prototype.toSorted()
   Non-mutating sort

const arr = [3, 1, 2];
const sorted = arr.toSorted(); // [1, 2, 3]
console.log(arr); // [3, 1, 2] - original unchanged

2. Array.prototype.findLast()
   Find from the end

const numbers = [1, 2, 3, 4, 5];
const lastEven = numbers.findLast(n => n % 2 === 0); // 4

3. Hashbang Grammar
   Execute JavaScript files directly

#!/usr/bin/env node
console.log('Hello!');

4. Symbols as WeakMap keys

const weak = new WeakMap();
const sym = Symbol('key');
weak.set(sym, 'value');

Other Modern Features:

Optional Chaining:
const name = user?.profile?.name;

Nullish Coalescing:
const value = input ?? 'default';

Private Class Fields:
class User {
  #password;
  constructor(pwd) {
    this.#password = pwd;
  }
}

Top-Level Await:
const data = await fetch('/api/data');

We'll explore:
- When to use each feature
- Browser compatibility
- Performance implications
- Migration strategies
- Real-world examples

Stay current with JavaScript and write more expressive, maintainable code!`,

      `Database design is the foundation of any data-driven application. Poor design leads to performance issues, data inconsistency, and maintenance nightmares. Let's get it right from the start!

Key Principles:

1. Normalization
   Organize data to reduce redundancy

   Instead of:
   Order: {id, customer_name, customer_email, product_name, price}

   Use:
   Customer: {id, name, email}
   Product: {id, name, price}
   Order: {id, customer_id, product_id}

2. Relationships
   - One-to-One (User ↔ Profile)
   - One-to-Many (Customer ↔ Orders)
   - Many-to-Many (Students ↔ Courses)

3. Primary Keys
   Unique identifier for each record

4. Foreign Keys
   Establish relationships between tables

5. Indexes
   Speed up queries

CREATE INDEX idx_email ON users(email);

Design Process:

1. Requirements Analysis
   What data do we need?

2. Conceptual Design
   Entity-Relationship Diagrams

3. Logical Design
   Table structures and relationships

4. Physical Design
   Indexes, partitioning, storage

Best Practices:
- Choose appropriate data types
- Use meaningful names
- Document your schema
- Plan for scalability
- Consider query patterns

Anti-patterns to avoid:
- Storing arrays in columns
- Using strings for dates
- Overly generic tables
- Missing constraints

We'll design databases for:
- E-commerce platform
- Social media application
- Content management system

Good database design is an investment that pays dividends throughout your application's lifetime!`,

      `React performance optimization is crucial for building fast, responsive applications. Users expect instant interactions - let's make sure we deliver!

Common Performance Issues:

1. Unnecessary Re-renders
2. Large Bundle Sizes
3. Slow Component Mounting
4. Memory Leaks
5. Inefficient State Updates

Optimization Techniques:

1. React.memo
   Prevent unnecessary re-renders

const MemoizedComponent = React.memo(({ data }) => {
  return <div>{data}</div>;
});

2. useMemo
   Memoize expensive calculations

const expensiveValue = useMemo(() => {
  return computeExpensiveValue(a, b);
}, [a, b]);

3. useCallback
   Memoize functions

const handleClick = useCallback(() => {
  doSomething(a, b);
}, [a, b]);

4. Code Splitting
   Load code on demand

const LazyComponent = React.lazy(() => 
  import('./HeavyComponent')
);

5. Virtual Lists
   Render only visible items

import { FixedSizeList } from 'react-window';

6. Debouncing and Throttling
   Limit expensive operations

Advanced Techniques:
- Profiler API
- React DevTools Profiler
- Bundle analysis
- Tree shaking
- Server-side rendering
- Static site generation

Measuring Performance:
- Lighthouse audits
- Web Vitals (LCP, FID, CLS)
- Custom performance marks

We'll optimize a real application:
- Before: 3s load time, janky scrolling
- After: <1s load time, smooth 60fps

Performance optimization is an ongoing process. Start measuring, identify bottlenecks, and optimize iteratively!`,

      `Amazon Web Services (AWS) is the largest cloud platform, powering millions of applications worldwide. This beginner's guide will help you understand cloud computing and start using AWS effectively.

What is Cloud Computing?

Instead of buying and maintaining physical servers, you rent computing resources on-demand. Benefits:
- Pay only for what you use
- Scale instantly
- Global infrastructure
- High availability

Core AWS Services:

1. EC2 (Elastic Compute Cloud)
   Virtual servers in the cloud

2. S3 (Simple Storage Service)
   Object storage for any amount of data

3. RDS (Relational Database Service)
   Managed databases (MySQL, PostgreSQL, etc.)

4. Lambda
   Serverless computing - run code without servers

5. VPC (Virtual Private Cloud)
   Isolated network for your resources

Getting Started:

Step 1: Create AWS Account
Step 2: Set up billing alerts
Step 3: Launch first EC2 instance
Step 4: Deploy a simple application
Step 5: Configure security groups

Example: Deploying a Web App

1. Launch EC2 instance
2. Install Node.js
3. Deploy your application
4. Configure load balancer
5. Set up auto-scaling
6. Add CloudFront CDN

Security Best Practices:
- Use IAM roles, not root account
- Enable MFA
- Follow least privilege principle
- Encrypt data at rest and in transit
- Regular security audits

Cost Optimization:
- Use Reserved Instances
- Implement auto-scaling
- Delete unused resources
- Use cost allocation tags
- Set up budgets and alerts

We'll build a complete web application architecture using:
- EC2 for compute
- RDS for database
- S3 for file storage
- CloudFront for content delivery
- Route 53 for DNS

Cloud computing is the future of infrastructure. Start your journey with AWS today!`,

      `Design patterns are proven solutions to common software engineering problems. Understanding these patterns will make you a better developer and help you communicate more effectively with your team.

Creational Patterns:

1. Singleton
   Ensure only one instance exists

class Database {
  static instance;
  
  constructor() {
    if (Database.instance) {
      return Database.instance;
    }
    Database.instance = this;
  }
}

2. Factory
   Create objects without specifying exact class

function createButton(type) {
  if (type === 'primary') return new PrimaryButton();
  if (type === 'secondary') return new SecondaryButton();
}

3. Builder
   Construct complex objects step by step

class QueryBuilder {
  select(fields) { /* */ return this; }
  from(table) { /* */ return this; }
  where(condition) { /* */ return this; }
  build() { /* return query */ }
}

Structural Patterns:

4. Adapter
   Make incompatible interfaces work together

5. Decorator
   Add behavior to objects dynamically

6. Facade
   Simplify complex subsystems

Behavioral Patterns:

7. Observer
   Subscribe to events

8. Strategy
   Swap algorithms at runtime

9. Command
   Encapsulate requests as objects

Real-world Applications:

- Singleton: Configuration managers
- Factory: UI component libraries
- Observer: Event systems (Redux, EventEmitter)
- Strategy: Payment processing
- Decorator: Middleware in Express
- Adapter: API integrations

Anti-patterns to avoid:
- God Object
- Spaghetti Code
- Golden Hammer
- Premature Optimization

We'll refactor a messy codebase using design patterns:
- Before: Tightly coupled, hard to test
- After: Modular, testable, maintainable

Design patterns aren't just academic concepts - they're practical tools that will level up your code quality!`,
    ];

    const blogPosts = [];
    const authors = [superAdmin, approvedMentor, pendingMentor, createdUsers.find(u => u.role === 'USER')];

    for (let i = 0; i < blogTitles.length; i++) {
      const author = authors[i % authors.length];
      const titleData = blogTitles[i];
      const content = blogContents[i];
      const isPublished = Math.random() > 0.15; // 85% published
      
      blogPosts.push({
        title: titleData.title,
        content: content,
        excerpt: content.substring(0, 250) + '...',
        author: author._id,
        tags: titleData.tags,
        status: isPublished ? 'PUBLISHED' : 'DRAFT',
        likeCount: Math.floor(Math.random() * 50),
        commentCount: Math.floor(Math.random() * 20),
        viewCount: Math.floor(Math.random() * 500),
        coverImage: `https://images.unsplash.com/photo-${1500000000000 + i * 10000000}?w=800&h=400&fit=crop`,
      });
    }

    const createdBlogs = await BlogPost.create(blogPosts);
    console.log(`✅ Created ${createdBlogs.length} blog posts`);

    // ============================================
    // JOB PORTAL SEED DATA
    // ============================================
    
    // Get hiring partners
    const hiringPartners = createdUsers.filter(u => u.role === 'HIRING_PARTNER' && u.isApproved);
    const applicantUsers = createdUsers.filter(u => u.role === 'USER');
    
    console.log(`\n🏢 Creating job postings...`);

    // Job postings data (25 postings)
    const jobPostingsData = [
      // JOBS (15)
      {
        title: 'Senior Full Stack Developer',
        type: 'JOB',
        company: 'TechCorp Solutions',
        companyLogo: 'https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=200',
        description: 'Join our dynamic team as a Senior Full Stack Developer. Work on cutting-edge technologies and build scalable web applications.',
        requirements: ['5+ years experience', 'React & Node.js expertise', 'Database design', 'RESTful API development'],
        responsibilities: ['Lead technical projects', 'Mentor junior developers', 'Code reviews', 'Architecture decisions'],
        qualifications: ["Bachelor's degree in Computer Science", 'Strong problem-solving skills', 'Excellent communication'],
        skills: ['React', 'Node.js', 'MongoDB', 'TypeScript', 'AWS', 'Docker'],
        location: 'San Francisco, CA',
        locationType: 'HYBRID',
        experienceLevel: 'SENIOR',
        experienceRequired: { min: 5, max: 10 },
        employmentType: 'FULL_TIME',
        salary: { min: 120000, max: 180000, currency: 'USD', period: 'YEARLY' },
        applicationDeadline: new Date('2025-12-31'),
        startDate: new Date('2026-01-15'),
        numberOfPositions: 2,
        category: 'Web Development',
        benefits: ['Health Insurance', '401k', 'Remote Work', 'Learning Budget', 'Stock Options'],
        contactEmail: 'recruiter@techcorp.com',
        contactPhone: '+1-555-0101',
        postedBy: hiringPartners[0]._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['full-stack', 'senior', 'react', 'nodejs'],
      },
      {
        title: 'Frontend React Developer',
        type: 'JOB',
        company: 'StartUp Innovations',
        companyLogo: 'https://images.unsplash.com/photo-1572044162444-ad60f128bdea?w=200',
        description: 'Looking for a passionate Frontend Developer to build amazing user experiences with React.',
        requirements: ['3+ years React experience', 'CSS/SASS proficiency', 'Responsive design'],
        responsibilities: ['Build reusable components', 'Optimize performance', 'Collaborate with designers'],
        qualifications: ['Strong JavaScript knowledge', 'Portfolio of projects', 'Team player'],
        skills: ['React', 'JavaScript', 'CSS', 'Redux', 'Tailwind CSS', 'Git'],
        location: 'New York, NY',
        locationType: 'REMOTE',
        experienceLevel: 'INTERMEDIATE',
        experienceRequired: { min: 3, max: 5 },
        employmentType: 'FULL_TIME',
        salary: { min: 90000, max: 130000, currency: 'USD', period: 'YEARLY' },
        applicationDeadline: new Date('2025-12-25'),
        startDate: new Date('2026-01-10'),
        numberOfPositions: 1,
        category: 'Web Development',
        benefits: ['Health Insurance', 'Flexible Hours', 'Remote Work', 'Unlimited PTO'],
        contactEmail: 'hr@startup.com',
        contactPhone: '+1-555-0102',
        postedBy: hiringPartners[1]._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['frontend', 'react', 'remote'],
      },
      {
        title: 'Backend Node.js Engineer',
        type: 'JOB',
        company: 'Global Solutions Inc',
        companyLogo: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=200',
        description: 'Build robust backend systems and APIs for our global platform serving millions of users.',
        requirements: ['4+ years Node.js', 'Microservices architecture', 'Database optimization'],
        responsibilities: ['Design scalable APIs', 'Database management', 'Performance optimization', 'Security implementation'],
        qualifications: ['Computer Science degree preferred', 'Cloud experience (AWS/Azure)', 'Problem solver'],
        skills: ['Node.js', 'Express', 'PostgreSQL', 'MongoDB', 'Redis', 'Docker', 'Kubernetes'],
        location: 'Austin, TX',
        locationType: 'HYBRID',
        experienceLevel: 'INTERMEDIATE',
        experienceRequired: { min: 4, max: 7 },
        employmentType: 'FULL_TIME',
        salary: { min: 100000, max: 150000, currency: 'USD', period: 'YEARLY' },
        applicationDeadline: new Date('2026-01-15'),
        startDate: new Date('2026-02-01'),
        numberOfPositions: 3,
        category: 'Web Development',
        benefits: ['Health Insurance', '401k Match', 'Gym Membership', 'Career Development'],
        contactEmail: 'talent@globalsolutions.com',
        postedBy: hiringPartners[2]._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['backend', 'nodejs', 'microservices'],
      },
      {
        title: 'DevOps Engineer',
        type: 'JOB',
        company: 'TechCorp Solutions',
        companyLogo: 'https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=200',
        description: 'Manage our cloud infrastructure and implement CI/CD pipelines.',
        requirements: ['3+ years DevOps experience', 'AWS/Azure expertise', 'Docker & Kubernetes'],
        responsibilities: ['Maintain cloud infrastructure', 'Automate deployments', 'Monitor systems', 'Incident response'],
        qualifications: ['Linux administration', 'Scripting skills', 'Security mindset'],
        skills: ['AWS', 'Docker', 'Kubernetes', 'Jenkins', 'Terraform', 'Python', 'Bash'],
        location: 'Seattle, WA',
        locationType: 'HYBRID',
        experienceLevel: 'INTERMEDIATE',
        experienceRequired: { min: 3, max: 6 },
        employmentType: 'FULL_TIME',
        salary: { min: 110000, max: 160000, currency: 'USD', period: 'YEARLY' },
        applicationDeadline: new Date('2025-12-20'),
        numberOfPositions: 2,
        category: 'Cloud Computing',
        benefits: ['Health Insurance', 'Remote Work', 'Training Budget', 'Conferences'],
        contactEmail: 'recruiter@techcorp.com',
        postedBy: hiringPartners[0]._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['devops', 'cloud', 'aws', 'kubernetes'],
      },
      {
        title: 'Mobile App Developer (React Native)',
        type: 'JOB',
        company: 'StartUp Innovations',
        companyLogo: 'https://images.unsplash.com/photo-1572044162444-ad60f128bdea?w=200',
        description: 'Build cross-platform mobile applications using React Native for iOS and Android.',
        requirements: ['2+ years React Native', 'Native module development', 'App Store deployment'],
        responsibilities: ['Develop mobile features', 'Optimize performance', 'Debug issues', 'Collaborate with team'],
        qualifications: ['JavaScript/TypeScript expert', 'UI/UX understanding', 'Agile experience'],
        skills: ['React Native', 'JavaScript', 'TypeScript', 'iOS', 'Android', 'Redux', 'Firebase'],
        location: 'Los Angeles, CA',
        locationType: 'REMOTE',
        experienceLevel: 'INTERMEDIATE',
        experienceRequired: { min: 2, max: 5 },
        employmentType: 'FULL_TIME',
        salary: { min: 95000, max: 140000, currency: 'USD', period: 'YEARLY' },
        applicationDeadline: new Date('2026-01-10'),
        numberOfPositions: 1,
        category: 'Mobile Development',
        benefits: ['Health Insurance', 'Remote Work', 'Equipment Budget', 'Flexible Hours'],
        contactEmail: 'hr@startup.com',
        postedBy: hiringPartners[1]._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['mobile', 'react-native', 'cross-platform'],
      },
      {
        title: 'Data Scientist',
        type: 'JOB',
        company: 'Global Solutions Inc',
        companyLogo: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=200',
        description: 'Analyze data and build machine learning models to drive business insights.',
        requirements: ['3+ years data science', 'Python & ML libraries', 'Statistical analysis'],
        responsibilities: ['Build ML models', 'Data analysis', 'Create visualizations', 'Present findings'],
        qualifications: ['Masters in relevant field', 'Strong math/stats', 'Business acumen'],
        skills: ['Python', 'TensorFlow', 'Pandas', 'NumPy', 'SQL', 'Tableau', 'Jupyter'],
        location: 'Boston, MA',
        locationType: 'HYBRID',
        experienceLevel: 'INTERMEDIATE',
        experienceRequired: { min: 3, max: 6 },
        employmentType: 'FULL_TIME',
        salary: { min: 105000, max: 155000, currency: 'USD', period: 'YEARLY' },
        applicationDeadline: new Date('2026-01-20'),
        numberOfPositions: 2,
        category: 'Data Science',
        benefits: ['Health Insurance', 'Research Time', 'Conference Budget', '401k'],
        contactEmail: 'talent@globalsolutions.com',
        postedBy: hiringPartners[2]._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['data-science', 'machine-learning', 'python'],
      },
      {
        title: 'UI/UX Designer',
        type: 'JOB',
        company: 'TechCorp Solutions',
        companyLogo: 'https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=200',
        description: 'Create beautiful and intuitive user interfaces for our web and mobile products.',
        requirements: ['3+ years UI/UX design', 'Figma/Sketch proficiency', 'User research experience'],
        responsibilities: ['Design interfaces', 'Create prototypes', 'User testing', 'Design systems'],
        qualifications: ['Portfolio required', 'Design degree preferred', 'Attention to detail'],
        skills: ['Figma', 'Sketch', 'Adobe XD', 'Prototyping', 'User Research', 'Design Systems'],
        location: 'San Francisco, CA',
        locationType: 'HYBRID',
        experienceLevel: 'INTERMEDIATE',
        experienceRequired: { min: 3, max: 6 },
        employmentType: 'FULL_TIME',
        salary: { min: 95000, max: 135000, currency: 'USD', period: 'YEARLY' },
        applicationDeadline: new Date('2025-12-28'),
        numberOfPositions: 1,
        category: 'Web Development',
        benefits: ['Health Insurance', 'Creative Tools Budget', 'Remote Work', 'Design Conferences'],
        contactEmail: 'recruiter@techcorp.com',
        postedBy: hiringPartners[0]._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['ui-ux', 'design', 'figma'],
      },
      {
        title: 'Cybersecurity Analyst',
        type: 'JOB',
        company: 'Global Solutions Inc',
        companyLogo: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=200',
        description: 'Protect our systems and data from security threats and vulnerabilities.',
        requirements: ['4+ years security experience', 'Security certifications', 'Threat analysis'],
        responsibilities: ['Monitor security systems', 'Incident response', 'Vulnerability assessments', 'Security training'],
        qualifications: ['CISSP or similar certification', 'Penetration testing', 'Risk assessment'],
        skills: ['Network Security', 'Penetration Testing', 'SIEM', 'Python', 'Cryptography', 'Compliance'],
        location: 'Washington, DC',
        locationType: 'ONSITE',
        experienceLevel: 'SENIOR',
        experienceRequired: { min: 4, max: 8 },
        employmentType: 'FULL_TIME',
        salary: { min: 115000, max: 170000, currency: 'USD', period: 'YEARLY' },
        applicationDeadline: new Date('2026-01-25'),
        numberOfPositions: 2,
        category: 'Cybersecurity',
        benefits: ['Health Insurance', 'Security Clearance', 'Certification Budget', 'Bonus'],
        contactEmail: 'talent@globalsolutions.com',
        postedBy: hiringPartners[2]._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['security', 'cybersecurity', 'penetration-testing'],
      },
      {
        title: 'Product Manager',
        type: 'JOB',
        company: 'StartUp Innovations',
        companyLogo: 'https://images.unsplash.com/photo-1572044162444-ad60f128bdea?w=200',
        description: 'Lead product development from ideation to launch, working with cross-functional teams.',
        requirements: ['5+ years product management', 'Technical background', 'Agile methodologies'],
        responsibilities: ['Define product roadmap', 'Stakeholder management', 'Feature prioritization', 'Market research'],
        qualifications: ['MBA or technical degree', 'Strong leadership', 'Data-driven mindset'],
        skills: ['Product Strategy', 'Agile', 'Jira', 'Analytics', 'User Stories', 'Roadmapping'],
        location: 'New York, NY',
        locationType: 'HYBRID',
        experienceLevel: 'SENIOR',
        experienceRequired: { min: 5, max: 10 },
        employmentType: 'FULL_TIME',
        salary: { min: 130000, max: 190000, currency: 'USD', period: 'YEARLY' },
        applicationDeadline: new Date('2026-01-05'),
        numberOfPositions: 1,
        category: 'Web Development',
        benefits: ['Health Insurance', 'Equity', 'Unlimited PTO', 'Team Events'],
        contactEmail: 'hr@startup.com',
        postedBy: hiringPartners[1]._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['product-management', 'leadership', 'agile'],
      },
      {
        title: 'QA Automation Engineer',
        type: 'JOB',
        company: 'TechCorp Solutions',
        companyLogo: 'https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=200',
        description: 'Build and maintain automated testing frameworks to ensure product quality.',
        requirements: ['3+ years QA automation', 'Selenium/Cypress', 'CI/CD integration'],
        responsibilities: ['Create test automation', 'Maintain test suites', 'Performance testing', 'Bug tracking'],
        qualifications: ['Programming skills', 'Attention to detail', 'Problem solving'],
        skills: ['Selenium', 'Cypress', 'Jest', 'JavaScript', 'Python', 'Jenkins', 'Git'],
        location: 'Denver, CO',
        locationType: 'REMOTE',
        experienceLevel: 'INTERMEDIATE',
        experienceRequired: { min: 3, max: 6 },
        employmentType: 'FULL_TIME',
        salary: { min: 85000, max: 125000, currency: 'USD', period: 'YEARLY' },
        applicationDeadline: new Date('2025-12-30'),
        numberOfPositions: 2,
        category: 'Web Development',
        benefits: ['Health Insurance', 'Remote Work', 'Learning Budget', 'Flexible Hours'],
        contactEmail: 'recruiter@techcorp.com',
        postedBy: hiringPartners[0]._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['qa', 'automation', 'testing'],
      },
      {
        title: 'Cloud Solutions Architect',
        type: 'JOB',
        company: 'Global Solutions Inc',
        companyLogo: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=200',
        description: 'Design and implement cloud architecture solutions for enterprise clients.',
        requirements: ['6+ years cloud experience', 'AWS/Azure certifications', 'Architecture patterns'],
        responsibilities: ['Design cloud solutions', 'Client consulting', 'Technical documentation', 'Team leadership'],
        qualifications: ['Cloud certifications required', 'Enterprise experience', 'Strong communication'],
        skills: ['AWS', 'Azure', 'Terraform', 'Kubernetes', 'Microservices', 'Networking', 'Security'],
        location: 'Chicago, IL',
        locationType: 'HYBRID',
        experienceLevel: 'LEAD',
        experienceRequired: { min: 6, max: 12 },
        employmentType: 'FULL_TIME',
        salary: { min: 145000, max: 210000, currency: 'USD', period: 'YEARLY' },
        applicationDeadline: new Date('2026-02-01'),
        numberOfPositions: 1,
        category: 'Cloud Computing',
        benefits: ['Health Insurance', 'Certification Budget', 'Bonus', 'Stock Options', '401k'],
        contactEmail: 'talent@globalsolutions.com',
        postedBy: hiringPartners[2]._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['cloud', 'architecture', 'aws', 'azure'],
      },
      {
        title: 'Junior Web Developer',
        type: 'JOB',
        company: 'StartUp Innovations',
        companyLogo: 'https://images.unsplash.com/photo-1572044162444-ad60f128bdea?w=200',
        description: 'Start your career in web development with our supportive team environment.',
        requirements: ['0-2 years experience', 'HTML/CSS/JavaScript', 'Passion for learning'],
        responsibilities: ['Build web pages', 'Fix bugs', 'Learn from seniors', 'Code reviews'],
        qualifications: ['Computer Science degree or bootcamp', 'Portfolio projects', 'Team player'],
        skills: ['HTML', 'CSS', 'JavaScript', 'React basics', 'Git', 'Responsive Design'],
        location: 'Remote',
        locationType: 'REMOTE',
        experienceLevel: 'ENTRY',
        experienceRequired: { min: 0, max: 2 },
        employmentType: 'FULL_TIME',
        salary: { min: 60000, max: 80000, currency: 'USD', period: 'YEARLY' },
        applicationDeadline: new Date('2026-01-15'),
        numberOfPositions: 3,
        category: 'Web Development',
        benefits: ['Health Insurance', 'Remote Work', 'Mentorship', 'Learning Resources'],
        contactEmail: 'hr@startup.com',
        postedBy: hiringPartners[1]._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['junior', 'entry-level', 'web-development'],
      },
      {
        title: 'Machine Learning Engineer',
        type: 'JOB',
        company: 'TechCorp Solutions',
        companyLogo: 'https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=200',
        description: 'Build and deploy machine learning models at scale.',
        requirements: ['4+ years ML experience', 'Deep learning', 'Model deployment'],
        responsibilities: ['Develop ML models', 'Feature engineering', 'Model optimization', 'Production deployment'],
        qualifications: ['Masters/PhD preferred', 'Publications a plus', 'Strong math background'],
        skills: ['Python', 'TensorFlow', 'PyTorch', 'Scikit-learn', 'MLOps', 'Docker', 'Kubernetes'],
        location: 'San Francisco, CA',
        locationType: 'HYBRID',
        experienceLevel: 'SENIOR',
        experienceRequired: { min: 4, max: 8 },
        employmentType: 'FULL_TIME',
        salary: { min: 135000, max: 195000, currency: 'USD', period: 'YEARLY' },
        applicationDeadline: new Date('2026-01-30'),
        numberOfPositions: 2,
        category: 'Data Science',
        benefits: ['Health Insurance', 'GPU Resources', 'Research Time', 'Conference Budget', 'Stock Options'],
        contactEmail: 'recruiter@techcorp.com',
        postedBy: hiringPartners[0]._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['machine-learning', 'ai', 'deep-learning'],
      },
      {
        title: 'Database Administrator',
        type: 'JOB',
        company: 'Global Solutions Inc',
        companyLogo: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=200',
        description: 'Manage and optimize our database infrastructure serving millions of users.',
        requirements: ['5+ years DBA experience', 'PostgreSQL/MySQL', 'Performance tuning'],
        responsibilities: ['Database maintenance', 'Performance optimization', 'Backup/recovery', 'Security management'],
        qualifications: ['DBA certification', 'SQL expertise', 'Scripting skills'],
        skills: ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'SQL', 'Python', 'Bash', 'Performance Tuning'],
        location: 'Austin, TX',
        locationType: 'HYBRID',
        experienceLevel: 'SENIOR',
        experienceRequired: { min: 5, max: 10 },
        employmentType: 'FULL_TIME',
        salary: { min: 110000, max: 165000, currency: 'USD', period: 'YEARLY' },
        applicationDeadline: new Date('2026-01-12'),
        numberOfPositions: 1,
        category: 'Cloud Computing',
        benefits: ['Health Insurance', '401k', 'On-call Bonus', 'Training Budget'],
        contactEmail: 'talent@globalsolutions.com',
        postedBy: hiringPartners[2]._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['database', 'dba', 'sql'],
      },
      {
        title: 'Blockchain Developer',
        type: 'JOB',
        company: 'StartUp Innovations',
        companyLogo: 'https://images.unsplash.com/photo-1572044162444-ad60f128bdea?w=200',
        description: 'Build decentralized applications and smart contracts on blockchain platforms.',
        requirements: ['3+ years blockchain', 'Solidity/Web3', 'Smart contract development'],
        responsibilities: ['Develop smart contracts', 'Build DApps', 'Security audits', 'Integration work'],
        qualifications: ['Cryptography knowledge', 'Security mindset', 'Problem solver'],
        skills: ['Solidity', 'Web3.js', 'Ethereum', 'JavaScript', 'Node.js', 'Truffle', 'Hardhat'],
        location: 'Miami, FL',
        locationType: 'REMOTE',
        experienceLevel: 'INTERMEDIATE',
        experienceRequired: { min: 3, max: 6 },
        employmentType: 'FULL_TIME',
        salary: { min: 115000, max: 175000, currency: 'USD', period: 'YEARLY' },
        applicationDeadline: new Date('2026-01-18'),
        numberOfPositions: 2,
        category: 'Web Development',
        benefits: ['Health Insurance', 'Crypto Bonus', 'Remote Work', 'Conference Budget'],
        contactEmail: 'hr@startup.com',
        postedBy: hiringPartners[1]._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['blockchain', 'web3', 'solidity', 'crypto'],
      },

      // INTERNSHIPS (8)
      {
        title: 'Software Engineering Intern',
        type: 'INTERNSHIP',
        company: 'TechCorp Solutions',
        companyLogo: 'https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=200',
        description: 'Summer internship program for aspiring software engineers. Work on real projects with mentorship.',
        requirements: ['Currently enrolled in CS program', 'Basic programming skills', 'Passion for technology'],
        responsibilities: ['Write code', 'Participate in meetings', 'Learn from mentors', 'Complete projects'],
        qualifications: ['Sophomore or Junior preferred', 'GPA 3.0+', 'Available for 12 weeks'],
        skills: ['JavaScript', 'Python', 'Git', 'Problem Solving'],
        location: 'San Francisco, CA',
        locationType: 'HYBRID',
        experienceLevel: 'NOT_APPLICABLE',
        experienceRequired: { min: 0, max: 0 },
        employmentType: 'INTERNSHIP',
        salary: { min: 25, max: 35, currency: 'USD', period: 'HOURLY' },
        duration: { value: 12, unit: 'MONTHS' },
        applicationDeadline: new Date('2025-12-15'),
        startDate: new Date('2026-06-01'),
        numberOfPositions: 5,
        category: 'Web Development',
        benefits: ['Housing Stipend', 'Free Meals', 'Mentorship', 'Full-time Conversion Opportunity'],
        contactEmail: 'recruiter@techcorp.com',
        postedBy: hiringPartners[0]._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['internship', 'summer', 'software-engineering'],
      },
      {
        title: 'Frontend Development Intern',
        type: 'INTERNSHIP',
        company: 'StartUp Innovations',
        companyLogo: 'https://images.unsplash.com/photo-1572044162444-ad60f128bdea?w=200',
        description: 'Learn React and modern frontend development while building real features.',
        requirements: ['Basic HTML/CSS/JavaScript', 'React fundamentals', 'Portfolio or projects'],
        responsibilities: ['Build UI components', 'Fix bugs', 'Write tests', 'Documentation'],
        qualifications: ['CS student or bootcamp grad', 'Available 20+ hours/week', 'Self-motivated'],
        skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Git'],
        location: 'Remote',
        locationType: 'REMOTE',
        experienceLevel: 'NOT_APPLICABLE',
        experienceRequired: { min: 0, max: 0 },
        employmentType: 'INTERNSHIP',
        salary: { min: 20, max: 28, currency: 'USD', period: 'HOURLY' },
        duration: { value: 6, unit: 'MONTHS' },
        applicationDeadline: new Date('2026-01-01'),
        startDate: new Date('2026-02-01'),
        numberOfPositions: 3,
        category: 'Web Development',
        benefits: ['Remote Work', 'Flexible Hours', 'Mentorship', 'Learning Resources'],
        contactEmail: 'hr@startup.com',
        postedBy: hiringPartners[1]._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['internship', 'frontend', 'react', 'remote'],
      },
      {
        title: 'Data Science Intern',
        type: 'INTERNSHIP',
        company: 'Global Solutions Inc',
        companyLogo: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=200',
        description: 'Work with our data science team on real-world machine learning projects.',
        requirements: ['Python programming', 'Statistics knowledge', 'ML basics'],
        responsibilities: ['Data analysis', 'Build ML models', 'Create visualizations', 'Present findings'],
        qualifications: ['Pursuing degree in relevant field', 'Jupyter notebooks experience', 'Curious learner'],
        skills: ['Python', 'Pandas', 'NumPy', 'Scikit-learn', 'Matplotlib', 'SQL'],
        location: 'Boston, MA',
        locationType: 'HYBRID',
        experienceLevel: 'NOT_APPLICABLE',
        experienceRequired: { min: 0, max: 0 },
        employmentType: 'INTERNSHIP',
        salary: { min: 28, max: 38, currency: 'USD', period: 'HOURLY' },
        duration: { value: 10, unit: 'MONTHS' },
        applicationDeadline: new Date('2025-12-20'),
        startDate: new Date('2026-05-15'),
        numberOfPositions: 4,
        category: 'Data Science',
        benefits: ['Housing Assistance', 'Research Opportunities', 'Mentorship', 'Publication Support'],
        contactEmail: 'talent@globalsolutions.com',
        postedBy: hiringPartners[2]._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['internship', 'data-science', 'machine-learning'],
      },
      {
        title: 'Mobile Development Intern',
        type: 'INTERNSHIP',
        company: 'TechCorp Solutions',
        companyLogo: 'https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=200',
        description: 'Build mobile apps with React Native or native iOS/Android development.',
        requirements: ['Basic mobile development', 'JavaScript or Swift/Kotlin', 'Published app preferred'],
        responsibilities: ['Develop features', 'Test on devices', 'Bug fixes', 'Code reviews'],
        qualifications: ['CS or related major', 'Personal projects', 'Team player'],
        skills: ['React Native', 'JavaScript', 'iOS/Android', 'Git', 'API Integration'],
        location: 'Seattle, WA',
        locationType: 'HYBRID',
        experienceLevel: 'NOT_APPLICABLE',
        experienceRequired: { min: 0, max: 0 },
        employmentType: 'INTERNSHIP',
        salary: { min: 26, max: 36, currency: 'USD', period: 'HOURLY' },
        duration: { value: 12, unit: 'MONTHS' },
        applicationDeadline: new Date('2025-12-25'),
        startDate: new Date('2026-06-01'),
        numberOfPositions: 3,
        category: 'Mobile Development',
        benefits: ['Device Allowance', 'Free Meals', 'Mentorship', 'Full-time Potential'],
        contactEmail: 'recruiter@techcorp.com',
        postedBy: hiringPartners[0]._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['internship', 'mobile', 'react-native'],
      },
      {
        title: 'UI/UX Design Intern',
        type: 'INTERNSHIP',
        company: 'StartUp Innovations',
        companyLogo: 'https://images.unsplash.com/photo-1572044162444-ad60f128bdea?w=200',
        description: 'Join our design team to create beautiful user experiences.',
        requirements: ['Figma proficiency', 'Portfolio required', 'Design fundamentals'],
        responsibilities: ['Create mockups', 'User research', 'Prototypes', 'Design system work'],
        qualifications: ['Design student', 'Strong portfolio', 'Attention to detail'],
        skills: ['Figma', 'Sketch', 'Adobe XD', 'Prototyping', 'User Research'],
        location: 'New York, NY',
        locationType: 'HYBRID',
        experienceLevel: 'NOT_APPLICABLE',
        experienceRequired: { min: 0, max: 0 },
        employmentType: 'INTERNSHIP',
        salary: { min: 22, max: 30, currency: 'USD', period: 'HOURLY' },
        duration: { value: 6, unit: 'MONTHS' },
        applicationDeadline: new Date('2026-01-05'),
        startDate: new Date('2026-02-15'),
        numberOfPositions: 2,
        category: 'Web Development',
        benefits: ['Design Tools License', 'Portfolio Building', 'Mentorship', 'Networking Events'],
        contactEmail: 'hr@startup.com',
        postedBy: hiringPartners[1]._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['internship', 'ui-ux', 'design'],
      },
      {
        title: 'DevOps Intern',
        type: 'INTERNSHIP',
        company: 'Global Solutions Inc',
        companyLogo: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=200',
        description: 'Learn cloud infrastructure and DevOps practices hands-on.',
        requirements: ['Linux basics', 'Scripting knowledge', 'Cloud interest'],
        responsibilities: ['Assist with deployments', 'Monitor systems', 'Automate tasks', 'Documentation'],
        qualifications: ['CS or IT student', 'Problem solver', 'Quick learner'],
        skills: ['Linux', 'Bash', 'Python', 'Git', 'Docker basics'],
        location: 'Austin, TX',
        locationType: 'HYBRID',
        experienceLevel: 'NOT_APPLICABLE',
        experienceRequired: { min: 0, max: 0 },
        employmentType: 'INTERNSHIP',
        salary: { min: 24, max: 32, currency: 'USD', period: 'HOURLY' },
        duration: { value: 8, unit: 'MONTHS' },
        applicationDeadline: new Date('2025-12-30'),
        startDate: new Date('2026-01-15'),
        numberOfPositions: 2,
        category: 'Cloud Computing',
        benefits: ['Cloud Certification', 'Hands-on Experience', 'Mentorship', 'Tools Access'],
        contactEmail: 'talent@globalsolutions.com',
        postedBy: hiringPartners[2]._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['internship', 'devops', 'cloud'],
      },
      {
        title: 'QA Testing Intern',
        type: 'INTERNSHIP',
        company: 'TechCorp Solutions',
        companyLogo: 'https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=200',
        description: 'Learn software quality assurance and testing methodologies.',
        requirements: ['Attention to detail', 'Basic programming', 'Analytical thinking'],
        responsibilities: ['Manual testing', 'Write test cases', 'Bug reporting', 'Learn automation'],
        qualifications: ['Any tech-related major', 'Methodical approach', 'Good communication'],
        skills: ['Testing Basics', 'Bug Tracking', 'SQL', 'Any Programming Language'],
        location: 'Denver, CO',
        locationType: 'REMOTE',
        experienceLevel: 'NOT_APPLICABLE',
        experienceRequired: { min: 0, max: 0 },
        employmentType: 'INTERNSHIP',
        salary: { min: 20, max: 26, currency: 'USD', period: 'HOURLY' },
        duration: { value: 6, unit: 'MONTHS' },
        applicationDeadline: new Date('2026-01-10'),
        startDate: new Date('2026-03-01'),
        numberOfPositions: 4,
        category: 'Web Development',
        benefits: ['Remote Work', 'Certification Support', 'Mentorship', 'Flexible Hours'],
        contactEmail: 'recruiter@techcorp.com',
        postedBy: hiringPartners[0]._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['internship', 'qa', 'testing'],
      },
      {
        title: 'Cybersecurity Intern',
        type: 'INTERNSHIP',
        company: 'Global Solutions Inc',
        companyLogo: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=200',
        description: 'Gain hands-on experience in cybersecurity and ethical hacking.',
        requirements: ['Security interest', 'Networking basics', 'Python/scripting'],
        responsibilities: ['Security monitoring', 'Vulnerability scans', 'Report analysis', 'Learn tools'],
        qualifications: ['Security or CS student', 'Certifications helpful', 'Ethical mindset'],
        skills: ['Networking', 'Python', 'Linux', 'Security Tools Basics'],
        location: 'Washington, DC',
        locationType: 'ONSITE',
        experienceLevel: 'NOT_APPLICABLE',
        experienceRequired: { min: 0, max: 0 },
        employmentType: 'INTERNSHIP',
        salary: { min: 26, max: 34, currency: 'USD', period: 'HOURLY' },
        duration: { value: 10, unit: 'MONTHS' },
        applicationDeadline: new Date('2025-12-22'),
        startDate: new Date('2026-05-01'),
        numberOfPositions: 3,
        category: 'Cybersecurity',
        benefits: ['Security Clearance Path', 'Certification Training', 'Mentorship', 'Full-time Opportunity'],
        contactEmail: 'talent@globalsolutions.com',
        postedBy: hiringPartners[2]._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['internship', 'cybersecurity', 'security'],
      },

      // SCHOLARSHIPS (2)
      {
        title: 'Tech Diversity Scholarship',
        type: 'SCHOLARSHIP',
        company: 'TechCorp Solutions',
        companyLogo: 'https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=200',
        description: 'Full scholarship program for underrepresented students in technology. Includes mentorship, internship, and career support.',
        requirements: ['Enrolled in CS/IT program', 'Underrepresented background', 'Strong academic record'],
        responsibilities: ['Maintain GPA', 'Attend workshops', 'Participate in mentorship', 'Summer internship'],
        qualifications: ['GPA 3.5+', 'Essay required', 'Financial need'],
        skills: ['Programming', 'Problem Solving', 'Leadership Potential'],
        location: 'United States',
        locationType: 'REMOTE',
        experienceLevel: 'NOT_APPLICABLE',
        experienceRequired: { min: 0, max: 0 },
        employmentType: 'NOT_APPLICABLE',
        salary: { min: 10000, max: 10000, currency: 'USD', period: 'YEARLY' },
        duration: { value: 12, unit: 'MONTHS' },
        applicationDeadline: new Date('2026-02-15'),
        startDate: new Date('2026-09-01'),
        numberOfPositions: 10,
        category: 'Web Development',
        benefits: ['$10,000 Award', 'Internship Guarantee', 'Mentorship', 'Laptop', 'Conference Tickets'],
        contactEmail: 'scholarships@techcorp.com',
        postedBy: hiringPartners[0]._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['scholarship', 'diversity', 'education'],
      },
      {
        title: 'Women in Tech Scholarship',
        type: 'SCHOLARSHIP',
        company: 'Global Solutions Inc',
        companyLogo: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=200',
        description: 'Scholarship for women pursuing careers in technology fields. Includes financial aid and professional development.',
        requirements: ['Female student', 'Tech-related major', 'Sophomore or above'],
        responsibilities: ['Maintain enrollment', 'Attend events', 'Mentoring participation', 'Project completion'],
        qualifications: ['Strong academic performance', 'Leadership activities', 'Community involvement'],
        skills: ['Any Tech Skills', 'Leadership', 'Communication'],
        location: 'United States',
        locationType: 'REMOTE',
        experienceLevel: 'NOT_APPLICABLE',
        experienceRequired: { min: 0, max: 0 },
        employmentType: 'NOT_APPLICABLE',
        salary: { min: 7500, max: 7500, currency: 'USD', period: 'YEARLY' },
        duration: { value: 12, unit: 'MONTHS' },
        applicationDeadline: new Date('2026-01-31'),
        startDate: new Date('2026-08-15'),
        numberOfPositions: 15,
        category: 'Data Science',
        benefits: ['$7,500 Award', 'Mentorship Program', 'Networking Events', 'Career Support', 'Interview Prep'],
        contactEmail: 'scholarships@globalsolutions.com',
        postedBy: hiringPartners[2]._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['scholarship', 'women-in-tech', 'diversity'],
      },
      
      // NEW HIRING PARTNER JOBS (10 opportunities from Innovation Labs)
      {
        title: 'Principal Software Architect',
        type: 'JOB',
        company: 'Innovation Labs',
        companyLogo: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=200',
        description: 'Lead technical architecture and innovation initiatives for our cutting-edge products.',
        requirements: ['10+ years experience', 'Architecture expertise', 'Leadership skills', 'Cloud native'],
        responsibilities: ['Define technical strategy', 'Mentor teams', 'Architecture decisions', 'Innovation leadership'],
        qualifications: ['Masters/PhD preferred', 'Proven track record', 'Excellent communication'],
        skills: ['System Design', 'Cloud Architecture', 'Microservices', 'Leadership', 'AWS', 'Kubernetes'],
        location: 'Silicon Valley, CA',
        locationType: 'HYBRID',
        experienceLevel: 'LEAD',
        experienceRequired: { min: 10, max: 20 },
        employmentType: 'FULL_TIME',
        salary: { min: 180000, max: 250000, currency: 'USD', period: 'YEARLY' },
        applicationDeadline: new Date('2026-02-28'),
        startDate: new Date('2026-03-15'),
        numberOfPositions: 1,
        category: 'Web Development',
        benefits: ['Equity', 'Health Insurance', '401k', 'Unlimited PTO', 'Remote Work'],
        contactEmail: 'jobs@innovationlabs.com',
        postedBy: createdUsers.find(u => u.email === 'jobs@innovationlabs.com')._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['architect', 'leadership', 'senior'],
      },
      {
        title: 'Full Stack Engineer (Python/React)',
        type: 'JOB',
        company: 'Innovation Labs',
        companyLogo: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=200',
        description: 'Build scalable web applications using Python Django and React.',
        requirements: ['4+ years full stack', 'Python/Django', 'React expertise', 'PostgreSQL'],
        responsibilities: ['Develop features', 'API design', 'Code reviews', 'Performance optimization'],
        qualifications: ['CS degree or equivalent', 'Strong problem solving', 'Team collaboration'],
        skills: ['Python', 'Django', 'React', 'PostgreSQL', 'Docker', 'AWS', 'Redis'],
        location: 'Remote',
        locationType: 'REMOTE',
        experienceLevel: 'INTERMEDIATE',
        experienceRequired: { min: 4, max: 7 },
        employmentType: 'FULL_TIME',
        salary: { min: 110000, max: 160000, currency: 'USD', period: 'YEARLY' },
        applicationDeadline: new Date('2026-01-31'),
        startDate: new Date('2026-02-15'),
        numberOfPositions: 3,
        category: 'Web Development',
        benefits: ['Remote Work', 'Health Insurance', 'Learning Budget', 'Stock Options'],
        contactEmail: 'jobs@innovationlabs.com',
        postedBy: createdUsers.find(u => u.email === 'jobs@innovationlabs.com')._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['python', 'django', 'react', 'remote'],
      },
      {
        title: 'Senior Data Engineer',
        type: 'JOB',
        company: 'Innovation Labs',
        companyLogo: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=200',
        description: 'Build and maintain data pipelines processing billions of events daily.',
        requirements: ['5+ years data engineering', 'Spark/Airflow', 'Data warehousing', 'Big data'],
        responsibilities: ['Pipeline development', 'Data modeling', 'Performance tuning', 'Team mentoring'],
        qualifications: ['Strong SQL skills', 'Distributed systems', 'Problem solver'],
        skills: ['Python', 'Apache Spark', 'Airflow', 'SQL', 'Snowflake', 'AWS', 'Kafka'],
        location: 'New York, NY',
        locationType: 'HYBRID',
        experienceLevel: 'SENIOR',
        experienceRequired: { min: 5, max: 10 },
        employmentType: 'FULL_TIME',
        salary: { min: 130000, max: 190000, currency: 'USD', period: 'YEARLY' },
        applicationDeadline: new Date('2026-02-10'),
        startDate: new Date('2026-03-01'),
        numberOfPositions: 2,
        category: 'Data Science',
        benefits: ['Equity', 'Health Insurance', 'Commuter Benefits', 'Gym Membership'],
        contactEmail: 'jobs@innovationlabs.com',
        postedBy: createdUsers.find(u => u.email === 'jobs@innovationlabs.com')._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['data-engineering', 'spark', 'python'],
      },
      {
        title: 'iOS Engineer (Swift/SwiftUI)',
        type: 'JOB',
        company: 'Innovation Labs',
        companyLogo: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=200',
        description: 'Develop native iOS applications with cutting-edge SwiftUI.',
        requirements: ['3+ years iOS', 'Swift/SwiftUI', 'App Store published apps', 'MVVM architecture'],
        responsibilities: ['Build iOS features', 'App architecture', 'Performance optimization', 'Collaborate with design'],
        qualifications: ['Portfolio required', 'Strong iOS fundamentals', 'Attention to detail'],
        skills: ['Swift', 'SwiftUI', 'Combine', 'CoreData', 'Networking', 'Git'],
        location: 'San Francisco, CA',
        locationType: 'HYBRID',
        experienceLevel: 'INTERMEDIATE',
        experienceRequired: { min: 3, max: 6 },
        employmentType: 'FULL_TIME',
        salary: { min: 115000, max: 165000, currency: 'USD', period: 'YEARLY' },
        applicationDeadline: new Date('2026-02-05'),
        startDate: new Date('2026-02-20'),
        numberOfPositions: 2,
        category: 'Mobile Development',
        benefits: ['MacBook Pro', 'Health Insurance', 'Stock Options', 'Team Events'],
        contactEmail: 'jobs@innovationlabs.com',
        postedBy: createdUsers.find(u => u.email === 'jobs@innovationlabs.com')._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['ios', 'swift', 'swiftui', 'mobile'],
      },
      {
        title: 'AI/ML Research Engineer',
        type: 'JOB',
        company: 'Innovation Labs',
        companyLogo: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=200',
        description: 'Research and implement state-of-the-art AI/ML models for production.',
        requirements: ['4+ years ML', 'Deep learning', 'Research background', 'Publications preferred'],
        responsibilities: ['Model development', 'Research implementation', 'Experiment design', 'Paper writing'],
        qualifications: ['PhD or Masters preferred', 'Strong math background', 'Published research'],
        skills: ['Python', 'PyTorch', 'TensorFlow', 'NLP', 'Computer Vision', 'MLOps'],
        location: 'Boston, MA',
        locationType: 'HYBRID',
        experienceLevel: 'SENIOR',
        experienceRequired: { min: 4, max: 8 },
        employmentType: 'FULL_TIME',
        salary: { min: 140000, max: 200000, currency: 'USD', period: 'YEARLY' },
        applicationDeadline: new Date('2026-02-20'),
        startDate: new Date('2026-03-10'),
        numberOfPositions: 2,
        category: 'Data Science',
        benefits: ['GPU Resources', 'Conference Budget', 'Research Time', 'Publication Support', 'Stock Options'],
        contactEmail: 'jobs@innovationlabs.com',
        postedBy: createdUsers.find(u => u.email === 'jobs@innovationlabs.com')._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['ai', 'machine-learning', 'research', 'deep-learning'],
      },
      {
        title: 'Platform Engineer (Kubernetes)',
        type: 'JOB',
        company: 'Innovation Labs',
        companyLogo: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=200',
        description: 'Build and manage our Kubernetes-based platform infrastructure.',
        requirements: ['4+ years platform engineering', 'Kubernetes expert', 'Terraform', 'CI/CD'],
        responsibilities: ['Platform development', 'Infrastructure automation', 'Developer tooling', 'Incident response'],
        qualifications: ['CKA certification preferred', 'Programming skills', 'Security mindset'],
        skills: ['Kubernetes', 'Terraform', 'AWS', 'Python', 'Go', 'GitOps', 'Prometheus'],
        location: 'Seattle, WA',
        locationType: 'HYBRID',
        experienceLevel: 'SENIOR',
        experienceRequired: { min: 4, max: 8 },
        employmentType: 'FULL_TIME',
        salary: { min: 125000, max: 180000, currency: 'USD', period: 'YEARLY' },
        applicationDeadline: new Date('2026-02-12'),
        startDate: new Date('2026-03-01'),
        numberOfPositions: 2,
        category: 'Cloud Computing',
        benefits: ['Certification Budget', 'Health Insurance', 'Stock Options', 'On-call Bonus'],
        contactEmail: 'jobs@innovationlabs.com',
        postedBy: createdUsers.find(u => u.email === 'jobs@innovationlabs.com')._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['kubernetes', 'platform', 'devops', 'terraform'],
      },
      {
        title: 'Product Designer (UX/UI)',
        type: 'JOB',
        company: 'Innovation Labs',
        companyLogo: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=200',
        description: 'Design beautiful and intuitive experiences for our products.',
        requirements: ['4+ years product design', 'Figma expert', 'User research', 'Design systems'],
        responsibilities: ['Product design', 'User research', 'Prototyping', 'Design system maintenance'],
        qualifications: ['Portfolio required', 'Strong visual design', 'Collaborative mindset'],
        skills: ['Figma', 'Sketch', 'User Research', 'Prototyping', 'Design Systems', 'Accessibility'],
        location: 'Los Angeles, CA',
        locationType: 'HYBRID',
        experienceLevel: 'INTERMEDIATE',
        experienceRequired: { min: 4, max: 7 },
        employmentType: 'FULL_TIME',
        salary: { min: 105000, max: 150000, currency: 'USD', period: 'YEARLY' },
        applicationDeadline: new Date('2026-02-08'),
        startDate: new Date('2026-02-25'),
        numberOfPositions: 1,
        category: 'Web Development',
        benefits: ['Creative Tools', 'Health Insurance', 'Design Conferences', 'Flexible Hours'],
        contactEmail: 'jobs@innovationlabs.com',
        postedBy: createdUsers.find(u => u.email === 'jobs@innovationlabs.com')._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['design', 'ux-ui', 'figma', 'product-design'],
      },
      {
        title: 'Security Engineer',
        type: 'JOB',
        company: 'Innovation Labs',
        companyLogo: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=200',
        description: 'Protect our systems and data through proactive security measures.',
        requirements: ['5+ years security', 'Cloud security', 'Penetration testing', 'Incident response'],
        responsibilities: ['Security architecture', 'Vulnerability management', 'Security tooling', 'Team training'],
        qualifications: ['CISSP or similar', 'Programming skills', 'Threat modeling'],
        skills: ['AWS Security', 'Python', 'Burp Suite', 'SIEM', 'Compliance', 'Kubernetes Security'],
        location: 'Washington, DC',
        locationType: 'HYBRID',
        experienceLevel: 'SENIOR',
        experienceRequired: { min: 5, max: 10 },
        employmentType: 'FULL_TIME',
        salary: { min: 130000, max: 185000, currency: 'USD', period: 'YEARLY' },
        applicationDeadline: new Date('2026-02-15'),
        startDate: new Date('2026-03-05'),
        numberOfPositions: 1,
        category: 'Cybersecurity',
        benefits: ['Security Clearance', 'Certification Budget', 'Conference Tickets', 'Bonus'],
        contactEmail: 'jobs@innovationlabs.com',
        postedBy: createdUsers.find(u => u.email === 'jobs@innovationlabs.com')._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['security', 'cybersecurity', 'cloud-security'],
      },
      {
        title: 'Technical Product Manager',
        type: 'JOB',
        company: 'Innovation Labs',
        companyLogo: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=200',
        description: 'Drive product strategy and execution for our technical products.',
        requirements: ['5+ years product management', 'Technical background', 'Developer tools experience', 'Data-driven'],
        responsibilities: ['Product roadmap', 'Feature prioritization', 'Stakeholder management', 'Go-to-market strategy'],
        qualifications: ['Engineering background', 'MBA preferred', 'Strong leadership'],
        skills: ['Product Strategy', 'Agile', 'SQL', 'Analytics', 'API Products', 'Technical Writing'],
        location: 'San Francisco, CA',
        locationType: 'HYBRID',
        experienceLevel: 'SENIOR',
        experienceRequired: { min: 5, max: 10 },
        employmentType: 'FULL_TIME',
        salary: { min: 140000, max: 200000, currency: 'USD', period: 'YEARLY' },
        applicationDeadline: new Date('2026-02-18'),
        startDate: new Date('2026-03-08'),
        numberOfPositions: 1,
        category: 'Web Development',
        benefits: ['Equity', 'Health Insurance', 'Unlimited PTO', 'Conference Budget'],
        contactEmail: 'jobs@innovationlabs.com',
        postedBy: createdUsers.find(u => u.email === 'jobs@innovationlabs.com')._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['product-management', 'technical', 'leadership'],
      },
      {
        title: 'Frontend Engineer (Vue.js)',
        type: 'JOB',
        company: 'Innovation Labs',
        companyLogo: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=200',
        description: 'Build modern web interfaces using Vue.js 3 and Composition API.',
        requirements: ['3+ years frontend', 'Vue.js 3', 'TypeScript', 'Component libraries'],
        responsibilities: ['Develop UI features', 'Component design', 'Performance optimization', 'Testing'],
        qualifications: ['Strong JavaScript', 'CSS expertise', 'Responsive design'],
        skills: ['Vue.js', 'TypeScript', 'Vite', 'Pinia', 'Tailwind CSS', 'Jest'],
        location: 'Austin, TX',
        locationType: 'REMOTE',
        experienceLevel: 'INTERMEDIATE',
        experienceRequired: { min: 3, max: 6 },
        employmentType: 'FULL_TIME',
        salary: { min: 100000, max: 145000, currency: 'USD', period: 'YEARLY' },
        applicationDeadline: new Date('2026-01-28'),
        startDate: new Date('2026-02-12'),
        numberOfPositions: 2,
        category: 'Web Development',
        benefits: ['Remote Work', 'Health Insurance', 'Home Office Budget', 'Learning Stipend'],
        contactEmail: 'jobs@innovationlabs.com',
        postedBy: createdUsers.find(u => u.email === 'jobs@innovationlabs.com')._id,
        status: 'ACTIVE',
        isPublished: true,
        tags: ['vue', 'frontend', 'typescript', 'remote'],
      },
    ];

    // Create job postings
    const createdJobPostings = await JobPosting.create(jobPostingsData);
    console.log(`✅ Created ${createdJobPostings.length} job postings (${createdJobPostings.filter(j => j.type === 'JOB').length} jobs, ${createdJobPostings.filter(j => j.type === 'INTERNSHIP').length} internships, ${createdJobPostings.filter(j => j.type === 'SCHOLARSHIP').length} scholarships)`);

    // Create applications
    console.log(`\n📝 Creating job applications...`);
    const applications = [];
    const statuses = ['PENDING', 'REVIEWING', 'SHORTLISTED', 'REJECTED', 'WAITING', 'ACCEPTED'];
    
    // Helper function to get random items from array
    const getRandomItems = (arr, count) => {
      const shuffled = [...arr].sort(() => 0.5 - Math.random());
      return shuffled.slice(0, count);
    };

    // Apply to jobs (3-8 applicants per job, more for Innovation Labs jobs)
    for (const job of createdJobPostings) {
      const isInnovationLabs = job.company === 'Innovation Labs';
      const numApplicants = isInnovationLabs 
        ? Math.floor(Math.random() * 8) + 5  // 5-12 applicants for Innovation Labs
        : Math.floor(Math.random() * 6) + 3; // 3-8 applicants for others
      const jobApplicants = getRandomItems(applicantUsers, Math.min(numApplicants, applicantUsers.length));
      
      for (let i = 0; i < jobApplicants.length; i++) {
        const applicant = jobApplicants[i];
        const statusIndex = Math.floor(Math.random() * statuses.length);
        const status = statuses[statusIndex];
        const rating = status === 'SHORTLISTED' || status === 'ACCEPTED' ? Math.floor(Math.random() * 2) + 4 : 
                      status === 'REJECTED' ? Math.floor(Math.random() * 2) + 1 :
                      null;
        
        const application = {
          job: job._id,
          applicant: applicant._id,
          status: status,
          coverLetter: `Dear Hiring Manager,\n\nI am excited to apply for the ${job.title} position at ${job.company}. With my background in ${job.category} and passion for technology, I believe I would be a great fit for your team.\n\nI have experience with ${job.skills.slice(0, 3).join(', ')} and am eager to contribute to your projects. I am particularly impressed by your company's commitment to innovation.\n\nThank you for considering my application.\n\nBest regards,\n${applicant.name}`,
          resume: `https://resume-bucket.s3.amazonaws.com/${applicant.email.replace('@', '-')}-resume.pdf`,
          experience: Math.floor(Math.random() * 6),
          education: ['Bachelor of Science in Computer Science', 'Master of Science in Software Engineering', 'Bachelor of Engineering', 'Self-taught Developer'][Math.floor(Math.random() * 4)],
          portfolio: Math.random() > 0.5 ? `https://portfolio.${applicant.email.split('@')[0]}.dev` : null,
          linkedIn: `https://linkedin.com/in/${applicant.email.split('@')[0]}`,
          github: Math.random() > 0.3 ? `https://github.com/${applicant.email.split('@')[0]}` : null,
          additionalInfo: Math.random() > 0.5 ? 'Available to start immediately. Open to relocation.' : null,
          rating: rating,
          notes: status !== 'PENDING' ? [
            {
              text: status === 'ACCEPTED' ? 'Excellent candidate! Strong technical skills and great cultural fit.' :
                    status === 'SHORTLISTED' ? 'Very promising candidate. Schedule for final interview.' :
                    status === 'REVIEWING' ? 'Initial screening complete. Moving to technical round.' :
                    status === 'WAITING' ? 'Good candidate but position on hold. Keep in waiting list.' :
                    status === 'REJECTED' ? 'Skills not matching requirements.' : 'Application received.',
              addedBy: job.postedBy,
              createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000), // Random date in last 7 days
            },
          ] : [],
          reviewedBy: status !== 'PENDING' ? job.postedBy : null,
          reviewedAt: status !== 'PENDING' ? new Date(Date.now() - Math.random() * 5 * 24 * 60 * 60 * 1000) : null,
          interviewSchedule: status === 'SHORTLISTED' ? {
            date: new Date(Date.now() + Math.random() * 14 * 24 * 60 * 60 * 1000), // Random date in next 14 days
            time: ['09:00 AM', '10:30 AM', '02:00 PM', '03:30 PM'][Math.floor(Math.random() * 4)],
            location: job.locationType === 'REMOTE' ? 'Zoom Meeting' : job.location,
            type: ['PHONE', 'VIDEO', 'ONSITE', 'TECHNICAL'][Math.floor(Math.random() * 4)],
            notes: 'Bring portfolio and be prepared to discuss previous projects.',
          } : {},
        };
        
        applications.push(application);
      }
    }

    const createdApplications = await JobApplication.create(applications);
    console.log(`✅ Created ${createdApplications.length} job applications`);

    // Update applicationsCount for each job
    for (const job of createdJobPostings) {
      const count = createdApplications.filter(app => app.job.toString() === job._id.toString()).length;
      job.applicationsCount = count;
      job.views = Math.floor(Math.random() * 500) + 50; // Random views
      await job.save();
    }
    console.log('✅ Updated job posting statistics');

    // Log statistics
    const statusCounts = statuses.reduce((acc, status) => {
      acc[status] = createdApplications.filter(app => app.status === status).length;
      return acc;
    }, {});
    
    console.log('\n📊 Application Status Breakdown:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    Object.entries(statusCounts).forEach(([status, count]) => {
      console.log(`${status}: ${count}`);
    });
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📧 Test Credentials:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Super Admin: superadmin@qgenii.com / admin123');
    console.log('Admin: admin@qgenii.com / admin123');
    console.log('Mentor (approved): mentor2@qgenii.com / mentor123');
    console.log('Mentor (pending): mentor@qgenii.com / mentor123');
    console.log('User: user@qgenii.com / user123');
    console.log('\n🏢 Hiring Partners:');
    console.log('recruiter@techcorp.com / partner123');
    console.log('hr@startup.com / partner123');
    console.log('talent@globalsolutions.com / partner123');
    console.log('jobs@innovationlabs.com / partner123 (NEW - 10 jobs, 50+ applicants)');
    console.log('\n👤 Sample Applicants:');
    console.log('alice.j@email.com / user123');
    console.log('bob.smith@email.com / user123');
    console.log('charlie.d@email.com / user123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seedDatabase();
