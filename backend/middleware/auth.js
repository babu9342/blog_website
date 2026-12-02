const jwt=require("jsonwebtoken")

const authMiddleware=(req,res,next)=>{
    try {
        const token=req.get("Authorization");

        if(!token || !token.startsWith("Bearer "))
        {
            return res.status(401).json({
                message:"access denied"
            })
        }

        const actualToken=token.split(" ")[1]

        const decoded=jwt.verify(actualToken,process.env.JWT_SECRET)
        req.adminId=decoded.id;
       

        next();
    } catch (error) {
        return res.status(401).json({
            Message:"Invalid token"
        })
    }
}

module.exports=authMiddleware;