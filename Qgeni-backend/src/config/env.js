import dotenv from 'dotenv';

dotenv.config();

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: process.env.PORT || 5000,
  mongodb: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/qgenii',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'your_jwt_secret_key',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  cors: {
    // Allow comma-separated origins (e.g. "http://localhost:5173,http://localhost:5174")
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173,http://localhost:5174',
  },
};
