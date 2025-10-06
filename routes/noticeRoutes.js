import express from 'express';
import { getAllNotices, createNotice } from '../controllers/noticeController.js';

const router = express.Router();

router.route('/')
    .get(getAllNotices)
    .post(createNotice);

export default router;