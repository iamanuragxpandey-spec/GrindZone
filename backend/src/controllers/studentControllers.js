import{ students,generateID}from "../data/studentData.js";

export function getStudents(req,res){
    const{course}=req.query;

    if(course){
        const filtered= students.filter(
            (s)=> s.course.toLowerCase()===course.toLowerCase()
    );
    return res.json(filtered);
    }
    res.json(students);
};

export function getStudentsById(req,res){
    const id=Number(req.params.id);
    const student = students.find(
        (s)=> s.id===id
    );
    if(!student){
        return res.status(404).json({message:"Not Found"});
    };
    res.json(student);
}

export function createstudent(req,res){
    const {name,course}=req.body;
    if(!name || !course){
        return res.status(400).json({message:"Name and course are required"});
    }
    const newStudent = {id:generateID(),name, course};
    students.push(newStudent);
    res.status(201).json(newStudent);
}

export function updateStudent(req,res){
    const id= Number(req.params.id);
    const {name,course}=req.body;

    const student = students.find((s)=>s.id===id);

    if (!student) {
        return res.status(404).json({message:"Not Found"});
    }

    if (!name || !course){
        return res.status(400).json ({message:"Invalid entries"});
    }
    student.name =name;
    student.course= course;

    res.json(student);
}

export function deleteStudents(req,res){
    const id =Number (req.params.id);
    const index = students.findIndex((s)=>s.id===id);
    if (index === -1){
        return res.status(404).json({message:"Student not founds"});

    }
    const removed = students.splice(index,1)[0];
    res.json({message:"student deleted",student:removed});
}