
import {useEffect,useState} from "react";
import api from "../services/api";
import "./css/ManageAuthors.css";

const ManageAuthors=()=>{
    const [authorList,setAuthorList]=useState([]);
    const [name,setName]=useState("");
    const [bio,setBio]=useState("");
    const [profile,setProfile]=useState("");
    const [editId,setEditId]=useState(null);
    const [loading,setLoading]=useState(false);
    const [error,setError]=useState("");

    useEffect(()=>{
        getAuthors();
    },[]);

    const getAuthors=async()=>{
        try{
            const res=await api.get("/authors");
            setAuthorList(res.data.author || []);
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

            const authorData={
                name,
                bio,
                profile
            };

            if(editId){
                await api.put(`/authors/${editId}`,authorData,config);
                alert("Author updated successfully!");
            }
            else{
                await api.post("/authors",authorData,config);
                alert("Author added successfully!");
            }

            cancelEdit();
            getAuthors();
        }
        catch(error){
            setError(error.response?.data?.message || "Unable to save author");
        }
        finally{
            setLoading(false);
        }
    };

    const editAuthor=(author)=>{
        setEditId(author._id);
        setName(author.name);
        setBio(author.bio || "");
        setProfile(author.profile || "");
    };

    const deleteAuthor=async(id)=>{
        if(!window.confirm("Are you sure you want to delete this author?")){
            return;
        }

        try{
            const token=localStorage.getItem("token");

            await api.delete(`/authors/${id}`,{
                headers:{
                    Authorization:`Bearer ${token}`
                }
            });

            getAuthors();
            alert("Author deleted successfully!");
        }
        catch(error){
            alert(error.response?.data?.message || "Unable to delete author");
        }
    };

    const cancelEdit=()=>{
        setEditId(null);
        setName("");
        setBio("");
        setProfile("");
        setError("");
    };

    return(
        <div className="manage-authors">

            <div className="author-page-header">
                <h1>Manage Authors</h1>
                <p>Add, edit and manage blog authors.</p>
            </div>

            <form className="author-form" onSubmit={handleSubmit}>
                <h2>{editId ? "Edit Author" : "Add New Author"}</h2>

                <label>Author Name</label>
                <input
                    type="text"
                    placeholder="Enter author name"
                    value={name}
                    onChange={(e)=>setName(e.target.value)}
                    required
                />

                <label>Bio</label>
                <textarea
                    placeholder="Enter author bio"
                    value={bio}
                    onChange={(e)=>setBio(e.target.value)}
                    rows="3"
                />

                <label>Profile Image URL</label>
                <input
                    type="text"
                    placeholder="Enter profile image URL"
                    value={profile}
                    onChange={(e)=>setProfile(e.target.value)}
                />

                {error && <p className="author-error">{error}</p>}

                <div className="author-form-actions">
                    <button type="submit" disabled={loading}>
                        {loading ? "Saving..." : editId ? "Update Author" : "Add Author"}
                    </button>

                    {editId && (
                        <button type="button" onClick={cancelEdit}>
                            Cancel
                        </button>
                    )}
                </div>
            </form>

            <div className="author-list">
                <h2>All Authors ({authorList.length})</h2>

                {authorList.length===0 ? (
                    <p>No authors available.</p>
                ):(
                    <div className="author-table">
                        <table>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Bio</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {authorList.map((author)=>(
                                    <tr key={author._id}>
                                        <td>{author.name}</td>
                                        <td>{author.bio || "N/A"}</td>
                                        <td>
                                            <div className="author-actions">
                                                <button onClick={()=>editAuthor(author)}>
                                                    Edit
                                                </button>

                                                <button onClick={()=>deleteAuthor(author._id)}>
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

export default ManageAuthors;
