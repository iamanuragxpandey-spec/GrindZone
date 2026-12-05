import "dotenv/config";
import express from "express"
import studentsRoutes from "./src/routes/studentRoutes.js"
import {logger} from "./src/middleware/logger.js";
import {notFound} from "./src/middleware/notFound.js";
import {errorHandler} from "./src/middleware/errorHandler.js";
import {ensureDatabase , testConnection } from "./src/config/db.js";
import {initDb} from "./src/config/initDb.js";
import cookieParser from "cookie-parser"; 
import authRoutes from "./src/routes/AuthRoutes.js";



const app = express();
const PORT = process.env.PORT || 8000;

app.use(cookieParser());
app.use(express.json());
app.use(logger);


app.get("/",(req,res)=>{
    res.send("Backend says hello to you!11")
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