import {Router} from "express";
import  {createstudent, deleteStudents, getStudents,getStudentsById, updateStudent} from "../controllers/studentControllers.js";

const router = Router();

router.get("/",getStudents);

router.get("/:id",getStudentsById);

router.post("/",createstudent);

router.put("/:id",updateStudent);


router.delete("/:id", deleteStudents);

export default router;