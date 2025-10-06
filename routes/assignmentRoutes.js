import express from 'express';
import { getAllAssignments } from '../controllers/assignmentController.js';

const router = express.Router();

router.get('/', getAllAssignments);

export default router;