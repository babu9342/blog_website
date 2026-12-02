
import {useEffect,useState} from "react";
import {useNavigate} from "react-router-dom";
import api from "../services/api";
import "./css/AdminDashboard.css";

const AdminDashboard=()=>{
    const navigate=useNavigate();

    const [totalBlogs,setTotalBlogs]=useState(0);
    const [publishedBlogs,setPublishedBlogs]=useState(0);
    const [draftBlogs,setDraftBlogs]=useState(0);
    const [scheduledBlogs,setScheduledBlogs]=useState(0);

    useEffect(()=>{
        getBlogCounts();
    },[]);

    const getBlogCounts=async()=>{
        try{
            const token=localStorage.getItem("token");

            const config={
                headers:{
                    Authorization:`Bearer ${token}`
                },
                params:{
                    limit:1
                }
            };

            const total=await api.get("/blogs/admin/all",config);

            const published=await api.get("/blogs/admin/all",{
                ...config,
                params:{limit:1,status:"published"}
            });

            const draft=await api.get("/blogs/admin/all",{
                ...config,
                params:{limit:1,status:"draft"}
            });

            const scheduled=await api.get("/blogs/admin/all",{
                ...config,
                params:{limit:1,status:"scheduled"}
            });

            setTotalBlogs(total.data.total);
            setPublishedBlogs(published.data.total);
            setDraftBlogs(draft.data.total);
            setScheduledBlogs(scheduled.data.total);
        }
        catch(error){
            console.log(error);
        }
    };

    const handleLogout=()=>{
        localStorage.removeItem("token");
        navigate("/login");
    };

    return(
        <div className="admin-dashboard">

            <div className="dashboard-header">
                <div>
                    <h1>Admin Dashboard</h1>
                    <p>Welcome to Tech Insights Admin Panel</p>
                </div>

                <button onClick={handleLogout}>Logout</button>
            </div>

            <div className="dashboard-content">
                <h2>Dashboard Overview</h2>

                <div className="dashboard-cards">

                    <div className="dashboard-card">
                        <h3>Total Blogs</h3>
                        <h2>{totalBlogs}</h2>
                        <p>Manage all your blog posts.</p>

                        <button onClick={()=>navigate("/admin/blogs")}>
                            View Blogs
                        </button>
                    </div>

                    <div className="dashboard-card">
                        <h3>Published Blogs</h3>
                        <h2>{publishedBlogs}</h2>
                        <p>Currently published articles.</p>

                        <button onClick={()=>navigate("/admin/blogs")}>
                            View Published
                        </button>
                    </div>

                    <div className="dashboard-card">
                        <h3>Draft Blogs</h3>
                        <h2>{draftBlogs}</h2>
                        <p>Saved draft articles.</p>

                        <button onClick={()=>navigate("/admin/blogs")}>
                            View Drafts
                        </button>
                    </div>

                    <div className="dashboard-card">
                        <h3>Scheduled Blogs</h3>
                        <h2>{scheduledBlogs}</h2>
                        <p>Upcoming scheduled articles.</p>

                        <button onClick={()=>navigate("/admin/blogs")}>
                            View Scheduled
                        </button>
                    </div>

                    <div className="dashboard-card">
                        <h3>Categories</h3>
                        <p>Organize blogs by categories.</p>

                        <button onClick={()=>navigate("/admin/categories")}>
                            Manage Categories
                        </button>
                    </div>

                    <div className="dashboard-card">
                        <h3>Authors</h3>
                        <p>Manage blog authors and their profiles.</p>

                        <button onClick={()=>navigate("/admin/authors")}>
                            Manage Authors
                        </button>
                    </div>

                </div>
            </div>

        </div>
    );
};

export default AdminDashboard;
