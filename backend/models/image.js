const mongoose=require("mongoose");

const imageDetails=new mongoose.Schema({
    filename:{
        type:String,
        required:true,
        unique:true
    },
    contentType:{
        type:String,
        required:true
    },
    data:{
        type:Buffer,
        required:true
    }
},{timestamps:true});

const Image=mongoose.model("image",imageDetails);

const saveImage=async (imageData)=>{
    try{
        const result=await Image.create(imageData);
        return result;
    }catch(error){
        console.log(error.message);
        throw error;
    }
};

const getImageByName=async (filename)=>{
    try{
        const result=await Image.findOne({filename});
        return result;
    }catch(error){
        console.log(error.message);
        throw error;
    }
};

module.exports={saveImage,getImageByName};
