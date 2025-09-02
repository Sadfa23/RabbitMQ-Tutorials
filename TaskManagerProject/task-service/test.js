const amqp = require("amqplib")

async function connectRabbitMQWithRetries(retries =5 , delay = 3000) {
    try {
        while (retries) {
            connection = await amqp.connect("amqp://rabbimq");
            channel = await connection.createChannel();
            await channel.assertQueue("task_created1");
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

connectRabbitMQWithRetries()