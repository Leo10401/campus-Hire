import mongoose from 'mongoose';

const resumeScanSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    jobRoleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'JobRole',
      required: true,
    },
    heuristicScore: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
    matchedSkills: {
      type: [String],
      default: [],
    },
    missingSkills: {
      type: [String],
      default: [],
    },
    feedback: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

resumeScanSchema.index({ userId: 1, createdAt: -1 });

export const ResumeScan = mongoose.model('ResumeScan', resumeScanSchema);
