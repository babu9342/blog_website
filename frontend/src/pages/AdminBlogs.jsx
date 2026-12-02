
import {useEffect,useState} from "react";
import {Link} from "react-router-dom";
import api from "../services/api";
import "./css/AdminBlogs.css";

const AdminBlogs=()=>{
    const [blogList,setBlogList]=useState([]);
    const [search,setSearch]=useState("");
    const [status,setStatus]=useState("");
    const [page,setPage]=useState(1);
    const [totalPages,setTotalPages]=useState(1);
    const [loading,setLoading]=useState(true);
    const [error,setError]=useState("");

    useEffect(()=>{
        getBlogs();
    },[search,status,page]);

    const getBlogs=async()=>{
        try{
            setLoading(true);
            setError("");

            const token=localStorage.getItem("token");

            const res=await api.get("/blogs/admin/all",{
                headers:{
                    Authorization:`Bearer ${token}`
                },
                params:{
                    search,
                    status,
                    page,
                    limit:10
                }
            });

            setBlogList(res.data.blogs || []);
            setTotalPages(res.data.totalPages || 1);
        }
        catch(error){
            setError(error.response?.data?.message || "Unable to load blogs");
        }
        finally{
            setLoading(false);
        }
    };

    const deleteBlog=async(id)=>{
        if(!window.confirm("Are you sure you want to delete this blog?")){
            return;
        }

        try{
            const token=localStorage.getItem("token");

            await api.delete(`/blogs/${id}`,{
                headers:{
                    Authorization:`Bearer ${token}`
                }
            });

            getBlogs();
        }
        catch(error){
            alert(error.response?.data?.message || "Unable to delete blog");
        }
    };

    return(
        <div className="admin-blogs">

            <div className="admin-blogs-header">
                <div>
                    <h1>Manage Blogs</h1>
                    <p>Create, edit and manage your blog posts.</p>
                </div>

                <Link to="/admin/blogs/add" className="add-blog-btn">
                    + Add New Blog
                </Link>
            </div>

            <div className="admin-blog-filters">

                <input
                    type="text"
                    placeholder="Search blogs..."
                    value={search}
                    onChange={(e)=>{
                        setSearch(e.target.value);
                        setPage(1);
                    }}
                />

                <select
                    value={status}
                    onChange={(e)=>{
                        setStatus(e.target.value);
                        setPage(1);
                    }}
                >
                    <option value="">All Status</option>
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="scheduled">Scheduled</option>
                </select>

            </div>

            {loading ? (
                <p className="loading">Loading blogs...</p>
            ):error ? (
                <p className="admin-error">{error}</p>
            ):blogList.length===0 ? (
                <p className="no-blogs">No blogs found.</p>
            ):(
                <>
                    <div className="admin-blog-table">

                        <table>
                            <thead>
                                <tr>
                                    <th>Title</th>
                                    <th>Category</th>
                                    <th>Author</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {blogList.map((blog)=>(
                                    <tr key={blog._id}>
                                        <td>{blog.title}</td>
                                        <td>{blog.category?.name || "N/A"}</td>
                                        <td>{blog.author?.name || "N/A"}</td>
                                        <td>
                                            <span className={`blog-status ${blog.status}`}>
                                                {blog.status}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="admin-blog-actions">
                                                <Link to={`/admin/blogs/edit/${blog._id}`}>
                                                    Edit
                                                </Link>

                                                <button onClick={()=>deleteBlog(blog._id)}>
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                    </div>

                    <div className="admin-pagination">
                        <button
                            disabled={page===1}
                            onClick={()=>setPage(page-1)}
                        >
                            Previous
                        </button>

                        <span>Page {page} of {totalPages}</span>

                        <button
                            disabled={page>=totalPages}
                            onClick={()=>setPage(page+1)}
                        >
                            Next
                        </button>
                    </div>
                </>
            )}

        </div>
    );
};

export default AdminBlogs;
