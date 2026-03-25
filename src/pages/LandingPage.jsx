import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './LandingPage.css';

const STEPS = [
  {
    icon: '🏟️',
    title: 'Create a Room',
    desc: 'Set up your auction room, share the code with friends, and customize purse, squad size & player pool.',
  },
  {
    icon: '💰',
    title: 'Bid & Strategize',
    desc: 'Go head-to-head in real-time bidding. Outbid rivals, bluff your way to steals, and manage your purse wisely.',
  },
  {
    icon: '🏏',
    title: 'Build Your XI',
    desc: 'Assemble a balanced squad across batsmen, bowlers, all-rounders & keepers — just like a real IPL auction table.',
  },
];

const TESTIMONIALS = [
  "This is the most fun I've had playing cricket fantasy. The auction vibe is unreal!",
  "Bro, my college group played for 3 hours straight. Nostalgia hit different! 🏏",
  "We recreated the actual IPL mega auction at our hostel. Absolutely insane!",
  "Finally a proper auction simulator. No more paper chits and manual tracking!",
  "My friends and I spent ₹200 Cr each and still couldn't get Bumrah. 10/10 experience!",
  "The bidding wars are next level. Almost broke my phone smashing the bid button 😂",
  "Used this for our office cricket league auction. Everyone loved it!",
  "Better than Dream11. This is the real cricket fantasy experience.",
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { user, signInWithGoogle, signOut, loading } = useAuth();
  const [visibleSteps, setVisibleSteps] = useState([]);
  const stepsRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = parseInt(entry.target.dataset.index);
            setVisibleSteps((prev) => [...new Set([...prev, idx])]);
          }
        });
      },
      { threshold: 0.3 }
    );

    const cards = stepsRef.current?.querySelectorAll('.step-card');
    cards?.forEach((card) => observer.observe(card));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="landing">
      {/* Animated BG */}
      <div className="landing-bg">
        <div className="bg-orb bg-orb-1" />
        <div className="bg-orb bg-orb-2" />
        <div className="bg-orb bg-orb-3" />
        <div className="bg-grid" />
      </div>

      {/* Nav with Auth */}
      <nav className="landing-nav">
        <div className="nav-brand">
          <span>🏏</span>
          <span className="nav-logo font-display">IPL AUCTION</span>
        </div>
        <div className="nav-auth">
          {user ? (
            <div className="user-chip">
              <img src={user.avatar} alt={user.name} className="user-chip-avatar" referrerPolicy="no-referrer" />
              <span className="user-chip-name">{user.name?.split(' ')[0]}</span>
              <button className="user-chip-signout" onClick={signOut} title="Sign out">✕</button>
            </div>
          ) : (
            <button className="google-signin-btn" onClick={signInWithGoogle} disabled={loading}>
              <svg className="google-icon" viewBox="0 0 24 24" width="18" height="18">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18A10.96 10.96 0 0 0 1 12c0 1.77.42 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Sign in with Google
            </button>
          )}
        </div>
      </nav>

      {/* Hero */}
      <section className="hero">
        <div className="hero-badge">🏏 VIRTUAL CRICKET AUCTION</div>
        <h1 className="hero-title">
          Run your own
          <span className="hero-accent"> IPL Auction</span>
          <br />
          with friends,
          <span className="hero-highlight"> for free.</span>
        </h1>
        <p className="hero-subtitle">
          Create a room. Invite your friends. Bid on real IPL players. <br />
          Build your dream squad and compete all season.
        </p>

        {/* Signed-in welcome */}
        {user && (
          <div className="hero-welcome">
            <img src={user.avatar} alt="" className="welcome-avatar" referrerPolicy="no-referrer" />
            <span>Welcome back, <strong>{user.name?.split(' ')[0]}</strong>! 🎉</span>
          </div>
        )}

        <button
          className="btn btn-primary btn-lg hero-cta"
          onClick={() => navigate('/lobby')}
          id="enter-auction-btn"
        >
          <span className="cta-icon">⚡</span>
          Enter the Auction
        </button>

        {!user && (
          <p className="hero-guest-note">Or continue as guest — no sign-in required</p>
        )}

        <div className="hero-stats">
          <div className="stat">
            <span className="stat-number">200+</span>
            <span className="stat-label">IPL Players</span>
          </div>
          <div className="stat-divider" />
          <div className="stat">
            <span className="stat-number">10</span>
            <span className="stat-label">IPL Teams</span>
          </div>
          <div className="stat-divider" />
          <div className="stat">
            <span className="stat-number">∞</span>
            <span className="stat-label">Fun Guaranteed</span>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="how-it-works" ref={stepsRef}>
        <h2 className="section-title">How it works</h2>
        <div className="steps-grid">
          {STEPS.map((step, i) => (
            <div
              key={i}
              className={`step-card card ${visibleSteps.includes(i) ? 'visible' : ''}`}
              data-index={i}
              style={{ '--delay': `${i * 0.15}s` }}
            >
              <div className="step-number">{String(i + 1).padStart(2, '0')}</div>
              <div className="step-icon">{step.icon}</div>
              <h3 className="step-title">{step.title}</h3>
              <p className="step-desc">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="testimonials">
        <h2 className="section-title">Loved by cricket fans</h2>
        <div className="testimonials-track">
          <div className="testimonials-scroll">
            {[...TESTIMONIALS, ...TESTIMONIALS].map((text, i) => (
              <div key={i} className="testimonial-card card">
                <div className="testimonial-stars">★★★★★</div>
                <p className="testimonial-text">"{text}"</p>
                <div className="testimonial-author">
                  <div className="author-avatar">
                    {String.fromCodePoint(0x1F3CF)}
                  </div>
                  <span>Cricket Fan</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-content">
          <div className="footer-brand">
            <span className="footer-logo">🏏</span>
            <span className="footer-name font-display">IPL AUCTION</span>
          </div>
          <p className="footer-tagline">Built for cricket lovers, by cricket lovers.</p>
          <div className="footer-divider" />
          <p className="footer-copy">© 2025 Virtual IPL Auction. Not affiliated with BCCI or IPL.</p>
        </div>
      </footer>
    </div>
  );
}
