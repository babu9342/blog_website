const path=require("path")
const model=require("../models/blog")
const imageModel=require("../models/image")

const storeUploadedFile=async (file)=>{
    const ext=path.extname(file.originalname).toLowerCase();
    const filename=`${Date.now()}-${Math.round(Math.random()*1E9)}${ext}`;

    await imageModel.saveImage({
        filename,
        contentType:file.mimetype,
        data:file.buffer
    });

    return `/uploads/${filename}`;
};

const createSlug=(title)=>{
    return title.toLowerCase()
    .trim().replace(/[^a-z0-9]+/g,"-")
    .replace(/^-|-$/g,"")
}

//create blog
const addBlog=async (req,res)=>{
    try {
        const {title,slug:customSlug,description,content,category,author,tags,status,isFeatured,seoTitle,metaDescription,scheduledAt}=req.body

        if(!title || !description || !content || !category || !author)
        {
            return res.status(400).json({
                message:"fill all the required fields"
            })
        }
        let blogStatus = status || "draft";
        let scheduleDate = null;

        if(scheduledAt)
        {
            scheduleDate = new Date(scheduledAt);

            if(isNaN(scheduleDate.getTime()))
            {
                return res.status(400).json({
                    message:"Invalid scheduled date"
                })
            }

            if(scheduleDate <= new Date())
            {
                return res.status(400).json({
                    message:"Scheduled date must be in the future"
                })
            }

            blogStatus = "scheduled";
        }

        const slug=createSlug(customSlug && customSlug.trim() ? customSlug : title);

        if(!slug){
            return res.status(400).json({
                message:"Invalid URL slug"
            })
        }

        const existing=await model.getBySlug(slug)

        if(existing)
        {
            return res.status(400).json({
                message:"blog title or slug already exists"
            })
        }

        const featuredImagePath=req.file
            ? await storeUploadedFile(req.file)
            : "";

        const blog=await model.createBlog({
            title,slug,description,content,
            featuredImage:featuredImagePath,
            category,author,
            tags:tags?JSON.parse(tags):[],
            status:blogStatus,
            isFeatured:isFeatured === "true" || isFeatured === true,
            seoTitle,
            metaDescription,
            scheduledAt:scheduledAt||null
        })

        res.status(201).json({
            message:"blog created successfully",
            blog
        })
    } catch (error) {
        res.status(500).json({
            message:error.message
        })
    }
}

//get all blogs
//search + filter + pagination

const getAll=async (req,res)=>{
    try {
        const{search,category,featured,sort,page=1,limit=6,}=req.query

        const filter={status:"published"}

        if(category)
        {
            filter.category=category
        }


          if (featured === "true") {
            filter.isFeatured = true;
        }

        if(search)
        {
            filter.$or=[
                {
                    title:{
                        $regex:search,
                        $options:"i"
                    }
                },
                {
                    description:{
                        $regex:search,
                        $options:"i"
                    }
                },
                {
                    tags:{
                        $regex:search,
                        $options:"i"
                    }
                }
            ]
        }

//pagination

const currentpage=Math.max(1,parseInt(page) || 1)
const pageLimit=Math.min(50,Math.max(1,parseInt(limit) || 6))

const skip=(currentpage-1)*pageLimit

const sortOption = sort === "views"
            ? { views: -1 }
            : { createdAt: -1 };

const blogs=await model.getBlog(
    filter,pageLimit,skip,sortOption
)

const total=await model.count(filter)

res.status(200).json({
    blogs,currentpage,
    totalPages:Math.ceil(total/pageLimit),
    total
})
    } catch (error) {
        res.status(500).json({
            message:error.message
        })
    }
}

//get single blog by slug
const getSingleblog=async (req,res)=>{
    try {
        const blog=await model.getBySlug(req.params.slug)

        if(!blog || blog.status !== "published")
        {
            return res.status(404).json({
                message:"blog not found"
            })
        }

        await model.increase(blog._id)

         const [relatedBlogs, previousBlog, nextBlog] =
            await Promise.all([
                model.getRelatedBlogs(blog.category._id, blog._id),
                model.getPreviousBlog(blog.createdAt),
                model.getNextBlog(blog.createdAt)
            ]);

        res.status(200).json({
            blog,
            relatedBlogs,
            previousBlog,
            nextBlog
        })
    } catch (error) {
        res.status(500).json({
            message:error.message
        })
    }
}


//get blog by id for admin

