import User from '../models/user.model.js'
import generateToken from '../utils/generateToken.js'

// Register

export const registerUser = async(req,res)=>{
    try {
        const{name,email,password} = req.body;

        if(!name||!email||!password){
            return res.status(400).json({success:false,message:"all fields are required"})
        }

        if(password.length<8){
            return res.status(400).json({sucess:false,message:"Password must be 8 character long"})

        }


    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User already exists",
      });
    }

    const user= await User.create({
        name:name,
        email:normalizedEmail,
        password:password
    })

    const token = generateToken(user._id);

    return res.status(201).json({
        success:true,
        message:"user registerd successfully",
        token,
        user:{
            id:user._id,
            name:user.name,
            email:user.email

        }
    })

        
    } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Registration failed",
    });
  }
};


//  LOGIN 

export const loginUser = async(req,res)=>{
    
    try {
        const {email,password}=req.body;
          if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password required",
      });
    }
     const user =await User.findOne({
        email:email.trim().toLowerCase()
     }).select("+password")

     if(!user){
        return res.status(401).json({
              success: false,
        message: "Invalid email or password",
        })
     }
     const isMatch=await user.comparePassword(password);
        if(!isMatch){
        return res.status(401).json({
              success: false,
        message: "Invalid  password",
        })
     }

     const token = generateToken(user._id);
         return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });




 } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
};