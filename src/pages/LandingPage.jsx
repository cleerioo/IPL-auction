import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import players, { getPlayerImageUrl, getInitials, formatPrice, getRoleName } from '../data/players';
import './LandingPage.css';

const STEPS = [
  {
    title: 'Set up the room',
    desc: 'Name your auction, pick a mode, set the purse, squad size and bid timer. Share the room code with your mates.',
  },
  {
    title: 'Raise the paddle',
    desc: 'Players come up lot by lot. Outbid rivals before the clock runs out, play your RTM cards and bluff your way to steals.',
  },
  {
    title: 'Hammer down',
    desc: 'Build a balanced XI across batters, bowlers, all-rounders and keepers, then share your final squad card.',
  },
];

const TESTIMONIALS = [
  { text: "The auction vibe is unreal. Felt like sitting at the franchise table.", who: 'Arjun, Pune' },
  { text: "My college group played for 3 hours straight. Nostalgia hit different.", who: 'Sneha, Chennai' },
  { text: "We recreated the mega auction at our hostel. Absolutely insane.", who: 'Rahul, Kota' },
  { text: "Finally a proper auction simulator. No more paper chits.", who: 'Imran, Lucknow' },
  { text: "Spent ₹100 Cr and still couldn't get Bumrah. 10/10 experience.", who: 'Karthik, Bengaluru' },
  { text: "Used this for our office cricket league auction. Everyone loved it.", who: 'Priya, Gurugram' },
];

const FEATURED_PLAYER = players.find((p) => p.id === 22) || players[0];

const HERO_BIDS = [
  { team: 'MI', color: '#1d6fd8', amount: 200 },
  { team: 'CSK', color: '#f5b800', amount: 450 },
  { team: 'MI', color: '#1d6fd8', amount: 800 },
  { team: 'RCB', color: '#ec1c24', amount: 1250 },
  { team: 'MI', color: '#1d6fd8', amount: 1800 },
];

const TICKER_IDS = [31, 61, 48, 96, 98, 108, 54];
const TICKER_TEAMS = ['RCB', 'LSG', 'KKR', 'SRH', 'SRH', 'GT', 'KKR'];
const TICKER_PRICES = [2100, 2700, 1200, 1400, 2300, 1800, 2475];
const TICKER = TICKER_IDS.map((id, i) => {
  const player = players.find((p) => p.id === id);
  return player ? { name: player.name, team: TICKER_TEAMS[i], price: TICKER_PRICES[i] } : null;
}).filter(Boolean);

