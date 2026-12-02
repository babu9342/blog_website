import {Link} from "react-router-dom";
import "./css/Footer.css";

const Footer=()=>{
    return(
        <footer className="footer">
            <div className="footer-container">

                <div className="footer-section">
                    <h3>Tech Insights</h3>
                    <p>
                        Your trusted source for technology knowledge,
                        programming tutorials and industry updates.
                    </p>
                </div>

                <div className="footer-section">
                    <h4>Links</h4>
                    <ul>
                        <li><Link to="/">Home</Link></li>
                        <li><Link to="/blogs">Blogs</Link></li>
                        <li><Link to="/categories">Categories</Link></li>
                        <li><Link to="/about">About</Link></li>
                        <li><Link to="/login">Admin Login</Link></li>
                    </ul>
                </div>

                <div className="footer-section">
                    <h4>Follow Us</h4>
                    <div className="footer-social">
                        <a href="https://twitter.com" target="_blank" rel="noreferrer">
                            Twitter
                        </a>
                        <a href="https://linkedin.com" target="_blank" rel="noreferrer">
                            LinkedIn
                        </a>
                        <a href="https://github.com" target="_blank" rel="noreferrer">
                            GitHub
                        </a>
                        <a href="https://youtube.com" target="_blank" rel="noreferrer">
                            YouTube
                        </a>
                    </div>
                </div>

            </div>

            <div className="footer-bottom">
                <p>© {new Date().getFullYear()} Tech Insights. All rights reserved.</p>
            </div>
        </footer>
    );
};

export default Footer;
