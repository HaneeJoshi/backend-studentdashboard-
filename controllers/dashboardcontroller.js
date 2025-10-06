import StudentModel from "../models/student_model.js"; 
import AssignmentModel from "../models/assignment_model.js";
import NoticeModel from "../models/notice_model.js";
import ComplaintModel from "../models/complaint_model.js";
import UserModel from "../models/user_model.js"; // Added for role lookup

// Placeholder ID for actions where authentication is intentionally skipped
const ANONYMOUS_ID = '000000000000000000000001'; 

// --- UTILITY: Map Student data to Flutter's expected structure ---
const mapStudentToFlutter = (s) => ({
    _id: s._id,
    name: s.name,
    email: s.email,
    phone: s.phone || s.number, 
    rollNumber: s.rollNumber || s.enrollmentId,
    age: s.age || 'N/A',
    department: s.department || s.course || 'N/A',
});

// -----------------------------------------------------------------
// REDIRECTION (MODIFIED FOR NO AUTH)
// -----------------------------------------------------------------
export const redirectToDashboard = async (req,res) => {
    // Since JWT is removed, we must get the user ID from the request
    const { userId } = req.body; 
    if (!userId) {
        return res.status(400).json({ message: 'User ID is required in the request body.'});
    }

    const user = await UserModel.findById(userId);
    if (!user) {
        return res.status(404).json({ message: 'User not found.'});
    }
    
    const { role, _id } = user;

    if (role === 0){
        const Student = await StudentModel.findOne({user: _id}); 
        if(!Student || !Student.profilestatus){
            return res.json({redirect: '/api/v1/profile/student'});
        } else {
            return res.json({path: '/api/v1/dashboard/student'});
        }
    }
    if (role === 1){
        return res.json({path: '/api/v1/dashboard/faculty'});
    }
    if (role === 2){
        return res.json({path: '/api/v1/dashboard/admin'});
    }
    res.status(400).json({message: 'Unknown role'});
};

// -----------------------------------------------------------------
// STUDENT CRUD API (NO AUTH)
// -----------------------------------------------------------------
export const getStudents = async (req, res) => {
    try {
        const students = await StudentModel.find().select('_id name email phone rollNumber age department image number enrollmentId course'); 
        return res.status(200).json(students.map(mapStudentToFlutter)); 
    } catch (error) {
        console.error("Error fetching students:", error);
        return res.status(500).json({ message: 'Failed to fetch students', error: error.message });
    }
};

export const addStudent = async (req, res) => {
    try {
        const studentData = req.body; 

        if (!studentData.rollNumber) {
            return res.status(400).json({ message: 'Roll Number is required.' });
        }
        
        const newStudent = await StudentModel.create(studentData);
        
        return res.status(201).json({
             message: 'Student added successfully',
             student: mapStudentToFlutter(newStudent)
        });
    } catch (error) {
        if (error.code === 11000) {
             return res.status(400).json({ message: `A student with this roll number or email already exists.` });
        }
        console.error("Error adding student:", error);
        return res.status(500).json({ message: 'Failed to add student', error: error.message });
    }
};

// @desc    Update a student's details (Refined Version)
// @route   PUT /api/v1/dashboard/students/:id
// @access  Public
export const updateStudent = async (req, res) => {
    try {
        const student = await StudentModel.findByIdAndUpdate(
            req.params.id, 
            req.body, 
            {
                new: true, // Return the updated document
                runValidators: true // Ensure new data meets schema requirements
            }
        );

        if (!student) {
            return res.status(404).json({ success: false, message: 'Student not found with this ID.' });
        }
        
        return res.status(200).json({
            success: true,
            message: 'Student updated successfully',
            data: student
        });

    } catch (error) {
        console.error("Error updating student:", error);
        return res.status(500).json({ success: false, message: 'Failed to update student', error: error.message });
    }
};

// @desc    Delete a student (Refined Version)
// @route   DELETE /api/v1/dashboard/students/:id
// @access  Public
export const deleteStudent = async (req, res) => {
    try {
        const student = await StudentModel.findByIdAndDelete(req.params.id);

        if (!student) {
            return res.status(404).json({ success: false, message: 'Student not found with this ID.' });
        }
        
        return res.status(200).json({ 
            success: true, 
            message: 'Student deleted successfully',
            deletedId: req.params.id
        });
    } catch (error) {
        console.error("Error deleting student:", error);
        return res.status(500).json({ success: false, message: 'Failed to delete student', error: error.message });
    }
};

// -----------------------------------------------------------------
// ASSIGNMENT & NOTICE APIs (NO AUTH)
// -----------------------------------------------------------------
export const createAssignment = async (req, res) => {
    try {
        const createdBy = ANONYMOUS_ID; 
        const { title, description, due_date } = req.body;

        const newAssignment = await AssignmentModel.create({
            title,
            description,
            dueDate: due_date, 
            createdBy, 
        });

        return res.status(201).json({ 
            message: 'Assignment created successfully',
            assignment: newAssignment
        });
    } catch (error) {
        console.error("Error creating assignment:", error);
        return res.status(500).json({ message: 'Failed to create assignment', error: error.message });
    }
};

export const createNotice = async (req, res) => {
    try {
        const createdBy = ANONYMOUS_ID; 
        const { title, description, date } = req.body;

        const newNotice = await NoticeModel.create({
            title,
            description,
            date, 
            createdBy,
        });

        return res.status(201).json({ 
            message: 'Notice created successfully',
            notice: newNotice
        });
    } catch (error) {
        console.error("Error creating notice:", error);
        return res.status(500).json({ message: 'Failed to create notice', error: error.message });
    }
};

export const getNotices = async (req, res) => {
    try {
        const notices = await NoticeModel.find()
            .sort({ date: -1, createdAt: -1 }) 
            .limit(20) 
            .select('title description date createdAt');

        const formattedNotices = notices.map(n => ({
            title: n.title,
            description: n.description,
            date: n.date ? n.date.toISOString().split('T')[0] : 'N/A', 
        }));
        
        return res.status(200).json(formattedNotices);
    } catch (error) {
        console.error("Error fetching notices:", error);
        return res.status(500).json({ message: 'Failed to fetch notices', error: error.message });
    }
};

// -----------------------------------------------------------------
// COMPLAINT API (NO AUTH)
// -----------------------------------------------------------------
export const submitComplaint = async (req, res) => {
    try {
        const { content, filedByUserId } = req.body; 
        const userId = filedByUserId || ANONYMOUS_ID; 
        let modelName = 'Admin'; 
        
        if (!content) {
            return res.status(400).json({ message: 'Complaint content is required.' });
        }

        const newComplaint = await ComplaintModel.create({
            content,
            filedBy: userId,
            filedByModel: modelName,
            status: 'New',
        });

        return res.status(201).json({ 
            message: `Complaint submitted successfully with ID: ${newComplaint._id}`,
            complaint: newComplaint
        });
    } catch (error) {
        console.error("Error submitting complaint:", error);
        return res.status(500).json({ message: 'Failed to submit complaint', error: error.message });
    }
};