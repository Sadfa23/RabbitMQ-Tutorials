const bodyParser = require("body-parser")
const express = require("express")
const Producer = require('./producer')
const producer = new Producer();
const app = express()

app.use(bodyParser.json("application/json"))

app.post("/sendlog", async (req, res)=>{
    await producer.publishMessage(req.body.logType, req.body.message)
    res.send("Hello RabbitMq")
})

app.listen(3000, ()=>{
    console.log("Server is running on port", 3000)
})