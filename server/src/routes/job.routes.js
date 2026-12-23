import express from 'express';
import {
  getJobs,
  createJob,
  updateJob,
  deactivateJob,
} from '../controllers/job.controller.js';
import { verifyToken } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/rbac.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  createJobSchema,
  updateJobSchema,
  jobQuerySchema,
} from '../validators/job.validator.js';

const router = express.Router();

// Public job listings with pagination, search, and sorting
router.get('/', validate(jobQuerySchema, 'query'), getJobs);

// Admin-only job management endpoints
router.post(
  '/',
  verifyToken,
  authorizeRoles('admin'),
  validate(createJobSchema, 'body'),
  createJob
);

router.patch(
  '/:id',
  verifyToken,
  authorizeRoles('admin'),
  validate(updateJobSchema, 'body'),
  updateJob
);

router.delete('/:id', verifyToken, authorizeRoles('admin'), deactivateJob);

export default router;
