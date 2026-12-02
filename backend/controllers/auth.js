const bcrypt=require("bcryptjs")
const jwt=require("jsonwebtoken")

const adminModel=require("../models/admin")
const mongoose=require("mongoose")

const createAdmin=async (req,res)=>{
    try {
        const count=await mongoose.model("admin").countDocuments()

        if(count>0)
        {
            return res.status(403).json({
                message:"Admin already exists"
            })
        }

        const {name,email,password}=req.body

        if(!name || !email || !password)
        {
            return res.status(400).json
            ({
                message:"fields are required!"
            })
        }

        if(password.length<8)
        {
            return res.status(400).json
            ({
                message:"password must contain above 8 character "
            })
        }

        const admin=await adminModel.createAdmin({
            name,email,password,
            role:"admin"
        })

        res.status(201).json({
            message:"Admin created successfully",
            admin:{
                id:admin._id,
                name:admin.name,
                email:admin.email,
                role:admin.role
            }
        })
        
    } catch (error) {
        res.status(500).json({
            message:error.message
        })
    }
}

//admin login
const loginAdmin=async (req,res)=>{
    try {
        const {email,password}=req.body

        if(!email || !password)
        {
            return res.status(400).json({
                message:"fields are required"
            })
        }

        const admin=await adminModel.getAdmin(email.toLowerCase())

        if(!admin)
        {
            return res.status(401).json
            ({
                message:"Invalid email or password"
            })
        }

        const match=await bcrypt.compare(password,admin.password)

        if(!match)
        {
            return res.status(401).json({
                message:"Invalid password"
            })
        }

        const token=await jwt.sign(
            {
                id:admin._id
            },
            process.env.JWT_SECRET,
            {
                expiresIn:"1d"
            }
        )

        res.status(200).json({
            message:"Login successful",
            token,
            admin:{
                id:admin._id,
                name:admin.name,
                email:admin.email
            }
        })
    } catch (error) {
        res.status(500).json({
            message:error.message
        })
    }
}



module.exports={createAdmin,loginAdmin}