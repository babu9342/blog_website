const model=require("../models/author")

//add author
const addAuthor=async (req,res)=>{
    try {
        const {name,bio,profile}=req.body

        if(!name)
        {
            return res.status(400).json({
                message:"author name is required"
            })
        }

        const author=await model.createAuthor({name,bio,profile})
        res.status(201).json({
            message:"author created successfully",author
        })

    } catch (error) {
        res.status(500).json({
            message:error.message
        })
    }
}

//get authors
const getAll=async (req,res)=>{
    try {
        const author=await model.getAuthor()

        res.status(200).json({
            author
        })

    } catch (error) {
        res.status(500).json({
            message:error.message
        })
    }
}

//update author
const updateAuthor=async (req,res)=>{
    try {
        const {name,bio,profile}=req.body

    const author=await model.update(req.params.id,{name,bio,profile})

    if(!author)
    {
        return res.status(404).json({
            message:"author not found"
        })
    }
    res.status(200).json({
        message:"author updated successfully",
        author
    })
    } catch (error) {
        return res.status(500).json({
            message:error.message
        })
    }
}

//delete author

const removeAuthor=async (req,res)=>{
    try {
        const author =await model.deleteAuthor(req.params.id)

        if(!author)
        {
            return res.status(404).json({
                message:"author not found"
            })
        }
        res.status(200).json({
            message:"author deleted successfully"
        })
    } catch (error) {
        res.status(500).json({
            message:error.message
        })
    }
}

module.exports={addAuthor,getAll,updateAuthor,removeAuthor}