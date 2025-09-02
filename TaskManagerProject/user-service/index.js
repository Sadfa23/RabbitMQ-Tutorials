const bodyParser = require('body-parser')
const express = require('express')
const mongoose = require("mongoose")
const app = express()

app.use(bodyParser.json())
const port = 3003


mongoose.connect("mongodb://mongo:27017/users")
.then(()=>console.log("MongoDb connected Successfully"))
.catch((err)=> console.log("Error connecting to mongo db", err))

const userSchema = new mongoose.Schema({
    name: String,
    email: String
})

const User = mongoose.model("User", userSchema)


app.get("/", (req, res)=>{
    res.send("hello world!")
})

app.get("/users", async(req, res)=>{
    try {
        const users = await User.find()
        res.status(200).json({users})
    } catch (error) {
        console.log("Error getting users", error)
    }
})

app.post("/users", async(req, res)=>{
    const {name, email} = req.body;
    try {
        const newUser = new User({name, email})
        await newUser.save()
        res.status(201).json({
            "user": newUser
        })
    } catch (error) {
        console.log("Error occured creating user", error);
        res.status(500).json({
            "Error": error
        })
    }
})

app.listen(port, ()=>{
    console.log("Server is running on port ", port)
})