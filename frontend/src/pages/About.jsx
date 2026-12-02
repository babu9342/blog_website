
import "./css/About.css";

const About=()=>{
    return(
        <div className="about-page">

            <div className="about-header">
                <h1>About Tech Insights</h1>
                <p>
                    Your trusted source for technology knowledge,
                    programming tutorials and latest updates.
                </p>
            </div>

            <div className="about-content">
                <h2>Who We Are</h2>
                <p>
                    Tech Insights is a technology blog website
                    created to share useful information about
                    software development, programming and modern
                    technologies.
                </p>

                <h2>Our Mission</h2>
                <p>
                    Our mission is to make technology knowledge
                    simple and accessible to everyone through
                    informative articles and tutorials.
                </p>

                <h2>What We Cover</h2>
                <ul>
                    <li>Software Development</li>
                    <li>Programming Tutorials</li>
                    <li>Web Development</li>
                    <li>Latest Technology Updates</li>
                </ul>
            </div>

        </div>
    );
};

export default About;
