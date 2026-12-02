
import {Routes,Route} from "react-router-dom";
import {Helmet} from "react-helmet-async";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import BlogList from "./pages/BlogList";
import BlogDetails from "./pages/BlogDetails";
import CategoryList from "./pages/CategoryList";
import About from "./pages/About";

import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import AdminBlogs from "./pages/AdminBlogs";
import AddBlog from "./pages/AddBlog";
import EditBlog from "./pages/EditBlog";
import ManageCategories from "./pages/ManageCategories";
import ManageAuthors from "./pages/ManageAuthors";

function App(){
    const gaId=import.meta.env.VITE_GA_MEASUREMENT_ID;
    const gscToken=import.meta.env.VITE_GSC_VERIFICATION;

    return(
        <div className="app-layout">
            <Helmet>
                <title>Tech Insights | Technology Blog</title>
                {gscToken && (
                    <meta name="google-site-verification" content={gscToken}/>
                )}
                {gaId && (
                    <script
                        async
                        src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
                    />
                )}
                {gaId && (
                    <script>{`
                        window.dataLayer = window.dataLayer || [];
                        function gtag(){dataLayer.push(arguments);}
                        gtag('js', new Date());
                        gtag('config', '${gaId}');
                    `}</script>
                )}
            </Helmet>
            <Navbar/>

            <main className="main-content">
                <Routes>

                    {/* Public Routes */}
                    <Route path="/" element={<Home/>}/>
                    <Route path="/blogs" element={<BlogList/>}/>
                    <Route path="/blog/:slug" element={<BlogDetails/>}/>
                    <Route path="/categories" element={<CategoryList/>}/>
                    <Route path="/about" element={<About/>}/>

                    {/* Admin Login */}
                    <Route path="/login" element={<AdminLogin/>}/>

                    {/* Protected Admin Routes */}
                    <Route element={<ProtectedRoute/>}>
                        <Route path="/admin/dashboard" element={<AdminDashboard/>}/>
                        <Route path="/admin/blogs" element={<AdminBlogs/>}/>
                        <Route path="/admin/blogs/add" element={<AddBlog/>}/>
                        <Route path="/admin/blogs/edit/:id" element={<EditBlog/>}/>
                        <Route path="/admin/categories" element={<ManageCategories/>}/>
                        <Route path="/admin/authors" element={<ManageAuthors/>}/>
                    </Route>

                </Routes>
            </main>

            <Footer/>
        </div>
    );
}

export default App;
