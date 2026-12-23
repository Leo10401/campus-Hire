import { z } from 'zod';

export const startInterviewSchema = z.object({
  jobRoleId: z.string().optional(),
  jobTitle: z.string().min(1, 'Job title is required'),
  company: z.string().optional().default(''),
  requiredSkills: z.array(z.string()).optional().default([]),
});

export const submitAnswerSchema = z.object({
  question: z.string().min(1, 'Question is required'),
  answer: z.string().min(1, 'Answer cannot be empty'),
});
