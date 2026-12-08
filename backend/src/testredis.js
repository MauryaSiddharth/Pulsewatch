import redis from "../config/redis.js";
const testredis = async()=>{
    try {
        const result = await redis.ping();
        console.log("Redis response",result);
        await redis.quit();
        
    } catch (error) {
        console.log('erorr',error);
        
    }
}

testredis();