const mongoose=require("mongoose")


const authorDetails=new mongoose.Schema({
    name:{
        type:String,
        required:true,
        trim:true
    },
    bio:{
        type:String,
        default:""
    },
    profile:{
        type:String,
        default:""
    }
},{timestamps:true})

const author=mongoose.model("author",authorDetails);


//create author
const createAuthor=async (Author) => {
    try {
        const result=await author.create(Author);
        return result;
    } catch (error) {
        console.log(error.message)
        throw error;
    }
}

//get author

const getAuthor=async ()=>{
    try {
        const result=await author.find().sort({name:1})
        return result;
    } catch (error) {
        console.log(error.message)
        throw error;
    }
}

//get by id

const getByID=async (id)=>{
    try {
        const result=await author.findById(id);
        return result;
    } catch (error) {
        console.log(error.message)
        throw error;
    }
}

//update author

const update=async (id,Author)=>{
    try {
        const result=await author.findByIdAndUpdate(id,Author,{new:true,runValidators:true})
        return result
    } catch (error) {
        console.log(error.message)
        throw error;
    }
}

//delete author
const deleteAuthor=async (id)=>{
    try {
        const result=await author.findByIdAndDelete(id)
        return result;
    } catch (error) {
        console.log(error.message)
        throw error;
    }
}

module.exports={createAuthor,getAuthor,getByID,update,deleteAuthor};