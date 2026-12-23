import { Router } from 'express';
import multer from 'multer';
import { validate } from '../middlewares/validate.middleware.js';
import { submitAnswerSchema } from '../validators/interview.validator.js';
import { startInterview, submitAnswer } from '../controllers/interview.controller.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF resume files are allowed'));
    }
  },
});

const router = Router();

router.post('/start', upload.single('resume'), startInterview);
router.post('/:id/answer', validate(submitAnswerSchema), submitAnswer);

export default router;
