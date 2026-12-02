import {useEffect,useState} from "react";
import {Link} from "react-router-dom";
import api from "../services/api";
import "./css/Home.css";

const Home=()=>{
    const [blogList,setBlogList]=useState([]);
    const [popularList,setPopularList]=useState([]);
    const [categoryList,setCategoryList]=useState([]);
    const [loading,setLoading]=useState(true);

    const backendUrl=import.meta.env.VITE_API_URL
        ? import.meta.env.VITE_API_URL.replace(/\/api\/?$/,"")
        : "http://localhost:5000";

    useEffect(()=>{
        getBlogs();
        getPopularBlogs();
        getCategories();
    },[]);

    const getBlogs=async()=>{
        try{
            const res=await api.get("/blogs");
            setBlogList(res.data.blogs || []);
        }
        catch(error){
            console.log(error);
        }
        finally{
            setLoading(false);
        }
    };

    const getPopularBlogs=async()=>{
        try{
            const res=await api.get("/blogs",{
                params:{sort:"views",limit:3}
            });
            setPopularList(res.data.blogs || []);
        }
        catch(error){
            console.log(error);
        }
    };

    const getCategories=async()=>{
        try{
            const res=await api.get("/categories");
            setCategoryList(res.data.categories || []);
        }
        catch(error){
            console.log(error);
        }
    };

    const getImageUrl=(img)=>{
        if(!img){
            return "";
        }
        if(img.startsWith("http")){
            return img;
        }
        if(img.startsWith("/")){
            return `${backendUrl}${img}`;
        }
        return `${backendUrl}/uploads/${img}`;
    };

    const formatDate=(date)=>{
        if(!date){
            return "";
        }
        return new Date(date).toLocaleDateString("en-IN",{
            day:"numeric",
            month:"short",
            year:"numeric"
        });
    };

    const BlogCard=({blog})=>{
        const imageUrl=getImageUrl(blog.featuredImage);

        return(
            <div className="blog-card">
                <div className="blog-image">
                    {imageUrl && (
                        <img src={imageUrl} alt={blog.title} loading="lazy"/>
                    )}
                </div>

                <div className="blog-info">
                    <div className="blog-card-top">
                        <span>{blog.category?.name}</span>
                        <small>{formatDate(blog.createdAt)}</small>
                    </div>
                    <h3>{blog.title}</h3>
                    <p>{blog.description}</p>

                    <div className="blog-author">
                        <span>{blog.author?.name}</span>
                        <Link to={`/blog/${blog.slug}`}>Read More</Link>
                    </div>
                </div>
            </div>
        );
    };

    const featuredBlogs=blogList.filter((blog)=>blog.isFeatured);
    const latestBlogs=blogList.slice(0,3);

    return(
        <div className="home">

            <section className="hero">
                <h1>Welcome to Tech Insights</h1>
                <p>
                    Explore the latest technologies,
                    programming tutorials and industry updates.
                </p>
                <Link to="/blogs" className="explore-btn">
                    Explore Blogs
                </Link>
            </section>

            {categoryList.length>0 && (
                <section className="home-categories">
                    <h2>Categories</h2>
                    <div className="category-pills">
                        {categoryList.map((category)=>(
                            <Link
                                key={category._id}
                                to={`/blogs?category=${category._id}`}
                                className="category-pill"
                            >
                                {category.name}
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            <section className="featured-blogs">
                <h2>Featured Blogs</h2>

                {loading ? (
                    <p>Loading blogs...</p>
                ):featuredBlogs.length===0 ? (
                    <p>No featured blogs available.</p>
                ):(
                    <div className="blog-container">
                        {featuredBlogs.map((blog)=>(
                            <BlogCard key={blog._id} blog={blog}/>
                        ))}
                    </div>
                )}
            </section>

            <section className="latest-blogs">
                <h2>Latest Blogs</h2>

                {loading ? (
                    <p>Loading blogs...</p>
                ):latestBlogs.length===0 ? (
                    <p>No blogs available.</p>
                ):(
                    <div className="blog-container">
                        {latestBlogs.map((blog)=>(
                            <BlogCard key={blog._id} blog={blog}/>
                        ))}
                    </div>
                )}
            </section>

            <section className="popular-blogs">
                <h2>Popular Blogs</h2>

                {loading ? (
                    <p>Loading blogs...</p>
                ):popularList.length===0 ? (
                    <p>No popular blogs available.</p>
                ):(
                    <div className="blog-container">
                        {popularList.map((blog)=>(
                            <BlogCard key={blog._id} blog={blog}/>
                        ))}
                    </div>
                )}
            </section>

        </div>
    );
};

export default Home;
