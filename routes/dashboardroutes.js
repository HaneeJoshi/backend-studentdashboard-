import express from 'express';
import { 
    redirectToDashboard,
    getStudents,
    addStudent,
    updateStudent,
    deleteStudent,
    createAssignment,
    createNotice,
    getNotices,
    submitComplaint,
} from '../controllers/dashboardcontroller.js';
import {
    getFaculties,
    getFacultyDashboardData,
    adminUpdateFaculty,
} from '../controllers/profilecontrollers.js';

const router = express.Router();

// -------------------------------------------------------------
// ROLE-BASED ACCESS & REDIRECTION (NOW PUBLIC)
// -------------------------------------------------------------
// Note: Changed to POST to accept a userId in the body
router.post('/redirect', redirectToDashboard); 

router.get('/student', (req,res)=> res.json({message: 'Welcome Student'}) );
router.get('/faculty', (req,res)=> res.json({message: 'Welcome Faculty'}) );
router.get('/admin', (req,res)=> res.json({message: 'Welcome Admin'}) );


// -------------------------------------------------------------
// ADMIN MANAGEMENT & CONTENT ROUTES (PUBLIC)
// -------------------------------------------------------------
// Note: Using /students for consistency in the student resource URL
router.route('/students')
    .get(getStudents)
    .post(addStudent);

router.route('/students/:id')
    .put(updateStudent)       
    .delete(deleteStudent); 

router.route('/assignment').post(createAssignment); 
router.route('/notice').post(createNotice); 
router.route('/faculties').get(getFaculties); 
router.route('/faculty/:id').put(adminUpdateFaculty); 


// -------------------------------------------------------------
// GENERAL ACCESS ROUTES (PUBLIC)
// -------------------------------------------------------------
router.route('/notices').get(getNotices); 
router.route('/complaint').post(submitComplaint); 
router.route('/faculty/data').get(getFacultyDashboardData); 

export default router;