/*
part1 
__________________
Q1:
هي machanism 
هي اللي بتسمح لل نود جي اس انها تعمل عمليات مش متزامنه 
Q2;
بتظبط الاينبوت و الاوتبوب اللي م متزامنه  
Q3:

Q4:

Q5:

Q6:

Q7:

  
_____________
part 2 ::
*/

import express from "express";
import fs, { write } from "node:fs";
import { json } from "node:stream/consumers";

const app = express ();
app.use(express.json());
const port = 3000;
const filePath = "./users.json";
if (!fs.existsSync(filePath)){
  const initilData ={
    nextId : 1, users : {}
  };
  fs.writeFileSync(
    filePath,
    json.stringify(initilData, null ,4)
  );
}
function readData(){
  const data = fs.readFileSync(filePath,"utf-8");
  return JSON.parse(data);
}

function writeData(data) {
  fs.writeFileSync(
    filePath,
    JSON.stringify(data,null,4)
  );
}

app.post("/user",(req,res)=>{
  const { name , age , email }= req.body || {};
  if (!name || !email || !age === undefined){
    return res.status(400).json({
      message:"name , age , emaail are required"
    });
  }
  if (
        typeof name !== "string" || typeof email !== "string" ||typeof age !== "number" ||
        age < 0
    )
     { 
        return res.status(400).json({
            message: "Invalid user data."
        });
     }
     const data = readData();
     for(const id in data.users){
      if(data.users[id].email===email){
        return res.status(404).json({
          message:"email already exists"
        });
      }
     }
     const creatNewUser ={
      id :data.nextId,name,age,email
     };
     data.users[creatNewUser.id] =creatNewUser;
     data.nextId++;
     writeData(data);
     res.status(200).json({
      message:"done"
     });
});
app.patch("/user/:id",(req,res)=>{
  const {id}=req.params;
  const {name,age,email}=req.body || {};
  const data = readData();
    if (!Object.hasOwn(data.users, id)) {
        return res.status(404).json({
            message: "User ID not found."
        });
    }
    if (
        name === undefined &&
        age === undefined &&
        email === undefined
    ) {
        return res.status(400).json({
            message: "No data provided for update."
        });

    }
     if (
        (name !== undefined &&
            (typeof name !== "string" || !name)) ||
        (email !== undefined &&
            (typeof email !== "string" || !email)) ||
        (age !== undefined &&
            (typeof age !== "number" || age < 0))
    ) {
        return res.status(400).json({
            message: "Invalid user data."
        });
    }
 if (email !== undefined) {
        for (const userId in data.users) {
            if (
                userId !== id &&
                data.users[userId].email === email
            ) {
                return res.status(409).json({
                    message: "Email already exists."
                });
            }
        }
    }
 if (name !== undefined) {
        data.users[id].name = name;
    }

    if (age !== undefined) {
        data.users[id].age = age;
    }

    if (email !== undefined) {
        data.users[id].email = email;
    }
});
app.delete("/user{/:id}",(req,res)=>{
  const id = req.params.id ?? req.body?.id;
  if (id === undefined || id === null) {
        return res.status(400).json({
            message: "User ID is required."
        });
    }
    const data = readData();

    if (!Object.hasOwn(data.users, id)) {
        return res.status(404).json({
            message: "User ID not found."
        });
    }
    delete data.users[id];
     writeData(data);
    res.json({
        message: "User deleted successfully."
    });
})
app.get("/user/getByName", (req, res) => {

    const { name } = req.query;
    const data = readData();
    for (const id in data.users) {

        if (data.users[id].name === name) {
            return res.json(data.users[id]);
        }

    }
    res.status(404).json({
        message: "User name not found."
    });

});

app.get("/user", (req, res) => {

    const data = readData();
    res.json(Object.values(data.users));
});

app.get("/user/filter", (req, res) => {

    const { minAge } = req.query;
    if (
        typeof minAge !== "string" ||
        minAge.trim() === "" ||
        !Number.isFinite(Number(minAge)) ||
        Number(minAge) < 0
    ) {

        return res.status(400).json({
            message: "Invalid minimum age."
        });

    }
    const data = readData();
    const filteredUsers = {};
    for (const id in data.users) {
        if (data.users[id].age >= Number(minAge)) {
            filteredUsers[id] = data.users[id];
        }
    }
    if (Object.keys(filteredUsers).length === 0) {
        return res.status(404).json({
            message: "no user found"
        });
    }
    res.json(Object.values(filteredUsers));
});
app.get("/user/:id", (req, res) => {
    const { id } = req.params;
    const data = readData();
    if (!Object.hasOwn(data.users, id)) {

        return res.status(404).json({
            message: "User not found."
        });
    }
    res.json(data.users[id]);
});


app.listen(PORT, () => {

    console.log(
        `Server is running on port ${PORT}`
    );

});



