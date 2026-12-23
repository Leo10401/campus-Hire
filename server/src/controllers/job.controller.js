import mongoose from 'mongoose';
import { JobRole } from '../models/JobRole.js';

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * GET /api/jobs
 * Public paginated, searchable (title/company/requiredSkills), sortable list of active job roles.
 */
export const getJobs = async (req, res, next) => {
  try {
    const { page, limit, search, sortBy } = req.query;

    const filter = { isActive: true };
    if (search) {
      const safeRegex = new RegExp(escapeRegex(search), 'i');
      filter.$or = [
        { title: safeRegex },
        { company: safeRegex },
        { requiredSkills: safeRegex },
      ];
    }

    const skip = (page - 1) * limit;
    const sortDirection = sortBy === 'createdAt' ? -1 : 1;

    const [jobs, total] = await Promise.all([
      JobRole.find(filter)
        .sort({ [sortBy]: sortDirection })
        .skip(skip)
        .limit(limit),
      JobRole.countDocuments(filter),
    ]);

    return res.json({
      jobs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/jobs
 * Admin only. Creates a new JobRole listing.
 */
export const createJob = async (req, res, next) => {
  try {
    const { title, company, description, requiredSkills } = req.body;

    const job = await JobRole.create({
      title,
      company,
      description,
      requiredSkills,
      createdBy: req.user._id,
    });

    return res.status(201).json({ job });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/jobs/:id
 * Admin only. Updates an existing JobRole listing.
 */
export const updateJob = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid job role ID' });
    }

    const job = await JobRole.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!job) {
      return res.status(404).json({ message: 'Job role not found' });
    }

    return res.json({ job });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/jobs/:id
 * Admin only. Soft-deactivates a JobRole listing (sets isActive: false).
 */
export const deactivateJob = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid job role ID' });
    }

    const job = await JobRole.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );

    if (!job) {
      return res.status(404).json({ message: 'Job role not found' });
    }

    return res.json({ message: 'Job role deactivated successfully', job });
  } catch (err) {
    next(err);
  }
};
