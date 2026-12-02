const express=require("express");
const router=express.Router();

const {getSitemap}=require("../controllers/seo");

router.get("/sitemap.xml",getSitemap);

router.get("/robots.txt",(req,res)=>{
    const robots=`
User-agent: *
Allow: /

Sitemap: http://localhost:5000/sitemap.xml
    `;

    res.type("text/plain");
    return res.status(200).send(robots);
});

module.exports=router;