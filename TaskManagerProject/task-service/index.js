const bodyParser = require('body-parser')
const express = require('express')
const mongoose = require("mongoose")
const amqp =require("amqplib")
const app = express()

app.use(bodyParser.json())
const port = 3004

let channel, connection;
async function connectRabbitMQWithRetries(retries =5 , delay = 3000) {
    try {
        while (retries) {
            connection = await amqp.connect("amqp://rabbitmq");
            channel = await connection.createChannel();
            await channel.assertQueue("task_created");
            console.log("Connected to rabbit mq");
            return;
        }
    } catch (error) {
        console.error("RabbitMQ connection error", error);
        retries--;
        console.log("Retrying again", retries);
        await new Promise(res => setTimeout(res, delay))
    }
    
}


mongoose.connect("mongodb://mongo:27017/tasks")
.then(()=>console.log("MongoDb connected Successfully"))
.catch((err)=> console.log("Error connecting to mongo db", err))

const taskSchema = new mongoose.Schema({
    title: String,
    description: String,
    userId: String,
    createdAt: {
        type: Date,
        default: Date.now
    }
})

const Task = mongoose.model("Task", taskSchema)


app.get("/", (req, res)=>{
    res.send("hello world!")
})

app.get("/task", async(req, res)=>{
    try {
        const tasks = await Task.find()
        res.status(200).json({tasks})
    } catch (error) {
        console.log("Error getting tasks", error)
        res.status(500).json({message: "Internal server error"})
    }
})

app.post("/task", async(req, res)=>{
    const {title, description, userId} = req.body;
    try {
        const newTask = new Task({title, description, userId})
        await newTask.save()

        const message = {taskId : newTask._id, userId, title}
        if (!channel) {
            return res.status(503).json({error: "RabbitMQ not connected"})
        }

        channel.sendToQueue("task_created", Buffer.from(
            JSON.stringify(message)
        ))
        res.status(201).json({
            "task": newTask
        })
    } catch (error) {
        console.log("Error occured creating task", error);
        res.status(500).json({
            "Error": error
        })
    }
})


app.listen(port, ()=>{
    console.log("Server is running on port ", port)
    connectRabbitMQWithRetries()
})