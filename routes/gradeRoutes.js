import express from 'express';
import { getGradesByUser } from '../controllers/gradeController.js';

const router = express.Router();

// Route to get grades for a specific user by their ID
router.get('/user/:userId', getGradesByUser);

export default router;