import {
  ArrowDown,
  Award,
  BookOpen,
  Briefcase,
  GraduationCap,
  Leaf,
  Map,
  Users,
  Wifi,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { BrowserRouter } from "react-router-dom";
import { ChatWidget } from "./components/ChatWidget";


const quickStats = [
  ["15", "Total courses taught"],
  ["90%+", "Eligible placed (2024-25)"],
  ["1986", "Established"],
  ["Dwarahat", "Uttarakhand"],
];

function Home() {
  const [scrolled, setScrolled] = useState(false);
  const featuresRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrolled(window.scrollY > 50);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="page-container">
      <nav className={`navbar ${scrolled ? "scrolled" : ""}`}>
        <a className="logo" href="#home" aria-label="BTKIT home">
          <img className="logo-image" src="/btkit-logo.png" alt="BTKIT logo" fetchPriority="high" />
          <span className="logo-text">BTKIT</span>
        </a>
        <ul className="nav-links">
          <li>
            <a href="#home">Home</a>
          </li>
          <li>
            <a href="#features">Features</a>
          </li>
          <li>
            <a href="#faq">FAQ</a>
          </li>
          <li>
            <a className="btn-nav" href="#faq">
              Admissions
            </a>
          </li>
        </ul>
      </nav>

      <header id="home" className="hero">
        <div className="hero-background" />
        <div className="hero-content">
          <img className="hero-logo" src="/btkit-logo.png" alt="BTKIT emblem" fetchPriority="high" />
          <p className="hero-subtitle">Est. 1986 - Dwarahat, Uttarakhand</p>
          <h1 className="hero-title">Bipin Tripathi Kumaon Institute of Technology</h1>
          <p className="hero-motto">
            Excellence in engineering education, admissions support, and campus life.
          </p>
          <div className="hero-actions">
            <button
              className="btn-portals"
              onClick={() => featuresRef.current?.scrollIntoView({ behavior: "smooth" })}
              type="button"
            >
              <span>Explore Features</span>
              <ArrowDown size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="stats-band" aria-label="BTKIT highlights">
          {quickStats.map(([value, label]) => (
            <div className="stat-item" key={label}>
              <strong>{value}</strong>
              <span>{label}</span>
            </div>
          ))}
        </section>

        <section id="features" ref={featuresRef} className="section portal-section">
          <div className="container-full">
            <div className="portal-header">
              <span className="section-tag">Why Choose Us</span>
              <div className="header-content">
                <h2 className="section-title">Campus Features</h2>
                <p className="section-description">
                  Experience a holistic environment with state-of-the-art facilities and dedicated mentors.
                </p>
              </div>
            </div>
            <div className="portal-grid">
              <article className="profile-card card-1">
                <span className="portal-avatar">
                  <BookOpen size={34} aria-hidden="true" />
                </span>
                <span className="profile-info">
                  <span className="profile-title">Central Library</span>
                  <span className="profile-bio">Over 45,000 volumes with extensive IEEE digital access.</span>
                </span>
              </article>
              <article className="profile-card card-2">
                <span className="portal-avatar">
                  <Map size={34} aria-hidden="true" />
                </span>
                <span className="profile-info">
                  <span className="profile-title">155 Acre Campus</span>
                  <span className="profile-bio">Peaceful, massive environment nestled safely in the Dwarahat hills.</span>
                </span>
              </article>
              <article className="profile-card card-3">
                <span className="portal-avatar">
                  <Wifi size={34} aria-hidden="true" />
                </span>
                <span className="profile-info">
                  <span className="profile-title">Wi-Fi Enabled</span>
                  <span className="profile-bio">High-speed internet access across all hostels and academic blocks.</span>
                </span>
              </article>
              <article className="profile-card card-4">
                <span className="portal-avatar">
                  <Users size={34} aria-hidden="true" />
                </span>
                <span className="profile-info">
                  <span className="profile-title">Great Teachers</span>
                  <span className="profile-bio">Expert faculty guiding students to master technical wisdom.</span>
                </span>
              </article>
              <article className="profile-card card-5">
                <span className="portal-avatar">
                  <Leaf size={34} aria-hidden="true" />
                </span>
                <span className="profile-info">
                  <span className="profile-title">Clean Environment</span>
                  <span className="profile-bio">Sustainable, pristine, and extremely clean campus life.</span>
                </span>
              </article>
            </div>
          </div>
        </section>

        <section id="stats" className="section about">
          <div className="container-full">
            <div className="section-header">
              <span className="section-tag">At a Glance</span>
              <h2 className="section-title">Our Community</h2>
            </div>
            <div className="about-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
              <article className="about-card" style={{ textAlign: 'center', padding: '2.5rem 1.5rem', transition: 'transform 0.3s ease', cursor: 'default' }} onMouseOver={e => e.currentTarget.style.transform = 'translateY(-10px)'} onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}>
                <Users className="icon" size={48} aria-hidden="true" style={{ margin: '0 auto 1.5rem', color: 'var(--primary)' }} />
                <h3 style={{ fontSize: '3rem', color: 'var(--ink)', marginBottom: '0.5rem' }}>2,000+</h3>
                <p style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--muted)' }}>Students Enrolled</p>
              </article>
              <article className="about-card" style={{ textAlign: 'center', padding: '2.5rem 1.5rem', transition: 'transform 0.3s ease', cursor: 'default' }} onMouseOver={e => e.currentTarget.style.transform = 'translateY(-10px)'} onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}>
                <Award className="icon" size={48} aria-hidden="true" style={{ margin: '0 auto 1.5rem', color: 'var(--primary)' }} />
                <h3 style={{ fontSize: '3rem', color: 'var(--ink)', marginBottom: '0.5rem' }}>100+</h3>
                <p style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--muted)' }}>Expert Faculty Members</p>
              </article>
              <article className="about-card" style={{ textAlign: 'center', padding: '2.5rem 1.5rem', transition: 'transform 0.3s ease', cursor: 'default' }} onMouseOver={e => e.currentTarget.style.transform = 'translateY(-10px)'} onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}>
                <Briefcase className="icon" size={48} aria-hidden="true" style={{ margin: '0 auto 1.5rem', color: 'var(--primary)' }} />
                <h3 style={{ fontSize: '3rem', color: 'var(--ink)', marginBottom: '0.5rem' }}>150+</h3>
                <p style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--muted)' }}>Active College Employees</p>
              </article>
              <article className="about-card" style={{ textAlign: 'center', padding: '2.5rem 1.5rem', transition: 'transform 0.3s ease', cursor: 'default' }} onMouseOver={e => e.currentTarget.style.transform = 'translateY(-10px)'} onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}>
                <GraduationCap className="icon" size={48} aria-hidden="true" style={{ margin: '0 auto 1.5rem', color: 'var(--primary)' }} />
                <h3 style={{ fontSize: '3rem', color: 'var(--ink)', marginBottom: '0.5rem' }}>5,000+</h3>
                <p style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--muted)' }}>Global Alumni Network</p>
              </article>
            </div>
          </div>
        </section>

        <section id="faq" className="section portal-section" style={{ background: 'var(--surface)', color: 'var(--text)' }}>
          <style>{`
            details {
              transition: all 0.3s ease-in-out;
            }
            details[open] {
              box-shadow: 0 4px 20px rgba(0,0,0,0.08);
              transform: translateY(-2px);
            }
            details summary {
              transition: color 0.2s ease;
            }
            details:hover summary {
              color: var(--primary);
            }
            details[open] summary ~ * {
              animation: slideDown 0.3s ease-in-out;
            }
            @keyframes slideDown {
              0% { opacity: 0; transform: translateY(-10px); }
              100% { opacity: 1; transform: translateY(0); }
            }
          `}</style>
          <div className="container-full">
            <div className="section-header">
              <span className="section-tag" style={{ background: 'var(--ink)' }}>Helpdesk</span>
              <h2 className="section-title" style={{ color: 'var(--ink)' }}>Frequently Asked Questions</h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <details style={{ background: 'var(--paper)', padding: '1.5rem', borderRadius: '8px', border: '1px solid var(--line)', cursor: 'pointer' }}>
                <summary style={{ fontWeight: 800, fontSize: '1.2rem', outline: 'none' }}>What are the B.Tech branches available?</summary>
                <ul style={{ marginTop: '1rem', color: 'var(--muted)', lineHeight: '1.6', paddingLeft: '1.5rem', listStyleType: 'disc' }}>
                  <li>Computer Science & Engineering (CSE)</li>
                  <li>Electronics & Communication Engineering (ECE)</li>
                  <li>Mechanical Engineering</li>
                  <li>Civil Engineering</li>
                  <li>Electrical Engineering</li>
                  <li>Biotechnology</li>
                  <li>Chemical Engineering</li>
                </ul>
              </details>
              <details style={{ background: 'var(--paper)', padding: '1.5rem', borderRadius: '8px', border: '1px solid var(--line)', cursor: 'pointer' }}>
                <summary style={{ fontWeight: 800, fontSize: '1.2rem', outline: 'none' }}>How is the placement scenario?</summary>
                <ul style={{ marginTop: '1rem', color: 'var(--muted)', lineHeight: '1.6', paddingLeft: '1.5rem', listStyleType: 'disc' }}>
                  <li>More than 90% of eligible students placed as per 2024-25 official data.</li>
                  <li>Packages range from 2.3 LPA to 11.5 LPA.</li>
                  <li>Highest package in 2024 was 11.5 LPA offered by BEL.</li>
                  <li>Top recruiters include BEL, TCS, Wipro, Infosys, and HCL.</li>
                </ul>
              </details>
              <details style={{ background: 'var(--paper)', padding: '1.5rem', borderRadius: '8px', border: '1px solid var(--line)', cursor: 'pointer' }}>
                <summary style={{ fontWeight: 800, fontSize: '1.2rem', outline: 'none' }}>What is the admission procedure?</summary>
                <ul style={{ marginTop: '1rem', color: 'var(--muted)', lineHeight: '1.6', paddingLeft: '1.5rem', listStyleType: 'disc' }}>
                  <li>Admissions are routed through centralized state counseling via UTU.</li>
                  <li>B.Tech admission is based on a valid JEE Main score.</li>
                  <li>MCA admission requires a valid UKSEE score.</li>
                  <li>M.Tech programs require valid GATE scores.</li>
                </ul>
              </details>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container-full" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
          <p>© {new Date().getFullYear()} Bipin Tripathi Kumaon Institute of Technology.</p>
          <p style={{ fontSize: '0.85rem', color: 'var(--muted)', fontWeight: 600 }}>Crafted by <span style={{ color: 'var(--primary)', fontWeight: 800 }}>Dev Sharma</span></p>
        </div>
      </footer>

      <ChatWidget />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Home />
    </BrowserRouter>
  );
}
