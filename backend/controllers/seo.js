const model=require("../models/blog");

const getSitemap=async (req,res)=>{
    try{
        const blogs=await model.getSitemap();

        if(!process.env.SITE_URL){
            return res.status(500).json({
                message:"SITE_URL is not configured"
            });
        }

        const siteURL=process.env.SITE_URL.replace(/\/$/,"");

        const urls=blogs.map((blog)=>{
            return `
                <url>
                    <loc>${siteURL}/blog/${blog.slug}</loc>
                    <lastmod>${new Date(blog.updatedAt).toISOString()}</lastmod>
                </url>
            `;
        }).join("");

        const sitemap=`<?xml version="1.0" encoding="UTF-8"?>
        <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
            ${urls}
        </urlset>`;

        res.header("Content-Type","application/xml");

        return res.status(200).send(sitemap);

    }catch(error){
        return res.status(500).json({
            message:error.message
        });
    }
};

module.exports={getSitemap};