import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

import { config } from './config/env.js';
import { connectDB } from './config/db.js';
import { errorHandler, notFound } from './middleware/error.js';

// Import routes
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import adminRoutes from './routes/admin.routes.js';
import categoryRoutes from './routes/category.routes.js';
import courseRoutes from './routes/course.routes.js';
import enrollmentRoutes from './routes/enrollment.routes.js';
import courseContentRoutes from './routes/courseContent.routes.js';
import contestRoutes from './routes/contest.routes.js';
import blogRoutes from './routes/blog.routes.js';
import jobPostingRoutes from './routes/jobPosting.routes.js';
import jobApplicationRoutes from './routes/jobApplication.routes.js';
import userProfileRoutes from './routes/userProfile.routes.js';
import wishlistRoutes from './routes/wishlist.routes.js';
import compilerRoutes from './routes/compiler.routes.js'
import skillRoutes from './routes/skill.routes.js';
import followRoutes from './routes/follow.routes.js';
import practiceRoutes from './routes/practice.routes.js';

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Initialize Express app
const app = express();

// Security middleware
app.use(helmet());
// Flexible CORS: support comma-separated origins or a single origin
const allowedOrigins = Array.isArray(config.cors.origin)
  ? config.cors.origin
  : String(config.cors.origin || '').split(',').map((s) => s.trim()).filter(Boolean);

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin like mobile apps or curl
    if (!origin) return callback(null, true);
    if (allowedOrigins.length === 0) return callback(null, true);
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
});
app.use('/auth', limiter);

// Body parser middleware - increased limit for base64 image uploads
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Swagger API documentation
const swaggerDocument = YAML.load(join(__dirname, 'docs', 'openapi.yaml'));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'QGenii API is running',
    timestamp: new Date().toISOString(),
  });
});

// Public routes (no auth required)
import userProfileController from './controllers/userProfile.controller.js';
app.get('/public/profile/:identifier', userProfileController.getPublicProfile);

// API Routes
app.use('/auth', authRoutes);
app.use('/me', userRoutes);
app.use('/admin', adminRoutes);
app.use('/categories', categoryRoutes);
app.use('/courses', courseRoutes);
app.use('/compiler', compilerRoutes)
app.use('/enrollments', enrollmentRoutes);
app.use('/', courseContentRoutes); // Includes /courses/:id/content and /content/:id
app.use('/contests', contestRoutes);
app.use('/skills', skillRoutes);
app.use('/user', userProfileRoutes);
app.use('/wishlist', wishlistRoutes);
app.use('/blogs', blogRoutes);
app.use('/jobs', jobPostingRoutes);
app.use('/applications', jobApplicationRoutes);
app.use('/follow', followRoutes);
app.use('/practice', practiceRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

// Start server - wait for DB connection first
const PORT = config.port;

const startServer = async () => {
  try {
    // Connect to MongoDB first
    await connectDB();
    
    // Start server after DB connection is established
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📚 API Docs available at http://localhost:${PORT}/api-docs`);
      console.log(`🌍 Environment: ${config.env}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server
startServer();

export default app;
