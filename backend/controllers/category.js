const model=require("../models/category")

const createSlug=(name) =>{
    return name.toLowerCase()
    .trim().replace(/[^a-z0-9]+/g,"-")
    .replace(/^-|-$/g,"")
}

//add category
const addCategory=async (req,res)=>{
    try {
        const {name,description}=req.body

        if(!name)
        {
            return res.status(400).json({
                message:"category name is required"
            })
        }

        const category=await model.createCategory({
            name,slug:createSlug(name),description
        })

       return res.status(201).json({
            message:"category created successfully",
            description
        })
    } catch (error) {
        res.status(500).json({
            message:error.code===11000? "category already exists":error.message
        })
    }
}

//get categories
const getAll=async (req,res)=>{
    try {
        const categories=await model.getCategories();

        res.status(200).json({
            categories
        })
    } catch (error) {
        res.status(500).json({
            message:error.message
        })
    }
}

//update category
const updateCategory=async (req,res)=>{
    try {
        const {name,description}=req.body

        const updateData={description}

        if(name)
        {
            updateData.name=name
            updateData.slug=createSlug(name)
        }

        const category=await model.update(
            req.params.id,updateData
        )

        if(!category)
        {
            return res.status(404).json({
                message:"category not found"
            })
        }
        res.status(200).json({
            message:"category updated successfully",
            category
        })
    } catch (error) {
        res.status(500).json({
            message:error.code===11000?"category already exists":error.message
        })
    }
}

//delete category
const removeCategory=async (req,res)=>{
    try {
        const category=await model.deleteCategory(req.params.id)

        if(!category)
        {
            return res.status(404).json({
                message:"category not found"
            })
        }

        res.status(200).json({
            message:"category deleted successfully"
        })
    } catch (error) {
        res.status(500).json({
            message:error.message
        })
    }
}


module.exports={addCategory,getAll,updateCategory,removeCategory}