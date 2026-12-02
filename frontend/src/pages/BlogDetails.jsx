import {useEffect,useState} from "react";
import {Link,useParams} from "react-router-dom";
import {Helmet} from "react-helmet-async";
import api from "../services/api";
import "./css/BlogDetails.css";

const BlogDetails=()=>{
    const {slug}=useParams();

    const [blog,setBlog]=useState(null);
    const [relatedBlogs,setRelatedBlogs]=useState([]);
    const [previousBlog,setPreviousBlog]=useState(null);
    const [nextBlog,setNextBlog]=useState(null);
    const [copied,setCopied]=useState(false);
    const [loading,setLoading]=useState(true);
    const [error,setError]=useState("");
    const [showAuthor,setShowAuthor]=useState(false);
    const [author,setAuthor]=useState(null);

    const backendUrl=import.meta.env.VITE_API_URL
        ? import.meta.env.VITE_API_URL.replace(/\/api\/?$/,"")
        : "https://blog-website-tle9.onrender.com";

    useEffect(()=>{
        getBlog();
        window.scrollTo({top:0,behavior:"smooth"});
    },[slug]);

    const getBlog=async()=>{
        try{
            setLoading(true);
            setError("");
            setShowAuthor(false);
            setAuthor(null);

            const res=await api.get(`/blogs/slug/${slug}`);
            setBlog(res.data.blog);
            setRelatedBlogs(res.data.relatedBlogs || []);
            setPreviousBlog(res.data.previousBlog || null);
            setNextBlog(res.data.nextBlog || null);
        }
        catch(error){
            console.log(error);
            setError(
                error.response?.data?.message || "Blog not found."
            );
        }
        finally{
            setLoading(false);
        }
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
            month:"long",
            year:"numeric"
        });
    };

    const getHeadingId=(text,index)=>{
        const clean=text.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
        return `${clean || "heading"}-${index}`;
    };

    const getHeadings=(text)=>{
        if(!text){
            return [];
        }
        const lines=text.split(/\r?\n/);
        const list=[];
        let inCode=false;

        lines.forEach((line)=>{
            if(line.trim().startsWith("```")){
                inCode=!inCode;
                return;
            }
            if(inCode){
                return;
            }
            const match=line.trim().match(/^(#{1,3})\s+(.+)$/);
            if(match){
                list.push({
                    id:getHeadingId(match[2],list.length),
                    level:match[1].length,
                    text:match[2].trim()
                });
            }
        });

        return list;
    };

    const getVideoUrl=(url)=>{
        const yt=url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{6,})/);
        if(yt){
            return `https://www.youtube.com/embed/${yt[1]}`;
        }
        const vimeo=url.match(/vimeo\.com\/(\d+)/);
        if(vimeo){
            return `https://player.vimeo.com/video/${vimeo[1]}`;
        }
        return "";
    };

    const renderInline=(text,keyName)=>{
        const parts=[];
        const pattern=/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
        let last=0;
        let match;
        let idx=0;

        while((match=pattern.exec(text))!==null){
            if(match.index>last){
                parts.push(text.slice(last,match.index));
            }
            const val=match[0];
            const key=`${keyName}-${idx++}`;

            if(val.startsWith("`") && val.endsWith("`")){
                parts.push(<code key={key} className="inline-code">{val.slice(1,-1)}</code>);
            }
            else if(val.startsWith("**") && val.endsWith("**")){
                parts.push(<strong key={key}>{val.slice(2,-2)}</strong>);
            }
            else if(val.startsWith("*") && val.endsWith("*")){
                parts.push(<em key={key}>{val.slice(1,-1)}</em>);
            }
            else if(val.startsWith("[")){
                const link=val.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
                if(link){
                    const href=link[2].trim();
                    const allowed=href.startsWith("http://") || href.startsWith("https://") || href.startsWith("/");
                    if(allowed){
                        parts.push(
                            <a key={key} href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
                                {link[1]}
                            </a>
                        );
                    }
                    else{
                        parts.push(val);
                    }
                }
            }
            last=pattern.lastIndex;
        }

        if(last<text.length){
            parts.push(text.slice(last));
        }

        return parts;
    };

    const renderContent=(text)=>{
        if(!text){
            return null;
        }

        const lines=text.split(/\r?\n/);
        const nodes=[];
        let i=0;
        let hIndex=0;

        while(i<lines.length){
            const line=lines[i].trim();

            if(!line){
                i++;
                continue;
            }

            if(line.startsWith("```")){
                const lang=line.slice(3).trim();
                const code=[];
                i++;
                while(i<lines.length && !lines[i].trim().startsWith("```")){
                    code.push(lines[i]);
                    i++;
                }
                i++;
                nodes.push(
                    <div key={`code-${i}`} className="code-box">
                        {lang && <span className="code-lang">{lang}</span>}
                        <pre><code>{code.join("\n")}</code></pre>
                    </div>
                );
                continue;
            }

            const video=line.match(/^@\[video\]\(([^)]+)\)$/);
            if(video){
                const embed=getVideoUrl(video[1].trim());
                nodes.push(
                    <div key={`vid-${i}`} className="content-video">
                        {embed ? (
                            <iframe src={embed} title="Video" allowFullScreen/>
                        ):(
                            <video controls src={getImageUrl(video[1].trim())}/>
                        )}
                    </div>
                );
                i++;
                continue;
            }

            const img=line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
            if(img){
                nodes.push(
                    <figure key={`img-${i}`} className="content-figure">
                        <img src={getImageUrl(img[2].trim())} alt={img[1] || "Blog image"} loading="lazy"/>
                        {img[1] && <figcaption>{img[1]}</figcaption>}
                    </figure>
                );
                i++;
                continue;
            }

            const heading=line.match(/^(#{1,3})\s+(.+)$/);
            if(heading){
                const level=heading[1].length;
                const titleText=heading[2].trim();
                const id=getHeadingId(titleText,hIndex++);
                const Tag=`h${level+1}`;
                nodes.push(
                    <Tag key={`h-${i}`} id={id} className="content-heading">
                        {renderInline(titleText,`h-${i}`)}
                    </Tag>
                );
                i++;
                continue;
            }

            if(line.includes("|") && i+1<lines.length && /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?$/.test(lines[i+1].trim())){
                const getRow=(row)=>row.trim().replace(/^\|/,"").replace(/\|$/,"").split("|").map((c)=>c.trim());
                const headers=getRow(line);
                i+=2;
                const rows=[];
                while(i<lines.length && lines[i].trim().includes("|")){
                    rows.push(getRow(lines[i]));
                    i++;
                }
                nodes.push(
                    <div key={`tbl-${i}`} className="content-table">
                        <table>
                            <thead>
                                <tr>
                                    {headers.map((h,idx)=><th key={idx}>{renderInline(h,`th-${i}-${idx}`)}</th>)}
                                </tr>
                            </thead>
                            <tbody>
                                {rows.map((r,rIdx)=>(
                                    <tr key={rIdx}>
                                        {headers.map((_,cIdx)=><td key={cIdx}>{renderInline(r[cIdx] || "",`td-${i}-${rIdx}-${cIdx}`)}</td>)}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                );
                continue;
            }

            if(line.startsWith("> ")){
                const quote=[];
                while(i<lines.length && lines[i].trim().startsWith("> ")){
                    quote.push(lines[i].trim().slice(2));
                    i++;
                }
                nodes.push(
                    <blockquote key={`bq-${i}`} className="content-quote">
                        {renderInline(quote.join(" "),`bq-${i}`)}
                    </blockquote>
                );
                continue;
            }

            if(/^[-*]\s+/.test(line)){
                const items=[];
                while(i<lines.length && /^[-*]\s+/.test(lines[i].trim())){
                    items.push(lines[i].trim().replace(/^[-*]\s+/,""));
                    i++;
                }
                nodes.push(
                    <ul key={`ul-${i}`} className="content-list">
                        {items.map((item,idx)=><li key={idx}>{renderInline(item,`ul-${i}-${idx}`)}</li>)}
                    </ul>
                );
                continue;
            }

            if(/^\d+\.\s+/.test(line)){
                const items=[];
                while(i<lines.length && /^\d+\.\s+/.test(lines[i].trim())){
                    items.push(lines[i].trim().replace(/^\d+\.\s+/,""));
                    i++;
                }
                nodes.push(
                    <ol key={`ol-${i}`} className="content-list">
                        {items.map((item,idx)=><li key={idx}>{renderInline(item,`ol-${i}-${idx}`)}</li>)}
                    </ol>
                );
                continue;
            }

            const para=[];
            while(
                i<lines.length &&
                lines[i].trim() &&
                !lines[i].trim().startsWith("```") &&
                !lines[i].trim().match(/^#{1,3}\s+/) &&
                !lines[i].trim().startsWith("> ") &&
                !/^[-*]\s+/.test(lines[i].trim()) &&
                !/^\d+\.\s+/.test(lines[i].trim()) &&
                !lines[i].trim().match(/^!\[[^\]]*\]\([^)]+\)$/) &&
                !lines[i].trim().match(/^@\[video\]\([^)]+\)$/)
            ){
                para.push(lines[i].trim());
                i++;
            }
            nodes.push(
                <p key={`p-${i}`} className="content-para">
                    {renderInline(para.join(" "),`p-${i}`)}
                </p>
            );
        }

        return nodes;
    };

    const copyLink=()=>{
        navigator.clipboard?.writeText(window.location.href);
        setCopied(true);
        setTimeout(()=>setCopied(false),2000);
    };

    const openAuthor=async()=>{
        if(!blog?.author?.name){
            return;
        }

        setAuthor(blog.author);
        setShowAuthor(true);

        if(!blog.author.bio && blog.author._id){
            try{
                const res=await api.get("/authors");
                const list=res.data.author || [];
                const found=list.find((item)=>item._id===blog.author._id);
                if(found){
                    setAuthor(found);
                }
            }
            catch(err){
                console.log(err);
            }
        }
    };

    if(loading){
        return(
            <div className="blog-details-page">
                <p className="loading">Loading blog...</p>
            </div>
        );
    }

    if(error || !blog){
        return(
            <div className="blog-details-page">
                <div className="blog-details-container">
                    <h2>{error || "Blog not found."}</h2>
                    <Link to="/blogs" className="back-link">Back</Link>
                </div>
            </div>
        );
    }

    const imageUrl=getImageUrl(blog.featuredImage);
    const headings=getHeadings(blog.content);
    const currentUrl=typeof window!=="undefined" ? window.location.href : "";
    const shareTitle=encodeURIComponent(blog.title);
    const shareUrl=encodeURIComponent(currentUrl);

    const schemaData={
        "@context":"https://schema.org",
        "@type":"BlogPosting",
        headline:blog.seoTitle || blog.title,
        description:blog.metaDescription || blog.description,
        image:imageUrl ? [imageUrl] : undefined,
        datePublished:blog.createdAt,
        dateModified:blog.updatedAt || blog.createdAt,
        author:{
            "@type":"Person",
            name:blog.author?.name || "Tech Insights"
        },
        publisher:{
            "@type":"Organization",
            name:"Tech Insights"
        },
        mainEntityOfPage:currentUrl
    };

    return(
        <div className="blog-details-page">

            <Helmet>
                <title>
                    {blog.seoTitle || blog.title} | Tech Insights
                </title>

                <meta
                    name="description"
                    content={blog.metaDescription || blog.description}
                />

                <meta
                    property="og:title"
                    content={blog.seoTitle || blog.title}
                />

                <meta
                    property="og:description"
                    content={blog.metaDescription || blog.description}
                />

                <meta
                    property="og:type"
                    content="article"
                />

                {currentUrl && (
                    <meta
                        property="og:url"
                        content={currentUrl}
                    />
                )}

                {imageUrl && (
                    <meta
                        property="og:image"
                        content={imageUrl}
                    />
                )}

                <script type="application/ld+json">
                    {JSON.stringify(schemaData)}
                </script>
            </Helmet>

            <div className="blog-details-container">

                <Link to="/blogs" className="back-link">
                    Back
                </Link>

                <div className="blog-details-header">

                    <span className="blog-category">
                        {blog.category?.name}
                    </span>

                    <h1>{blog.title}</h1>

                    <p className="blog-description">
                        {blog.description}
                    </p>

                    <div className="blog-meta">

                        <span className="author-name" onClick={openAuthor}>
                            By {blog.author?.name}
                        </span>

                        <span>
                            {formatDate(blog.createdAt)}
                        </span>

                    </div>

                </div>

                {imageUrl && (
                    <div className="blog-details-image">
                        <img
                            src={imageUrl}
                            alt={blog.title}
                        />
                    </div>
                )}

                {headings.length>=2 && (
                    <div className="toc-box">
                        <h3>Table of Contents</h3>
                        <ul>
                            {headings.map((item)=>(
                                <li key={item.id} className={`toc-level-${item.level}`}>
                                    <a href={`#${item.id}`}>{item.text}</a>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                <div className="blog-content">
                    {renderContent(blog.content)}
                </div>

                {blog.tags && blog.tags.length>0 && (
                    <div className="blog-tags">

                        <h3>Tags</h3>

                        <div className="tags-list">
                            {blog.tags.map((tag,index)=>(
                                <span key={index}>
                                    {tag}
                                </span>
                            ))}
                        </div>

                    </div>
                )}

                <div className="blog-share">
                    <h3>Share this article</h3>
                    <div className="share-buttons">
                        <a
                            href={`https://twitter.com/intent/tweet?text=${shareTitle}&url=${shareUrl}`}
                            target="_blank"
                            rel="noreferrer"
                        >
                            Twitter
                        </a>
                        <a
                            href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`}
                            target="_blank"
                            rel="noreferrer"
                        >
                            LinkedIn
                        </a>
                        <a
                            href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`}
                            target="_blank"
                            rel="noreferrer"
                        >
                            Facebook
                        </a>
                        <a
                            href={`https://api.whatsapp.com/send?text=${shareTitle}%20${shareUrl}`}
                            target="_blank"
                            rel="noreferrer"
                        >
                            WhatsApp
                        </a>
                        <button type="button" onClick={copyLink}>
                            {copied ? "Copied!" : "Copy Link"}
                        </button>
                    </div>
                </div>

                {(previousBlog || nextBlog) && (
                    <div className="blog-prev-next">
                        <div className="prev-blog">
                            {previousBlog && (
                                <Link to={`/blog/${previousBlog.slug}`}>
                                    <small>← Previous Article</small>
                                    <span>{previousBlog.title}</span>
                                </Link>
                            )}
                        </div>

                        <div className="next-blog">
                            {nextBlog && (
                                <Link to={`/blog/${nextBlog.slug}`}>
                                    <small>Next Article</small>
                                    <span>{nextBlog.title}</span>
                                </Link>
                            )}
                        </div>
                    </div>
                )}

            </div>

            {relatedBlogs.length>0 && (
                <section className="related-blogs">
                    <h2>Related Articles</h2>
                    <div className="related-blogs-grid">
                        {relatedBlogs.map((item)=>{
                            const relImg=getImageUrl(item.featuredImage);
                            return(
                                <div className="related-card" key={item._id}>
                                    <div className="related-image">
                                        {relImg && (
                                            <img src={relImg} alt={item.title} loading="lazy"/>
                                        )}
                                    </div>
                                    <div className="related-info">
                                        <span>{item.category?.name}</span>
                                        <h3>{item.title}</h3>
                                        <p>{item.description}</p>
                                        <div className="related-footer">
                                            <small>{formatDate(item.createdAt)}</small>
                                            <Link to={`/blog/${item.slug}`}>Read More</Link>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>
            )}

            {showAuthor && author && (
                <div className="author-overlay" onClick={()=>setShowAuthor(false)}>
                    <div className="author-card" onClick={(e)=>e.stopPropagation()}>
                        <button className="close-btn" onClick={()=>setShowAuthor(false)}>
                            ×
                        </button>

                        <div className="author-top">
                            {author.profile ? (
                                <img
                                    src={getImageUrl(author.profile)}
                                    alt={author.name}
                                    className="author-img"
                                />
                            ):(
                                <div className="author-avatar">
                                    {author.name?.charAt(0).toUpperCase()}
                                </div>
                            )}

                            <div>
                                <span className="author-tag">Author</span>
                                <h3>{author.name}</h3>
                            </div>
                        </div>

                        <p className="author-bio">
                            {author.bio || "No bio available."}
                        </p>
                    </div>
                </div>
            )}

        </div>
    );
};

export default BlogDetails;