const getAdminBlog=async (req,res)=>{
    try {
        const blog=await model.getById(req.params.id)

        if(!blog)
        {
            return res.status(404).json({
                message:"blog not found"
            })
        }

        res.status(200).json({
            blog
        })
    } catch (error) {
        res.status(500).json({
            message:error.message
        })
    }
}


const getAdminAll = async (req, res) => {
    try {
        const {
            search,
            category,
            status,
            page = 1,
            limit = 10
        } = req.query;

        const filter = {};

        if (status) {
            filter.status = status;
        }

        if (category) {
            filter.category = category;
        }

        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } },
                { tags: { $regex: search, $options: "i" } }
            ];
        }

        const currentpage = Math.max(1, parseInt(page) || 1);
        const pageLimit = Math.min(50, Math.max(1, parseInt(limit) || 10));
        const skip = (currentpage - 1) * pageLimit;

        const blogs = await model.getBlog(
            filter,
            pageLimit,
            skip,
            { createdAt: -1 }
        );

        const total = await model.count(filter);

        return res.status(200).json({
            blogs,
            currentpage,
            totalPages: Math.ceil(total / pageLimit),
            total
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};



//update blog
//update blog
const updateBlog = async (req, res) => {
    try {
        const {
            title,
            slug: customSlug,
            description,
            content,
            category,
            author,
            tags,
            status,
            isFeatured,
            seoTitle,
            metaDescription,
            scheduledAt
        } = req.body;

        // Only update fields sent by the user
        const updateData = {};

        if (title !== undefined) {
            updateData.title = title;
        }

        if (customSlug !== undefined && customSlug.trim()) {
            updateData.slug = createSlug(customSlug);
        } else if (title !== undefined && customSlug === undefined) {
            updateData.slug = createSlug(title);
        }

        if (updateData.slug !== undefined) {
            if (!updateData.slug) {
                return res.status(400).json({
                    message: "Invalid URL slug"
                });
            }

            const existingBlog = await model.getBySlug(updateData.slug);

            if (
                existingBlog &&
                existingBlog._id.toString() !== req.params.id
            ) {
                return res.status(400).json({
                    message: "blog title or slug already exists"
                });
            }
        }

        if (description !== undefined) {
            updateData.description = description;
        }

        if (content !== undefined) {
            updateData.content = content;
        }

        if (category !== undefined) {
            updateData.category = category;
        }

        if (author !== undefined) {
            updateData.author = author;
        }

        if (tags !== undefined) {
            updateData.tags = Array.isArray(tags)
                ? tags
                : JSON.parse(tags);
        }

        if (status !== undefined) {
            updateData.status = status;
        }

        if (isFeatured !== undefined) {
            updateData.isFeatured =
                isFeatured === "true" || isFeatured === true;
        }

        if (seoTitle !== undefined) {
            updateData.seoTitle = seoTitle;
        }

        if (metaDescription !== undefined) {
            updateData.metaDescription = metaDescription;
        }

        // Schedule date update
        if (scheduledAt !== undefined) {

            if (!scheduledAt) {
                updateData.scheduledAt = null;
            } else {
                const scheduleDate = new Date(scheduledAt);

                if (isNaN(scheduleDate.getTime())) {
                    return res.status(400).json({
                        message: "Invalid scheduled date"
                    });
                }

                if (scheduleDate <= new Date()) {
                    return res.status(400).json({
                        message: "Scheduled date must be in the future"
                    });
                }

                updateData.scheduledAt = scheduleDate;
                updateData.status = "scheduled";
            }
        }

        if (req.file) {
            updateData.featuredImage = await storeUploadedFile(req.file);
        }

        const blog = await model.updateBlog(
            req.params.id,
            updateData
        );

        if (!blog) {
            return res.status(404).json({
                message: "blog not found"
            });
        }

        return res.status(200).json({
            message: "blog updated successfully",
            blog
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

//delete blog
const removeBlog=async (req,res)=>{
    try {
        const blog=await model.deleteBlog(req.params.id)

        if(!blog)
        {
            return res.status(404).json({
                message:"blog not found"
            })
        }

        res.status(200).json({
            message:"blog deleted successfullly"
        })
    } catch (error) {
        res.status(500).json({
            message:error.message
        })
    }
}

const uploadImage=async (req,res)=>{
    try{
        if(!req.file){
            return res.status(400).json({
                message:"Please select an image"
            });
        }

        const url=await storeUploadedFile(req.file);

        return res.status(201).json({
            url
        });
    }catch(error){
        return res.status(500).json({
            message:error.message
        });
    }
};

module.exports={addBlog,getAll,getAdminAll,getSingleblog,getAdminBlog,updateBlog,removeBlog,uploadImage}