function HeroLot() {
  const [step, setStep] = useState(0);
  const isSold = step >= HERO_BIDS.length;
  const bid = HERO_BIDS[Math.min(step, HERO_BIDS.length - 1)];
  const photo = getPlayerImageUrl(FEATURED_PLAYER);

  useEffect(() => {
    const delay = isSold ? 2600 : 1100;
    const id = setTimeout(() => setStep((s) => (s >= HERO_BIDS.length ? 0 : s + 1)), delay);
    return () => clearTimeout(id);
  }, [step, isSold]);

  return (
    <div className="hero-lot" aria-hidden="true">
      <div className="hero-lot-top">
        <span className="hero-lot-live"><span className="live-dot" /> LIVE</span>
        <span className="hero-lot-number font-mono">LOT 022</span>
      </div>

      <div className="hero-lot-body">
        <div className="hero-lot-photo">
          {photo ? <img src={photo} alt="" /> : <span>{getInitials(FEATURED_PLAYER.name)}</span>}
        </div>
        <div className="hero-lot-info">
          <span className="hero-lot-role">{getRoleName(FEATURED_PLAYER.role)} · {FEATURED_PLAYER.country}</span>
          <span className="hero-lot-name font-display">{FEATURED_PLAYER.name}</span>
          <span className="hero-lot-base">Base {formatPrice(FEATURED_PLAYER.basePrice)}</span>
        </div>
      </div>

      <div className="hero-lot-board">
        <span className="hero-lot-label">{isSold ? 'Sold for' : 'Current bid'}</span>
        <span key={step} className="hero-lot-amount font-display">{formatPrice(bid.amount)}</span>
        <span className="hero-lot-bidder" style={{ '--team': bid.color }}>
          <span className="hero-lot-paddle" /> {bid.team}
        </span>
      </div>

      {isSold && <div className="hero-lot-stamp font-display">SOLD</div>}
    </div>
  );
}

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
      <header className="landing-nav">
        <div className="nav-brand">
          <span className="nav-mark font-display" aria-hidden="true">IPL</span>
          <span className="nav-logo font-display">Auction Room</span>
        </div>
        <div className="nav-auth">
          {user ? (
            <div className="user-chip">
              <img src={user.avatar} alt="" className="user-chip-avatar" referrerPolicy="no-referrer" />
              <span className="user-chip-name">{user.name?.split(' ')[0]}</span>
              <button className="user-chip-signout" onClick={signOut} aria-label="Sign out">✕</button>
            </div>
          ) : (
            <button className="google-signin-btn" onClick={signInWithGoogle} disabled={loading}>
              <svg className="google-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18A10.96 10.96 0 0 0 1 12c0 1.77.42 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Sign in
            </button>
          )}
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="hero-badge">
              <span className="live-dot" /> Virtual mega auction · Free to play
            </div>
            <h1 className="hero-title font-display">
              Grab the paddle.
              <span className="hero-accent">Build your franchise.</span>
            </h1>
            <p className="hero-subtitle">
              Run a real-feel IPL auction with your friends. 200+ players, live bidding wars, RTM cards,
              purse pressure and the hammer coming down on every lot.
            </p>

            {user && (
              <div className="hero-welcome">
                <img src={user.avatar} alt="" className="welcome-avatar" referrerPolicy="no-referrer" />
                <span>Welcome back, <strong>{user.name?.split(' ')[0]}</strong>. Your table is ready.</span>
              </div>
            )}

            <div className="hero-actions">
              <button
                className="btn btn-primary btn-lg hero-cta"
                onClick={() => navigate('/lobby')}
                id="enter-auction-btn"
              >
                Enter the Auction
                <span aria-hidden="true">→</span>
              </button>
              {!user && <p className="hero-guest-note">No sign-in needed. Play as a guest.</p>}
            </div>

            <dl className="hero-stats">
              <div className="stat">
                <dt className="stat-label">Players in pool</dt>
                <dd className="stat-number font-display">200+</dd>
              </div>
              <div className="stat">
                <dt className="stat-label">Franchises</dt>
                <dd className="stat-number font-display">10</dd>
              </div>
              <div className="stat">
                <dt className="stat-label">Auction modes</dt>
                <dd className="stat-number font-display">4</dd>
              </div>
            </dl>
          </div>

          <HeroLot />
        </section>

        <section className="sold-ticker" aria-label="Recent marquee signings">
          <div className="ticker-label font-display">Marquee signings</div>
          <div className="ticker-track">
            <div className="ticker-scroll">
              {[...TICKER, ...TICKER].map((t, i) => (
                <span key={i} className="ticker-item">
                  <span className="ticker-sold font-display">SOLD</span>
                  <span className="ticker-name">{t.name}</span>
                  <span className="ticker-team font-display">{t.team}</span>
                  <span className="ticker-price font-display">{formatPrice(t.price)}</span>
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="how-it-works" ref={stepsRef}>
          <div className="section-head">
            <span className="section-kicker font-display">How it works</span>
            <h2 className="section-title font-display">Three steps from lobby to trophy</h2>
          </div>
          <ol className="steps-grid">
            {STEPS.map((step, i) => (
              <li
                key={i}
                className={`step-card ${visibleSteps.includes(i) ? 'visible' : ''}`}
                data-index={i}
                style={{ '--delay': `${i * 0.12}s` }}
              >
                <div className="step-number font-display">{i + 1}</div>
                <h3 className="step-title font-display">{step.title}</h3>
                <p className="step-desc">{step.desc}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="testimonials">
          <div className="section-head">
            <span className="section-kicker font-display">From the auction table</span>
            <h2 className="section-title font-display">Loved by cricket fans</h2>
          </div>
          <div className="testimonials-track">
            <div className="testimonials-scroll">
              {[...TESTIMONIALS, ...TESTIMONIALS].map((t, i) => (
                <figure key={i} className="testimonial-card">
                  <blockquote className="testimonial-text">{`"${t.text}"`}</blockquote>
                  <figcaption className="testimonial-author">{t.who}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="footer-content">
          <div className="footer-brand">
            <span className="nav-mark font-display" aria-hidden="true">IPL</span>
            <span className="footer-name font-display">Auction Room</span>
          </div>
          <p className="footer-tagline">Built for cricket lovers, by cricket lovers.</p>
          <p className="footer-copy">© 2026 Virtual IPL Auction. Fan project, not affiliated with BCCI or IPL.</p>
        </div>
      </footer>
    </div>
  );
}
