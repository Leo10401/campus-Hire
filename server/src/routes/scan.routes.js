import { Router } from 'express';
import multer from 'multer';
import { verifyToken } from '../middlewares/auth.middleware.js';
import { createScan, listMyScans } from '../controllers/scan.controller.js';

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

router.get('/', verifyToken, listMyScans);
router.post('/', verifyToken, upload.single('resume'), createScan);

export default router;
