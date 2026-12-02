const express=require("express")
const router=express.Router()

const {addCategory,getAll,updateCategory,removeCategory}=require("../controllers/category")

const authMiddleware=require("../middleware/auth")

//client 
router.get("/",getAll)

//admin
router.post("/",authMiddleware,addCategory)
router.put("/:id",authMiddleware,updateCategory)
router.delete("/:id",authMiddleware,removeCategory)

module.exports=router;