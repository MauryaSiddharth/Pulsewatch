
import express from 'express';
import mongoose from 'mongoose';
import 'dotenv/config';
import authRoutes from './routes/auth.route.js'
import monitorRoutes from './routes/monitor.route.js'


const PORT = process.env.PORT || 3000;
const app = express();

app.use(express.json());

app.get('/api/health',(req,res)=>{
    res.json({
        sucess:true,
        message:"it running"
    })
})

app.use('/api/auth',authRoutes)

app.use("/api/monitors", monitorRoutes);




const connectDB = async () => {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI not found");
        }

        await mongoose.connect(process.env.MONGO_URI);

        console.log("Database connected");
        console.log(
            `MongoDB connected: ${mongoose.connection.host}`
        );

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Error starting server:", error.message);
        process.exit(1);
    }
};

connectDB();
