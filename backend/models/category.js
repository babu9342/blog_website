const mongoose=require("mongoose")

const categoryDetails=new mongoose.Schema({
    name:{
        type:String,
        required:true,
        unique:true,
        trim:true
    },
    slug:{
        type:String,
        required:true,
        unique:true
    },
    description:{
        type:String,
        default:""
    }
},{timestamps:true})


const Category=mongoose.model("category",categoryDetails)

//create category

const createCategory=async (categoryData)=>{
    try {
        const result=await Category.create(categoryData)
        return result;
    } catch (error) {
        console.log(error.message);
        throw error;
    }
}


//get all categories

const getCategories=async ()=>{
    try {
        const result=await Category.find().sort({name:1})
        return result;
    } catch (error) {
        console.log(error.message)
        throw error;
    }
}

//get by ID

const getByID=async (id)=>{
    try {
        const result=await Category.findById(id)
        return result;
    } catch (error) {
        console.log(error.message)
        throw error;
    }
}

//update by id

const update=async (id,categoryData)=>{
    try {
        const result=await Category.findByIdAndUpdate(id,categoryData,{returnDocument: "after",runValidators:true})
        return result;
    } catch (error) {
        console.log(error.message)
        throw error;
    }
}


//delete category

const deleteCategory=async (id)=>{
    try {
        const result=await Category.findByIdAndDelete(id)
        return result;
    } catch (error) {
        console.log(error.message);
        throw error;
    }
}

const seedCategories=async ()=>{
    try {
        const count=await Category.countDocuments();
        if(count>0){
            return;
        }

        const categories=[
            {name:"Software Development",slug:"software-development",description:"Articles on software development and best practices."},
            {name:"Artificial Intelligence & Machine Learning",slug:"artificial-intelligence-machine-learning",description:"Articles on AI, machine learning, and automation."},
            {name:"Web and Mobile App Development",slug:"web-and-mobile-app-development",description:"Guides on web and mobile app development."},
            {name:"Technology & Innovation",slug:"technology-innovation",description:"Latest technology trends and innovation."},
            {name:"Cybersecurity",slug:"cybersecurity",description:"Security practices and data protection."},
            {name:"Cloud Computing",slug:"cloud-computing",description:"Cloud platforms, DevOps, and infrastructure."},
            {name:"Industry Insights",slug:"industry-insights",description:"Industry updates and company news."}
        ];

        await Category.insertMany(categories);
        console.log("Initial categories added");
    } catch (error) {
        console.log(error.message);
    }
}

module.exports={createCategory,getCategories,getByID,update,deleteCategory,seedCategories}