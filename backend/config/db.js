const mongoose=require("mongoose");
const dns=require("dns");

if(process.env.NODE_ENV!=="production"){
    dns.setServers(["8.8.8.8","1.1.1.1"]);
}

const db=async ()=>{
    try{
        await mongoose.connect(process.env.URI);
        console.log("MongoDB Atlas connected successfully");
    }catch(error){
        console.log("Connection failed",error.message);
        throw error;
    }
};

module.exports=db;
