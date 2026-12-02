import {useEffect,useRef,useState} from "react";
import {useNavigate,useParams} from "react-router-dom";
import api from "../services/api";
import "./css/AddBlog.css";

const EditBlog=()=>{
    const {id}=useParams();
    const navigate=useNavigate();
    const contentRef=useRef(null);
    const imageInputRef=useRef(null);

    const [categoryList,setCategoryList]=useState([]);
    const [authorList,setAuthorList]=useState([]);

    const [title,setTitle]=useState("");
    const [slug,setSlug]=useState("");
    const [description,setDescription]=useState("");
    const [content,setContent]=useState("");
    const [category,setCategory]=useState("");
    const [author,setAuthor]=useState("");
    const [tags,setTags]=useState("");
    const [status,setStatus]=useState("draft");
    const [isFeatured,setIsFeatured]=useState(false);
    const [featuredImage,setFeaturedImage]=useState(null);
    const [oldImage,setOldImage]=useState("");
    const [seoTitle,setSeoTitle]=useState("");
    const [metaDescription,setMetaDescription]=useState("");
    const [scheduledAt,setScheduledAt]=useState("");

    const [uploading,setUploading]=useState(false);
    const [loading,setLoading]=useState(true);
    const [saving,setSaving]=useState(false);
    const [error,setError]=useState("");

    const backendUrl=import.meta.env.VITE_API_URL
        ? import.meta.env.VITE_API_URL.replace(/\/api\/?$/,"")
        : "https://blog-website-tle9.onrender.com";

    useEffect(()=>{
        getBlog();
        getCategories();
        getAuthors();
    },[id]);

    const getBlog=async()=>{
        try{
            const token=localStorage.getItem("token");

            const res=await api.get(`/blogs/admin/${id}`,{
                headers:{
                    Authorization:`Bearer ${token}`
                }
            });

            const blog=res.data.blog;

            setTitle(blog.title || "");
            setSlug(blog.slug || "");
            setDescription(blog.description || "");
            setContent(blog.content || "");
            setCategory(blog.category?._id || blog.category || "");
            setAuthor(blog.author?._id || blog.author || "");
            setTags(Array.isArray(blog.tags) ? blog.tags.join(", ") : "");
            setStatus(blog.status || "draft");
            setIsFeatured(blog.isFeatured || false);
            setOldImage(blog.featuredImage || "");
            setSeoTitle(blog.seoTitle || "");
            setMetaDescription(blog.metaDescription || "");

            if(blog.scheduledAt){
                const date=new Date(blog.scheduledAt);
                const localDate=new Date(
                    date.getTime()-date.getTimezoneOffset()*60000
                );

                setScheduledAt(localDate.toISOString().slice(0,16));
            }
        }
        catch(error){
            console.log(error);
            setError(error.response?.data?.message || "Unable to load blog");
        }
        finally{
            setLoading(false);
        }
    };

    const getCategories=async()=>{
        try{
            const res=await api.get("/categories");
            setCategoryList(
                Array.isArray(res.data.categories) ? res.data.categories : []
            );
        }
        catch(error){
            console.log(error);
        }
    };

    const getAuthors=async()=>{
        try{
            const res=await api.get("/authors");
            setAuthorList(
                Array.isArray(res.data.author) ? res.data.author : []
            );
        }
        catch(error){
            console.log(error);
        }
    };

    const insertText=(snippet)=>{
        const el=contentRef.current;
        if(!el){
            setContent((prev)=>(prev ? `${prev}\n${snippet}` : snippet));
            return;
        }
        const start=el.selectionStart ?? content.length;
        const end=el.selectionEnd ?? content.length;
        const nextText=content.slice(0,start)+snippet+content.slice(end);
        setContent(nextText);
    };

    const uploadContentImage=async(e)=>{
        const file=e.target.files?.[0];
        if(!file){
            return;
        }

        try{
            setUploading(true);
            const formData=new FormData();
            formData.append("image",file);

            const token=localStorage.getItem("token");
            const res=await api.post("/blogs/upload-image",formData,{
                headers:{
                    Authorization:`Bearer ${token}`
                }
            });

            if(res.data?.url){
                insertText(`\n![Image](${res.data.url})\n`);
            }
        }
        catch(error){
            alert(error.response?.data?.message || "Image upload failed");
        }
        finally{
            setUploading(false);
            e.target.value="";
        }
    };

    const handleSubmit=async(e)=>{
        e.preventDefault();
        setError("");

        if(status==="scheduled" && !scheduledAt){
            setError("Please select a scheduled date and time.");
            return;
        }

        try{
            setSaving(true);

            const formData=new FormData();

            formData.append("title",title);
            if(slug.trim()){
                formData.append("slug",slug.trim());
            }
            formData.append("description",description);
            formData.append("content",content);
            formData.append("category",category);
            formData.append("author",author);

            const tagList=tags
                .split(",")
                .map(tag=>tag.trim())
                .filter(tag=>tag);

            formData.append("tags",JSON.stringify(tagList));
            formData.append("status",status);
            formData.append("isFeatured",isFeatured);
            formData.append("seoTitle",seoTitle);
            formData.append("metaDescription",metaDescription);

            formData.append(
                "scheduledAt",
                status==="scheduled" ? scheduledAt : ""
            );

            if(featuredImage){
                formData.append("featuredImage",featuredImage);
            }

            const token=localStorage.getItem("token");

            await api.put(`/blogs/${id}`,formData,{
                headers:{
                    Authorization:`Bearer ${token}`
                }
            });

            alert("Blog updated successfully!");
            navigate("/admin/blogs");
        }
        catch(error){
            console.log(error);
            setError(
                error.response?.data?.message || "Unable to update blog"
            );
        }
        finally{
            setSaving(false);
        }
    };

    if(loading){
        return <p className="loading">Loading blog...</p>;
    }

    if(error && !title){
        return <p className="add-blog-error">{error}</p>;
    }

    const oldImageUrl=oldImage.startsWith("http")
        ? oldImage
        : oldImage.startsWith("/")
            ? `${backendUrl}${oldImage}`
            : `${backendUrl}/uploads/${oldImage}`;

    return(
        <div className="add-blog-page">

            <div className="add-blog-header">
                <h1>Edit Blog</h1>
                <p>Update your existing blog article.</p>
            </div>

            <form className="add-blog-form" onSubmit={handleSubmit}>

                <label>Blog Title</label>
                <input
                    type="text"
                    value={title}
                    onChange={(e)=>setTitle(e.target.value)}
                    required
                />

                <label>URL Slug</label>
                <input
                    type="text"
                    value={slug}
                    onChange={(e)=>setSlug(e.target.value)}
                    placeholder="custom-url-slug"
                />

                <label>Description</label>
                <textarea
                    value={description}
                    onChange={(e)=>setDescription(e.target.value)}
                    rows="3"
                    required
                />

                <label>Blog Content</label>
                <div className="editor-toolbar">
                    <button type="button" onClick={()=>insertText("\n## Heading\n")}>H2</button>
                    <button type="button" onClick={()=>insertText("\n### Subheading\n")}>H3</button>
                    <button type="button" onClick={()=>insertText("**bold text**")}>Bold</button>
                    <button type="button" onClick={()=>insertText("[link text](https://example.com)")}>Link</button>
                    <button type="button" onClick={()=>insertText("\n```js\nconsole.log('Hello');\n```\n")}>Code</button>
                    <button type="button" onClick={()=>insertText("\n| Column 1 | Column 2 |\n| --- | --- |\n| Value 1 | Value 2 |\n")}>Table</button>
                    <button type="button" onClick={()=>insertText("\n@[video](https://www.youtube.com/watch?v=VIDEO_ID)\n")}>Video</button>
                    <button type="button" disabled={uploading} onClick={()=>imageInputRef.current?.click()}>
                        {uploading ? "Uploading..." : "Insert Image"}
                    </button>
                    <input
                        ref={imageInputRef}
                        type="file"
                        accept="image/*"
                        style={{display:"none"}}
                        onChange={uploadContentImage}
                    />
                </div>
                <textarea
                    ref={contentRef}
                    value={content}
                    onChange={(e)=>setContent(e.target.value)}
                    rows="10"
                    required
                />

                <label>Category</label>
                <select
                    value={category}
                    onChange={(e)=>setCategory(e.target.value)}
                    required
                >
                    <option value="">Select Category</option>

                    {categoryList.map((item)=>(
                        <option key={item._id} value={item._id}>
                            {item.name}
                        </option>
                    ))}
                </select>

                <label>Author</label>
                <select
                    value={author}
                    onChange={(e)=>setAuthor(e.target.value)}
                    required
                >
                    <option value="">Select Author</option>

                    {authorList.map((item)=>(
                        <option key={item._id} value={item._id}>
                            {item.name}
                        </option>
                    ))}
                </select>

                <label>Tags</label>
                <input
                    type="text"
                    value={tags}
                    onChange={(e)=>setTags(e.target.value)}
                    placeholder="Java, React, MERN"
                />

                {oldImage && (
                    <>
                        <label>Current Featured Image</label>
                        <img
                            src={oldImageUrl}
                            alt={title}
                            style={{
                                width:"200px",
                                display:"block",
                                marginBottom:"15px",
                                borderRadius:"6px"
                            }}
                        />
                    </>
                )}

                <label>Change Featured Image</label>
                <input
                    type="file"
                    accept="image/*"
                    onChange={(e)=>setFeaturedImage(e.target.files[0] || null)}
                />

                <label>Blog Status</label>
                <select
                    value={status}
                    onChange={(e)=>setStatus(e.target.value)}
                >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="scheduled">Scheduled</option>
                </select>

                {status==="scheduled" && (
                    <>
                        <label>Schedule Date and Time</label>
                        <input
                            type="datetime-local"
                            value={scheduledAt}
                            onChange={(e)=>setScheduledAt(e.target.value)}
                            required
                        />
                    </>
                )}

                <div className="featured-option">
                    <input
                        type="checkbox"
                        id="featured"
                        checked={isFeatured}
                        onChange={(e)=>setIsFeatured(e.target.checked)}
                    />

                    <label htmlFor="featured">
                        Mark as Featured Blog
                    </label>
                </div>

                <h2>SEO Details</h2>

                <label>SEO Title</label>
                <input
                    type="text"
                    value={seoTitle}
                    onChange={(e)=>setSeoTitle(e.target.value)}
                />

                <label>Meta Description</label>
                <textarea
                    value={metaDescription}
                    onChange={(e)=>setMetaDescription(e.target.value)}
                    rows="3"
                />

                {error && (
                    <p className="add-blog-error">{error}</p>
                )}

                <div className="add-blog-actions">

                    <button
                        type="button"
                        onClick={()=>navigate("/admin/blogs")}
                    >
                        Cancel
                    </button>

                    <button type="submit" disabled={saving}>
                        {saving ? "Updating..." : "Update Blog"}
                    </button>

                </div>

            </form>
        </div>
    );
};

export default EditBlog;
