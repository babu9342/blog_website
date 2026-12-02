const express=require("express")
const router=express.Router()

const {addAuthor,getAll,updateAuthor,removeAuthor}=require("../controllers/author")

const authMiddleware=require("../middleware/auth")


//client
router.get("/",getAll)

//admin
router.post("/",authMiddleware,addAuthor)
router.put("/:id",authMiddleware,updateAuthor)
router.delete("/:id",authMiddleware,removeAuthor)

module.exports=router;