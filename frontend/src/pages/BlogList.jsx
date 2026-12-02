import {useEffect,useState} from "react";
import {Link,useSearchParams} from "react-router-dom";
import api from "../services/api";
import "./css/BlogList.css";

const BlogList=()=>{
    const [blogList,setBlogList]=useState([]);
    const [categoryList,setCategoryList]=useState([]);
    const [search,setSearch]=useState("");
    const [selectedCategory,setSelectedCategory]=useState("");
    const [page,setPage]=useState(1);
    const [totalPages,setTotalPages]=useState(1);
    const [loading,setLoading]=useState(true);

    const [searchParams,setSearchParams]=useSearchParams();

    const backendUrl=import.meta.env.VITE_API_URL
        ? import.meta.env.VITE_API_URL.replace(/\/api\/?$/,"")
        : "https://blog-website-tle9.onrender.com";

    useEffect(()=>{
        getCategories();
    },[]);

    useEffect(()=>{
        const category=searchParams.get("category") || "";
        const keyword=searchParams.get("search") || "";
        const currentPage=parseInt(searchParams.get("page")) || 1;

        setSelectedCategory(category);
        setSearch(keyword);
        setPage(currentPage);
    },[searchParams]);

    useEffect(()=>{
        getBlogs();
    },[search,selectedCategory,page]);

    const getBlogs=async()=>{
        try{
            setLoading(true);
            const res=await api.get("/blogs",{
                params:{
                    search,
                    category:selectedCategory,
                    page,
                    limit:6
                }
            });
            setBlogList(res.data.blogs || []);
            setTotalPages(res.data.totalPages || 1);
        }
        catch(error){
            console.log(error);
        }
        finally{
            setLoading(false);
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

    const changeCategory=(value)=>{
        setSelectedCategory(value);
        setPage(1);

        const params=new URLSearchParams(searchParams);

        if(value){
            params.set("category",value);
        }
        else{
            params.delete("category");
        }
        params.delete("page");

        setSearchParams(params);
    };

    const handleSearch=(value)=>{
        setSearch(value);
        setPage(1);

        const params=new URLSearchParams(searchParams);

        if(value){
            params.set("search",value);
        }
        else{
            params.delete("search");
        }
        params.delete("page");

        setSearchParams(params);
    };

    const changePage=(newPage)=>{
        setPage(newPage);

        const params=new URLSearchParams(searchParams);

        if(newPage>1){
            params.set("page",newPage);
        }
        else{
            params.delete("page");
        }

        setSearchParams(params);
        window.scrollTo({top:0,behavior:"smooth"});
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

    return(
        <div className="blogs-page">

            <div className="blogs-header">
                <h1>All Blogs</h1>
                <p>Explore our latest technology articles.</p>
            </div>

            <div className="blogs-controls">
                <div className="blogs-search">
                    <input
                        type="text"
                        placeholder="Search blogs..."
                        value={search}
                        onChange={(e)=>handleSearch(e.target.value)}
                    />
                </div>

                <div className="category-filter">
                    <select
                        value={selectedCategory}
                        onChange={(e)=>changeCategory(e.target.value)}
                    >
                        <option value="">All Categories</option>

                        {categoryList.map((category)=>(
                            <option key={category._id} value={category._id}>
                                {category.name}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {loading ? (
                <p className="loading">Loading blogs...</p>
            ):blogList.length===0 ? (
                <p className="no-blogs">No blogs found.</p>
            ):(
                <>
                    <div className="blog-container">

                        {blogList.map((blog)=>{
                            const imageUrl=getImageUrl(blog.featuredImage);

                            return(
                                <div className="blog-card" key={blog._id}>

                                    <div className="blog-image">
                                        {imageUrl && (
                                            <img
                                                src={imageUrl}
                                                alt={blog.title}
                                                loading="lazy"
                                            />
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

                                            <Link to={`/blog/${blog.slug}`}>
                                                Read More →
                                            </Link>
                                        </div>
                                    </div>

                                </div>
                            );
                        })}

                    </div>

                    {totalPages>1 && (
                        <div className="blogs-pagination">
                            <button
                                disabled={page<=1}
                                onClick={()=>changePage(page-1)}
                            >
                                Previous
                            </button>

                            <span>Page {page} of {totalPages}</span>

                            <button
                                disabled={page>=totalPages}
                                onClick={()=>changePage(page+1)}
                            >
                                Next
                            </button>
                        </div>
                    )}
                </>
            )}

        </div>
    );
};

export default BlogList;
