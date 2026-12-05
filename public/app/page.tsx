
const featuredArticles = [
  {
    category: "ARTIFICIAL INTELLIGENCE",
    title: "How Artificial Intelligence Is Changing the Way We Live and Work",
    description:
      "Explore the technologies, ideas and innovations shaping the future of our everyday lives.",
    image:
      "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200",
    date: "December 2, 2026",
    read: "8 min read",
  },
  {
    category: "DIGITAL SAFETY",
    title: "Simple Ways to Protect Your Digital Identity Online",
    description: "Practical ways to stay safer in an increasingly connected world.",
    image:
      "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=900",
    date: "December 1, 2026",
    read: "6 min read",
  },
  {
    category: "BUSINESS",
    title: "The Digital Tools Helping Small Businesses Grow",
    description: "Discover useful tools that make running a business easier.",
    image:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=900",
    date: "November 30, 2026",
    read: "5 min read",
  },
];

const latestArticles = [
  {
    category: "TECHNOLOGY",
    title: "Technology Trends That Could Shape the Next Decade",
    date: "December 2, 2026",
    read: "7 min read",
    image:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?w=700",
  },
  {
    category: "ARTIFICIAL INTELLIGENCE",
    title: "Useful AI Tools That Can Save You Hours Every Week",
    date: "December 1, 2026",
    read: "5 min read",
    image:
      "https://images.unsplash.com/photo-1676299081847-824916de030a?w=700",
  },
  {
    category: "DIGITAL LIFE",
    title: "How to Build Better Digital Habits in a Connected World",
    date: "November 29, 2026",
    read: "6 min read",
    image:
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=700",
  },
];

const categories = [
  "Technology",
  "Artificial Intelligence",
  "Digital Safety",
  "Business",
  "Digital Life",
  "Innovation",
];

function AdSpace({ label }: { label: string }) {
  return (
    <div className="ad-space">
      <span>ADVERTISEMENT</span>
      <strong>{label}</strong>
      <small>Advertising space reserved for our partners</small>
    </div>
  );
}

export default function Home() {
  return (
    <main>
      <header className="site-header">
        <div className="header-inner">
          <a href="/" className="logo">
            ORVEXA<span>.</span>
          </a>

          <nav className="desktop-nav">
            <a href="/">Home</a>
            <a href="#featured">Featured</a>
            <a href="#latest">Latest articles</a>
            <a href="#categories">Categories</a>
            <a href="#about">About</a>
          </nav>

          <a href="#latest" className="header-button">
            Explore stories <span>↗</span>
          </a>
        </div>
      </header>

      <section className="hero">
        <div className="hero-inner">
          <div className="hero-content">
            <span className="eyebrow">
              INDEPENDENT DIGITAL PUBLICATION
            </span>

            <h1>
              Ideas that move
              <br />
              the world <span>forward.</span>
            </h1>

            <p>
              Discover insights, technology, ideas and opportunities
              shaping the world around us.
            </p>

            <a href="#featured" className="primary-button">
              Discover our stories <span>→</span>
            </a>

            <div className="hero-note">
              <span className="live-dot" />
              Curiosity starts here. Knowledge takes you further.
            </div>
          </div>

          <div className="hero-image">
            <img
              src="https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=1200"
              alt="Modern technology and innovation"
            />
            <div className="image-caption">
              <span>THE FUTURE OF INNOVATION</span>
              <strong>Explore what comes next.</strong>
            </div>
          </div>
        </div>
      </section>

      <div className="category-strip" id="categories">
        <span className="category-label">EXPLORE TOPICS</span>
        {categories.map((category) => (
          <a href="#latest" key={category}>
            {category} <span>↗</span>
          </a>
        ))}
      </div>

      <section className="section featured-section" id="featured">
        <div className="section-heading">
          <div>
            <span className="eyebrow">HANDPICKED FOR YOU</span>
            <h2>Featured stories<span>.</span></h2>
            <p>Ideas and stories worth your attention.</p>
          </div>
          <a href="#latest" className="text-link">
            Explore all stories →
          </a>
        </div>

        <div className="featured-grid">
          {featuredArticles.map((article, index) => (
            <article className="featured-card" key={article.title}>
              <a href="#latest" className="card-image">
                <img src={article.image} alt={article.title} />
                {index === 0 && <span className="featured-tag">EDITOR'S PICK</span>}
              </a>
              <div className="card-content">
                <span className="article-category">{article.category}</span>
                <h3>
                  <a href="#latest">{article.title}</a>
                </h3>
                <p>{article.description}</p>
                <div className="article-meta">
                  <span>{article.date}</span>
                  <span>{article.read}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section advertisement-section">
        <AdSpace label="728 × 90 Banner Advertisement" />
      </section>

      <section className="section latest-section" id="latest">
        <div className="section-heading">
          <div>
            <span className="eyebrow">STAY INFORMED</span>
            <h2>Latest articles<span>.</span></h2>
            <p>Fresh perspectives, useful knowledge and new discoveries.</p>
          </div>
          <a href="#categories" className="text-link">
            Browse topics →
          </a>
        </div>

        <div className="latest-layout">
          <div className="latest-list">
            {latestArticles.map((article) => (
              <article className="latest-card" key={article.title}>
                <a href="#latest" className="latest-image">
                  <img src={article.image} alt={article.title} />
                </a>
                <div className="latest-content">
                  <span className="article-category">{article.category}</span>
                  <h3>
                    <a href="#latest">{article.title}</a>
                  </h3>
                  <div className="article-meta">
                    <span>{article.date}</span>
                    <span>{article.read}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <aside className="sidebar">
            <AdSpace label="Sidebar Advertisement" />

            <div className="sidebar-card">
              <span className="eyebrow">ABOUT ORVEXA</span>
              <h3>Knowledge opens new possibilities.</h3>
              <p>
                We explore the ideas, tools and discoveries that help
                people understand a changing world.
              </p>
              <a href="#about" className="text-link">
                Discover our story →
              </a>
            </div>
          </aside>
        </div>
      </section>

      <section className="newsletter-section">
        <span className="eyebrow">THE ORVEXA NEWSLETTER</span>
        <h2>Stay curious. Stay informed.</h2>
        <p>Discover fresh ideas and interesting stories worth reading.</p>
        <a href="mailto:hello@orvexa.com" className="primary-button">
          Get in touch <span>→</span>
        </a>
      </section>

      <footer className="site-footer" id="about">
        <div className="footer-main">
          <div>
            <a href="/" className="logo footer-logo">
              ORVEXA<span>.</span>
            </a>
            <p>
              Know more. See further.
              <br />
              Ideas, insights and discoveries for a changing world.
            </p>
          </div>

          <div className="footer-links">
            <strong>Explore</strong>
            <a href="#featured">Featured stories</a>
            <a href="#latest">Latest articles</a>
            <a href="#categories">Categories</a>
          </div>

          <div className="footer-links">
            <strong>Information</strong>
            <a href="#about">About us</a>
            <a href="mailto:hello@orvexa.com">Contact</a>
            <a href="/privacy">Privacy policy</a>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 ORVEXA. All rights reserved.</span>
          <span>Know more. See further.</span>
        </div>
      </footer>
    </main>
  );
}
