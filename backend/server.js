
import express from 'express';
import mongoose from 'mongoose';
import 'dotenv/config';
import authRoutes from './routes/auth.route.js'
import monitorRoutes from './routes/monitor.route.js'
import connectDB from "./config/db.js";

const PORT = process.env.PORT || 3000;
const app = express();

// dotenv.config();
app.use(express.json());

app.get('/api/health',(req,res)=>{
    res.json({
        sucess:true,
        message:"it running"
    })
})

app.use('/api/auth',authRoutes)

app.use("/api/monitors", monitorRoutes);


const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Error starting server:", error.message);
    process.exit(1);
  }
};

startServer();