import express from 'express';
import colors from 'colors';
import dotenv from 'dotenv';
import morgan from 'morgan';
import cors from "cors";
import connectDB from "./config/db.js";

// --- IMPORT ALL ROUTE FILES ---
import authRoutes from "./routes/authRoutes.js";
import dashboardroutes from "./routes/dashboardroutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import gradeRoutes from "./routes/gradeRoutes.js";         // <-- MAKE SURE THIS IS HERE
import assignmentRoutes from "./routes/assignmentRoutes.js";
import noticeRoutes from "./routes/noticeRoutes.js";         // <-- 1. ADD THIS IMPORT


dotenv.config();
connectDB();
const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// --- MOUNT ALL ROUTES ---
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/dashboard", dashboardroutes);
app.use("/api/v1/profile", profileRoutes);
app.use("/api/v1/grades", gradeRoutes);             // <-- MAKE SURE THIS IS HERE
app.use("/api/v1/assignments", assignmentRoutes);
app.use("/api/v1/notices", noticeRoutes);             // <-- 2. ADD THIS LINE


app.get("/", (req, res) => {
    res.send("<h1> Welcome To Your Testing Platform </h1>");
});

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Server is running on Development mode on port 3000`.bgCyan.white);
});