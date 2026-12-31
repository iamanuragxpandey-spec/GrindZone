import "dotenv/config";
import express from "express"
import studentsRoutes from "./src/routes/studentRoutes.js"
import {logger} from "./src/middleware/logger.js";
import {notFound} from "./src/middleware/notFound.js";
import {errorHandler} from "./src/middleware/errorHandler.js";
import {ensureDatabase , testConnection } from "./src/config/db.js";
import {initDb} from "./src/config/initDb.js";
import cookieParser from "cookie-parser"; 
import authRoutes from "./src/routes/authRoutes.js";
import goalRoutes from "./src/routes/goalRoutes.js";
import userRoutes from "./src/routes/userRoutes.js";
import path from "node:path";
import { UPLOAD_ROOT } from "./src/config/paths.js";
import profileRoutes from "./src/routes/profileRoutes.js";
import challengeRoutes from "./src/routes/challengeRoutes.js";
import appealRoutes from "./src/routes/appealRoutes.js";
import aiChallengeRoutes from "./src/routes/aiChallengeRoutes.js";
import scheduleRoutes from "./src/routes/scheduleRoutes.js";
import cors from "cors";


const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(cookieParser());
app.use(express.json());
app.use(logger);


app.get("/",(req,res)=>{
    res.send("GrindZone backend is running")
});

app.get("/api/health",(req,res)=>{
    res.json({
        status:"OK",
        message:"Server is healthy"
    });
});

app.get("/api/about",(req,res)=>{
    res.json({
        project:"class",
        version:"v1.2.1"
    });
});

app.use("/api/students",studentsRoutes);
app.use("/api/auth",authRoutes);
app.use("/api/goals",goalRoutes);
app.use("/api/users",userRoutes);
app.use("/api/profile",profileRoutes);
app.use("/api/challenges", challengeRoutes);
app.use("/api/appeals", appealRoutes);
app.use("/api/schedules", scheduleRoutes);
app.use("/api/ai", aiChallengeRoutes);
app.use("/uploads/challenges", express.static(path.join(UPLOAD_ROOT, "challenges"), { maxAge: "7d" }));
app.use("/uploads/avatars", express.static(path.join(UPLOAD_ROOT, "avatars"), { maxAge: "7d" }));

app.use(notFound);
app.use(errorHandler);

// app.listen(PORT,()=>{
//     console.log(`Server is running on ${PORT}`)
// });


async function start() {
    try{
        await initDb();
        app.listen(PORT,()=>{
            console.log(`Server is running on ${PORT}`)
        });
    }
    catch(err){
    console.error("Could not start server:", err.message);
    process.exit(1);
}
}
start();