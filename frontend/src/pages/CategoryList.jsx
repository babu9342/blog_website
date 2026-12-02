
import {useEffect,useState} from "react";
import {Link} from "react-router-dom";
import api from "../services/api";
import "./css/CategoryList.css";

const CategoryList=()=>{
    const [categoryList,setCategoryList]=useState([]);

    useEffect(()=>{
        getCategories();
    },[]);

    const getCategories=async()=>{
        try{
            const res=await api.get("/categories");
            setCategoryList(res.data.categories);
        }
        catch(error){
            console.log(error);
        }
    };

    return(
        <div className="categories-page">
            <div className="categories-header">
                <h1>Categories</h1>
                <p>Explore blogs by category.</p>
            </div>

            <div className="category-container">
                {categoryList.map((category)=>(
                    <div className="category-card" key={category._id}>
                        <div className="category-info">
                            <h3>{category.name}</h3>
                            <p>{category.description || "Explore articles in this category."}</p>
                            <Link to={`/blogs?category=${category._id}`}>
                                View Blogs
                            </Link>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CategoryList;
