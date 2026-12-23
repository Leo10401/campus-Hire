/**
 * Role-Based Access Control (RBAC) middleware.
 * Returns HTTP 403 Forbidden if req.user.role is not in allowedRoles.
 */
export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'Forbidden: you do not have permission to perform this action',
      });
    }
    next();
  };
};
