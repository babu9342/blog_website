
import {Link,useNavigate} from "react-router-dom";
import {useEffect,useState} from "react";
import "./css/Navbar.css";

const Navbar=()=>{
    const navigate=useNavigate();

    const [token,setToken]=useState(localStorage.getItem("token"));
    const [search,setSearch]=useState("");

    useEffect(()=>{
        const updateToken=()=>{
            setToken(localStorage.getItem("token"));
        };

        window.addEventListener("storage",updateToken);

        return()=>{
            window.removeEventListener("storage",updateToken);
        };
    },[]);

    const handleLogout=()=>{
        localStorage.removeItem("token");
        setToken(null);
        navigate("/login");
    };

    const handleSearch=(e)=>{
        if(e.key==="Enter" && search.trim()){
            navigate(`/blogs?search=${encodeURIComponent(search.trim())}`);
            setSearch("");
        }
    };

    return(
        <nav className="navbar">
            <div className="nav-container">

                <Link to="/" className="logo">
                    Tech Insights
                </Link>

                <div className="nav-links">
                    <Link to="/">Home</Link>
                    <Link to="/blogs">Blogs</Link>
                    <Link to="/categories">Categories</Link>
                    <Link to="/about">About</Link>
                </div>

                <div className="nav-actions">

                    <input
                        type="text"
                        placeholder="Search blogs..."
                        value={search}
                        onChange={(e)=>setSearch(e.target.value)}
                        onKeyDown={handleSearch}
                    />

                    {token ? (
                        <>
                            <Link to="/admin/dashboard" className="login-btn">
                                Dashboard
                            </Link>

                            <button onClick={handleLogout} className="logout-btn">
                                Logout
                            </button>
                        </>
                    ):(
                        <Link to="/login" className="login-btn">
                            Admin Login
                        </Link>
                    )}

                </div>

            </div>
        </nav>
    );
};

export default Navbar;
