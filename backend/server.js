const express=require("express")
const cors=require("cors")
const dotenv=require("dotenv")
const path=require("path")


dotenv.config();

const app=express();

const db=require("./config/db")
const scheduler = require("./jobs/scheduler");
const {seedCategories} = require("./models/category");
const {getImageByName} = require("./models/image");

const allowedOrigins=[
    "http://localhost:5173",
    "https://blog-website-zoho.vercel.app"
];

if(process.env.CLIENT_URL){
    allowedOrigins.push(process.env.CLIENT_URL.replace(/\/$/,""));
}

app.use(cors({
    origin:allowedOrigins
}))
app.use(express.json())
app.use(express.urlencoded({extended:true}))

app.get("/uploads/:filename",async (req,res,next)=>{
    try{
        const image=await getImageByName(req.params.filename);
        if(!image){
            return next();
        }
        res.set("Content-Type",image.contentType);
        res.set("Cache-Control","public, max-age=31536000");
        return res.send(image.data);
    }catch(error){
        return next();
    }
});

app.use(
    "/uploads",
    express.static(path.join(__dirname,"uploads")))

const authRoutes=require("./routes/auth")
const blogRoutes=require("./routes/blog")
const categoryRoutes=require("./routes/category")
const authorRoutes=require("./routes/author")
const seoRoutes = require("./routes/seo");

app.use("/api/auth",authRoutes)
app.use("/api/blogs",blogRoutes)
app.use("/api/categories",categoryRoutes)
app.use("/api/authors",authorRoutes)
app.use("/", seoRoutes);

app.get("/",(req,res)=>{
    res.send("backend is running")
})

app.use((error,req,res,next)=>{
    console.log(error.message)

    res.status(500).json({
        message:error.message
    })
})

const startServer=async ()=>{
    try {
        await db();

        console.log("Database connected successfully");

        await seedCategories();

        scheduler();

        const port=process.env.PORT||5000;

        app.listen(port,"0.0.0.0",()=>{
            console.log(
                `server running on http://localhost:${port}`
            );
        });

    } catch (error) {
        console.log("Server startup error:", error.message);
        process.exit(1);
    }
};

startServer();