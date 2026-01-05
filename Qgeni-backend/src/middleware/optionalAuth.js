import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Optional authentication middleware
 * Attaches user to request if valid token is present, but doesn't require it
 */
export const optionalAuthenticate = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    console.log('OptionalAuth - Token present:', !!token);
    
    if (!token) {
      // No token provided, continue without user
      console.log('OptionalAuth - No token, continuing as public');
      return next();
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('OptionalAuth - Decoded token:', decoded);
    
    // Get user from token (token contains 'userId' field)
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      // Invalid user, continue without user
      console.log('OptionalAuth - User not found, continuing as public');
      return next();
    }

    console.log('OptionalAuth - User authenticated:', { id: user._id, role: user.role, email: user.email });
    
    // Attach user to request
    req.user = user;
    next();
  } catch (error) {
    // Token is invalid or expired, continue without user
    console.log('OptionalAuth - Token error:', error.message);
    next();
  }
};
