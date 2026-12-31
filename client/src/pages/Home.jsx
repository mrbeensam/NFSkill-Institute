
import "./Home.css";

function Home() {
  return (
    <section className="home-page">
      {/* Hero Section */}
      <section className="hero" id="home">
        <div className="hero-content">
          <span className="hero-tag">
            YOUR FUTURE STARTS HERE
          </span>

          <h1>
            Learn Today.
            <br />
            <span>Lead Tomorrow.</span>
          </h1>

          <p>
            Welcome to NF Skills Institute. Build your knowledge,
            develop practical skills and prepare yourself for
            exciting career opportunities.
          </p>

          <div className="hero-buttons">
            <a href="/#courses" className="primary-btn">
              Explore Courses →
            </a>

            <a href="/#about" className="secondary-btn">
              Discover More
            </a>
          </div>

          <div className="hero-features">
            <span>✓ Practical Learning</span>
            <span>✓ Career Development</span>
          </div>
        </div>

        <div className="hero-image">
          <img
            src="/images/home-int.avif"
            alt="Students learning together"
          />

          <div className="image-label">
            <span>Learn • Grow • Succeed</span>
            <strong>Shape Your Future</strong>
          </div>
        </div>
      </section>
    </section>
  );
}

export default Home;
