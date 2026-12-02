
import {useEffect,useState} from "react";
import api from "../services/api";
import "./css/ManageCategories.css";

const ManageCategories=()=>{
    const [categoryList,setCategoryList]=useState([]);
    const [name,setName]=useState("");
    const [description,setDescription]=useState("");
    const [editId,setEditId]=useState(null);
    const [loading,setLoading]=useState(false);
    const [error,setError]=useState("");

    useEffect(()=>{
        getCategories();
    },[]);

    const getCategories=async()=>{
        try{
            const res=await api.get("/categories");
            setCategoryList(res.data.categories || []);
        }
        catch(error){
            console.log(error);
        }
    };

    const handleSubmit=async(e)=>{
        e.preventDefault();
        setError("");

        try{
            setLoading(true);

            const token=localStorage.getItem("token");
            const config={
                headers:{
                    Authorization:`Bearer ${token}`
                }
            };

            const categoryData={name,description};

            if(editId){
                await api.put(`/categories/${editId}`,categoryData,config);
                alert("Category updated successfully!");
            }
            else{
                await api.post("/categories",categoryData,config);
                alert("Category added successfully!");
            }

            setName("");
            setDescription("");
            setEditId(null);
            getCategories();
        }
        catch(error){
            setError(error.response?.data?.message || "Unable to save category");
        }
        finally{
            setLoading(false);
        }
    };

    const editCategory=(category)=>{
        setEditId(category._id);
        setName(category.name);
        setDescription(category.description || "");
    };

    const deleteCategory=async(id)=>{
        if(!window.confirm("Are you sure you want to delete this category?")){
            return;
        }

        try{
            const token=localStorage.getItem("token");

            await api.delete(`/categories/${id}`,{
                headers:{
                    Authorization:`Bearer ${token}`
                }
            });

            getCategories();
            alert("Category deleted successfully!");
        }
        catch(error){
            alert(error.response?.data?.message || "Unable to delete category");
        }
    };

    const cancelEdit=()=>{
        setEditId(null);
        setName("");
        setDescription("");
        setError("");
    };

    return(
        <div className="manage-categories">

            <div className="category-page-header">
                <h1>Manage Categories</h1>
                <p>Add, edit and manage blog categories.</p>
            </div>

            <form className="category-form" onSubmit={handleSubmit}>
                <h2>{editId ? "Edit Category" : "Add New Category"}</h2>

                <label>Category Name</label>
                <input
                    type="text"
                    placeholder="Enter category name"
                    value={name}
                    onChange={(e)=>setName(e.target.value)}
                    required
                />

                <label>Description</label>
                <textarea
                    placeholder="Enter category description"
                    value={description}
                    onChange={(e)=>setDescription(e.target.value)}
                    rows="3"
                />

                {error && <p className="category-error">{error}</p>}

                <div className="category-form-actions">
                    <button type="submit" disabled={loading}>
                        {loading ? "Saving..." : editId ? "Update Category" : "Add Category"}
                    </button>

                    {editId && (
                        <button type="button" onClick={cancelEdit}>
                            Cancel
                        </button>
                    )}
                </div>
            </form>

            <div className="category-list">
                <h2>All Categories ({categoryList.length})</h2>

                {categoryList.length===0 ? (
                    <p>No categories available.</p>
                ):(
                    <div className="category-table">
                        <table>
                            <thead>
                                <tr>
                                    <th>Category Name</th>
                                    <th>Description</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {categoryList.map((category)=>(
                                    <tr key={category._id}>
                                        <td>{category.name}</td>
                                        <td>{category.description || "N/A"}</td>
                                        <td>
                                            <div className="category-actions">
                                                <button onClick={()=>editCategory(category)}>
                                                    Edit
                                                </button>

                                                <button onClick={()=>deleteCategory(category._id)}>
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

        </div>
    );
};

export default ManageCategories;
