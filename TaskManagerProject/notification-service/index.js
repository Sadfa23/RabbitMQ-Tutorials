const amqp = require("amqplib");

let connection, channel ;

async function start() {
    try {
        connection = await amqp.connect("amqp://rabbitmq");
        channel = await connection.createChannel();
        await channel.assertQueue("task_created");
        console.log("Notification service listenig to messages")

        channel.consume("task_created", (msg)=>{
            const taskData = JSON.parse(msg.content.toString())
            console.log("Notification: NEW TASK", taskData.title)

            channel.ack(msg)
        })
    } catch (error) {
        console.error("Error in notification occured", error);
    }
    
}

start()