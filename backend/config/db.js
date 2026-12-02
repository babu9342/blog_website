const mongoose=require("mongoose");

async function db() {
    try{
        await mongoose.connect(process.env.URI);
        console.log("Mongodb is connected success")
    }catch(error){
        console.log("Connection failed",error.message);
        process.exit(1)
    }
}

module.exports=db;