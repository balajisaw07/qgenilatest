/**
 * Role-Based Access Control Middleware
 * Checks if authenticated user has required role(s)
 */
export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to perform this action',
        requiredRoles: allowedRoles,
        yourRole: req.user.role,
      });
    }

    next();
  };
};

/**
 * Check if user owns the resource or is admin
 */
export const authorizeOwnerOrAdmin = (resourceUserIdField = 'user') => {
  return (req, res, next) => {
    const isOwner = req.resource && 
      req.resource[resourceUserIdField] && 
      req.resource[resourceUserIdField].toString() === req.user._id.toString();
    
    const isAdmin = ['SUPER_ADMIN', 'ADMIN'].includes(req.user.role);

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You can only manage your own resources',
      });
    }

    next();
  };
};
