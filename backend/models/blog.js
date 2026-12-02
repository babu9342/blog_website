const mongoose=require("mongoose");

const blogDetails=new mongoose.Schema({
    title:{
        type:String,
        required:true,
        trim:true
    },
    slug:{
        type:String,
        required:true,
        unique:true
    },
    description:{
        type:String,
        required:true
    },
     content:{
        type:String,
        required:true
    },
    featuredImage:{
        type:String,
        default:""
    },
    category:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"category",
        required:true
    },
    author:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"author",
        required:true
    },
    tags:[{
        type:String
    }],
    status:{
        type:String,
        enum:["draft","published","scheduled"],
        default:"draft"
    },
    isFeatured:{
        type:Boolean,
        default:false
    },
    views:{
        type:Number,
        default:0
    },
    seoTitle:{
        type:String,
        default:""
    },
    metaDescription:{
        type:String,
        default:""
    },
    scheduledAt:{
        type:Date,
        default:null
    }

},{timestamps:true})

const Blog=mongoose.model("blog",blogDetails)

//create blog
const createBlog=async (blog)=>{
    try {
        const result=await Blog.create(blog)
        return result
    } catch (error) {
        console.log(error.message)
        throw error
    }
}

//get blog by search category pagination

const getBlog=async (filter,limit,skip,sort={createdAt:-1})=>{
    try {
        const result=await Blog.find(filter)
        .populate("category","name slug")
        .populate("author","name")
        .sort(sort)
        .limit(limit)
        .skip(skip)

        return result
    } catch (error) {
        console.log(error.message)
        throw error
    }
}

//count blogs
const count=async (filter)=>{
    try {
        const result=await Blog.countDocuments(filter)
        return result
    } catch (error) {
        console.log(error.message)
        throw error
    }
}

//get by ID

const getById=async (id)=>{
    try {
        const result=await Blog.findById(id)
        .populate("category","name slug")
        .populate("author","name bio profile")

        return result
    } catch (error) {
        console.log(error.message)
        throw error
    }
}

//get blog by slug

const getBySlug=async (slug)=>{
    try {
        const result=await Blog.findOne({slug})
        .populate("category","name slug")
        .populate("author","name bio profile");

        return result;
    } catch (error) {
        console.log(error.message)
        throw error
    }
}

//update

const updateBlog=async (id,blog)=>{
    try {
        const result=await Blog.findByIdAndUpdate(id,blog,{returnDocument:"after",runValidators:true})
        return result;
    } catch (error) {
        console.log(error.message)
        throw error;
    }
}

//delete
const deleteBlog=async (id)=>{
    try {
        const result=await Blog.findByIdAndDelete(id)
        return result
    } catch (error) {
        console.log(error.message)
        throw error
    }
}

///increase blog views

const increase=async (id)=>{
    try{
        const result=await Blog.findByIdAndUpdate(id,
            {$inc:{views:1}},
            {returnDocument:'after'}
        );
        return result;
    }catch(error)
    {
        console.log(error.message)
        throw error
    }
}


const getRelatedBlogs = async (categoryId, currentId) => {
    try {
        return await Blog.find({
            category: categoryId,
            _id: { $ne: currentId },
            status: "published"
        })
        .populate("category", "name slug")
        .populate("author", "name")
        .sort({ createdAt: -1 })
        .limit(3);
    } catch (error) {
        throw error;
    }
};

const getPreviousBlog = async (date) => {
    return await Blog.findOne({
        status: "published",
        createdAt: { $lt: date }
    })
    .sort({ createdAt: -1 })
    .select("title slug featuredImage createdAt");
};

const getNextBlog = async (date) => {
    return await Blog.findOne({
        status: "published",
        createdAt: { $gt: date }
    })
    .sort({ createdAt: 1 })
    .select("title slug featuredImage createdAt");
};

// Publish scheduled blogs when scheduled time arrives
const publishScheduledBlogs = async () => {
    try {
        const result = await Blog.updateMany(
            {
                status: "scheduled",
                scheduledAt: { $lte: new Date() }
            },
            {
                $set: {
                    status: "published"
                }
            }
        );

        return result;

    } catch (error) {
        console.log(error.message);
        throw error;
    }
};

const getSitemap = async () => {
    try {
        const result = await Blog.find({
            status: "published"
        })
        .select("slug updatedAt")
        .sort({ updatedAt: -1 });

        return result;

    } catch (error) {
        console.log(error.message);
        throw error;
    }
};


module.exports={
    createBlog,
    getBlog,
    count,
    getById,
    getBySlug,
    updateBlog,
    deleteBlog,
    increase,
    getRelatedBlogs,
    getPreviousBlog,
    getNextBlog,
    publishScheduledBlogs,
    getSitemap
}