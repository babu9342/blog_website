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
        : "https://blog-website-tle9.onrender.com";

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
                        <span className="blog-badge">{blog.category?.name}</span>
                        <small>{formatDate(blog.createdAt)}</small>
                    </div>
                    <h3>{blog.title}</h3>
                    <p>{blog.description}</p>

                    <div className="blog-author">
                        <span>{blog.author?.name}</span>
                        <Link to={`/blog/${blog.slug}`}>Read More →</Link>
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
                <div className="hero-content">
                    <span className="hero-tag">Technology Blog &amp; Tutorials</span>
                    <h1>Welcome to Tech Insights</h1>
                    <p>
                        Explore the latest technologies, programming tutorials,
                        cloud engineering guides, and industry updates.
                    </p>
                    <div className="hero-actions">
                        <Link to="/blogs" className="explore-btn">
                            Explore Blogs
                        </Link>
                        <Link to="/categories" className="secondary-btn">
                            Browse Categories
                        </Link>
                    </div>
                </div>
            </section>

            {categoryList.length>0 && (
                <section className="home-categories">
                    <div className="section-header">
                        <h2>Explore by Category</h2>
                        <Link to="/categories">All Categories →</Link>
                    </div>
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
                <div className="section-header">
                    <h2>Featured Blogs</h2>
                    <Link to="/blogs">View All →</Link>
                </div>

                {loading ? (
                    <p className="empty-state">Loading blogs...</p>
                ):featuredBlogs.length===0 ? (
                    <p className="empty-state">No featured blogs available yet.</p>
                ):(
                    <div className="blog-container">
                        {featuredBlogs.map((blog)=>(
                            <BlogCard key={blog._id} blog={blog}/>
                        ))}
                    </div>
                )}
            </section>

            <section className="latest-blogs">
                <div className="section-header">
                    <h2>Latest Blogs</h2>
                    <Link to="/blogs">View All →</Link>
                </div>

                {loading ? (
                    <p className="empty-state">Loading blogs...</p>
                ):latestBlogs.length===0 ? (
                    <p className="empty-state">No blogs published yet.</p>
                ):(
                    <div className="blog-container">
                        {latestBlogs.map((blog)=>(
                            <BlogCard key={blog._id} blog={blog}/>
                        ))}
                    </div>
                )}
            </section>

            <section className="popular-blogs">
                <div className="section-header">
                    <h2>Popular Blogs</h2>
                    <Link to="/blogs">View All →</Link>
                </div>

                {loading ? (
                    <p className="empty-state">Loading blogs...</p>
                ):popularList.length===0 ? (
                    <p className="empty-state">No popular blogs available yet.</p>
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
