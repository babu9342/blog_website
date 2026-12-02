
import {useState} from "react";
import {useNavigate} from "react-router-dom";
import api from "../services/api";
import "./css/AdminLogin.css";

const AdminLogin=()=>{
    const [email,setEmail]=useState("");
    const [password,setPassword]=useState("");
    const [loading,setLoading]=useState(false);
    const [error,setError]=useState("");

    const navigate=useNavigate();

    const handleLogin=async(e)=>{
        e.preventDefault();
        setError("");

        try{
            setLoading(true);

            const res=await api.post("/auth/login",{
                email,
                password
            });

            localStorage.setItem("token",res.data.token);

            window.dispatchEvent(new Event("storage"));

            navigate("/admin/dashboard");
        }
        catch(error){
            setError(error.response?.data?.message || "Login failed");
        }
        finally{
            setLoading(false);
        }
    };

    return(
        <div className="login-page">

            <form className="login-form" onSubmit={handleLogin}>

                <h1>Admin Login</h1>
                <p>Login to manage Tech Insights</p>

                <label>Email</label>
                <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e)=>setEmail(e.target.value)}
                    required
                />

                <label>Password</label>
                <input
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e)=>setPassword(e.target.value)}
                    required
                />

                {error && (
                    <p className="login-error">{error}</p>
                )}

                <button type="submit" disabled={loading}>
                    {loading ? "Logging in..." : "Login"}
                </button>

            </form>

        </div>
    );
};

export default AdminLogin;
