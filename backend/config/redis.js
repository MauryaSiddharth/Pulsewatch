import Redis from "ioredis";

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

redis.on("connect",()=>{
    console.log("redis is connected");
    
})

redis.on("error",(error)=>{
    console.log("redis not connected",error.message);
    
})

export default redis