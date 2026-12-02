const mongoose=require("mongoose")
const bcrypt=require("bcryptjs")

const adminDetail=new mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true,
        unique:true,
        lowercase:true,
        trim:true
    },
    password:{
        type:String,
        required:true
    }

},{timestamps:true})

const admin=mongoose.model("admin",adminDetail);

//find one email
const getAdmin=async (email)=>{
    try{
        const result=await admin.findOne({email})
        return result;
    }catch(error)
    {
        console.log(error.message);
        throw error;
    }
}

//create admin
const createAdmin=async (adminData)=>{
    try {
        const hashing=await bcrypt.hash(adminData.password,10);

        const result=await admin.create({
            name:adminData.name,
            email:adminData.email,
            password:hashing,
            role: adminData.role || "editor"
        });
        return result;

    } catch (error) {
        console.log(error.message);
        throw error;
    }
}

module.exports={
    getAdmin,
    createAdmin
}

