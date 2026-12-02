const express=require("express")
const router=express.Router()

const {addBlog,getAll,getAdminAll,getSingleblog,getAdminBlog,updateBlog,removeBlog,uploadImage}=require("../controllers/blog")

const authMiddleware=require("../middleware/auth")
const upload=require("../middleware/upload")


//client routes
router.get("/",getAll)
router.get("/slug/:slug",getSingleblog)

//admin routes
router.post("/upload-image", authMiddleware, upload.single("image"), uploadImage);
router.get("/admin/all", authMiddleware, getAdminAll);
router.get("/admin/:id",authMiddleware,getAdminBlog)

router.post("/",authMiddleware,upload.single("featuredImage"),addBlog)

router.put("/:id",authMiddleware,upload.single("featuredImage"),updateBlog)

router.delete(
    "/:id",
    authMiddleware,
    removeBlog
);


module.exports=router;