import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { useGame } from '../context/GameContext';
import { useAuth } from '../context/AuthContext';
import {
  getInitials, getRoleName, getRoleBadgeClass, formatPrice,
  renderStars, getPlayerImageUrl
} from '../data/players';
import { IPL_TEAMS } from '../data/teamTemplates';
import soundManager from '../utils/sounds';
import { getPlayerIntroComment, getBidComment, getSoldComment, getUnsoldComment, getRTMComment } from '../utils/auctioneer';
import { checkBadges, BADGES } from '../utils/achievements';
import { generateShareText, shareToWhatsApp, generateMemeText, generateShareCard, downloadImage } from '../utils/share';
import AuctionRecap from './AuctionRecap';
import './AuctionRoom.css';

const QUICK_EMOJIS = ['🔥', '💀', '😂', '🐐', '👀', '💸', '😱', '🏏', '👑', '🤡'];
const TIMER_RADIUS = 34;
const TIMER_CIRCUMFERENCE = 2 * Math.PI * TIMER_RADIUS;

function getTeamShort(name = '') {
  const template = IPL_TEAMS.find((t) => t.name === name);
  if (template) return template.short;
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 3).toUpperCase();
  return words.map((w) => w[0]).join('').slice(0, 3).toUpperCase();
}

function getReadableText(hex = '#000000') {
  const clean = hex.replace('#', '');
  if (clean.length < 6) return '#ffffff';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? '#081430' : '#ffffff';
}

export default function AuctionRoom() {
  const navigate = useNavigate();
  const game = useGame();
  const { user } = useAuth();
  const [showSquad, setShowSquad] = useState(false);
  const [viewTeamIndex, setViewTeamIndex] = useState(0);
  const [bidAnimation, setBidAnimation] = useState(false);
  const [soldAnimation, setSoldAnimation] = useState(false);
  const [unsoldAnimation, setUnsoldAnimation] = useState(false);
  const [biddingWarAnim, setBiddingWarAnim] = useState(false);
  const [commentary, setCommentary] = useState('');
  const [showChat, setShowChat] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [showBadge, setShowBadge] = useState(null);
  const [showSoundMenu, setShowSoundMenu] = useState(false);
  const [soundSettings, setSoundSettings] = useState({ bids: true, timer: true, celebrations: true, ui: true });
  const [showRecap, setShowRecap] = useState(true);

  const toggleSoundCategory = (cat) => {
    const newVal = !soundSettings[cat];
    setSoundSettings(prev => ({ ...prev, [cat]: newVal }));
    soundManager.setCategoryEnabled(cat, newVal);
  };
  const timerRef = useRef(null);
  const chatEndRef = useRef(null);
  const prevBidWarRef = useRef(false);

  const currentPlayer = game.playerPool[game.auction.currentPlayerIndex];
  const isComplete = game.auction.isComplete;

  // Player intro commentary
  useEffect(() => {
    if (currentPlayer && !isComplete) {
      const comment = getPlayerIntroComment(currentPlayer);
      setCommentary(comment);
    }
  }, [currentPlayer?.id, isComplete]);

  // Timer logic
  useEffect(() => {
    if (game.auction.timerActive && game.auction.timerSeconds > 0) {
      timerRef.current = setInterval(() => {
        game.tickTimer();
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [game.auction.timerActive, game.auction.timerSeconds, game.tickTimer]);

  // Timer sound effects
  useEffect(() => {
    if (!game.auction.timerActive) return;
    if (game.auction.timerSeconds <= 3 && game.auction.timerSeconds > 0) {
      soundManager.timerWarning();
    } else if (game.auction.timerSeconds <= 5 && game.auction.timerSeconds > 0) {
      soundManager.timerTick();
    }
  }, [game.auction.timerSeconds, game.auction.timerActive]);

  // Bidding war detection
  useEffect(() => {
    if (game.auction.isBiddingWar && !prevBidWarRef.current) {
      setBiddingWarAnim(true);
      soundManager.biddingWarSound();
      setTimeout(() => setBiddingWarAnim(false), 2000);
    }
    prevBidWarRef.current = game.auction.isBiddingWar;
  }, [game.auction.isBiddingWar]);

  // Auto-sell when timer hits 0
  useEffect(() => {
    if (game.auction.timerActive && game.auction.timerSeconds === 0) {
      if (game.auction.highestBidder !== null) {
        handleSold();
      }
    }
  }, [game.auction.timerSeconds, game.auction.timerActive]);

  // Scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [game.chatMessages]);

  // Save auction when complete
  useEffect(() => {
    if (isComplete) {
      game.saveAuction();
    }
  }, [isComplete]);

  const handleBid = useCallback((teamIndex) => {
    const team = game.teams[teamIndex];
    const increment = getNextBidIncrement(game.auction.currentBid);
    const newBid = game.auction.currentBid + increment;

    if (newBid > team.purse || team.players.length >= game.room.squadSize) return;

    game.placeBid(teamIndex, newBid);
    soundManager.bidSound();

    const comment = getBidComment(currentPlayer, team.name, newBid, game.auction.bidCount + 1);
    setCommentary(comment);

    setBidAnimation(true);
    setTimeout(() => setBidAnimation(false), 400);
  }, [game, currentPlayer]);

  const handleSold = useCallback(() => {
    const team = game.teams[game.auction.highestBidder];
    const comment = getSoldComment(currentPlayer, team?.name, game.auction.currentBid);
    setCommentary(comment);

    soundManager.gavelSlam();
    setSoldAnimation(true);
    clearInterval(timerRef.current);

    // Confetti for big buys
    if (game.auction.currentBid >= 500 || currentPlayer.rating >= 4) {
      soundManager.celebrationSound();
      confetti({
        particleCount: 120,
        spread: 75,
        origin: { y: 0.55 },
        colors: ['#f5b800', '#ffd451', '#1fbf6a', '#ffffff', team?.color || '#f5b800'],
      });
    }

    setTimeout(() => {
      game.markSold();
      setSoldAnimation(false);

      // Check badges
      if (team) {
        const updatedTeam = {
          ...team,
          players: [...team.players, { ...currentPlayer, soldPrice: game.auction.currentBid }],
          purse: team.purse - game.auction.currentBid,
        };
        const earned = checkBadges(updatedTeam, game.room.squadSize);
        const newBadges = earned.filter(b => !(team.badges || []).includes(b));
        if (newBadges.length > 0) {
          soundManager.achievementSound();
          setShowBadge(BADGES[newBadges[newBadges.length - 1]]);
          setTimeout(() => setShowBadge(null), 3000);
        }
      }
    }, 1200);
  }, [game, currentPlayer]);

  const handleUnsold = useCallback(() => {
    const comment = getUnsoldComment(currentPlayer);
    setCommentary(comment);

    soundManager.unsoldBuzzer();
    setUnsoldAnimation(true);
    clearInterval(timerRef.current);

    setTimeout(() => {
      game.markUnsold();
      setUnsoldAnimation(false);
    }, 1000);
  }, [game, currentPlayer]);

  const handleRTM = useCallback((teamIndex) => {
    const team = game.teams[teamIndex];
    if (!team || team.rtmCards <= 0) return;
    if (game.auction.highestBidder === null) return;

    soundManager.rtmSound();
    game.activateRTM(teamIndex);
    const comment = getRTMComment(currentPlayer, team.name);
    setCommentary(comment);
  }, [game, currentPlayer]);

  const handleSendChat = (text, isEmoji = false) => {
    if (!text.trim()) return;
    game.sendChat({
      text: text.trim(),
      sender: 'Auctioneer',
      isEmoji,
    });
    soundManager.chatSound();
    setChatInput('');
  };

  // =========================
  // RESULTS VIEW
  // =========================
  if (isComplete) {
    const memes = generateMemeText(game.memeEvents);
    if (showRecap) {
      return <AuctionRecap memes={memes} onComplete={() => setShowRecap(false)} />;
    }
    return (
      <div className="auction-room page" data-theme={game.theme}>
        <main className="auction-complete">
          <div className="complete-hero">
            <span className="complete-kicker font-display">Hammer down · Auction closed</span>
            <h1 className="complete-title font-display">Final Squads</h1>
            <p className="complete-subtitle">Every lot has gone under the hammer. Here is how the franchises lined up.</p>
          </div>

          {/* Achievement Badges Summary */}
          <div className="badges-summary">
            {game.teams.map((team, i) => {
              const earned = checkBadges(team, game.room.squadSize);
              if (earned.length === 0) return null;
              return (
                <div key={i} className="team-badges">
                  <span className="team-badges-name" style={{ '--team': team.color }}>{team.name}</span>
                  <div className="badges-row">
                    {earned.map(b => BADGES[b] && (
                      <span key={b} className="badge-pill" title={BADGES[b].desc}>
                        {BADGES[b].icon} {BADGES[b].name}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Meme moments */}
          {memes.length > 0 && (
            <div className="meme-section">
              <h2 className="meme-title font-display">Moments of the night</h2>
              <div className="meme-list">
                {memes.map((m, i) => (
                  <div key={i} className="meme-card">{m}</div>
                ))}
              </div>
            </div>
          )}

          <div className="results-grid">
            {game.teams.map((team, i) => (
              <article key={i} className="result-card" style={{ '--team': team.color, '--team-ink': getReadableText(team.color) }}>
                <header className="result-header">
                  <span className="result-team-short font-display">{getTeamShort(team.name)}</span>
                  <h3 className="result-team-name font-display">{team.name}</h3>
                  <span className="result-purse font-mono">{formatPrice(team.purse)} left</span>
                </header>
                <div className="result-stats">
                  <span><strong className="font-mono">{team.players.length}</strong> players</span>
                  <span><strong className="font-mono">{team.players.filter(p => p.country !== 'India').length}</strong> overseas</span>
                  <span><strong className="font-mono">{team.rtmCards}</strong> RTM left</span>
                </div>
                <ul className="result-players">
                  {team.players.map((player, j) => (
                    <li key={j} className="result-player">
                      <span className={`badge ${getRoleBadgeClass(player.role)}`}>{player.role}</span>
                      <span className="result-player-name">{player.name}</span>
                      <span className="result-player-price font-mono">{formatPrice(player.soldPrice)}</span>
                    </li>
                  ))}
                  {team.players.length === 0 && <li className="no-players">No players signed</li>}
                </ul>
                <div className="result-share">
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => shareToWhatsApp(generateShareText(team.name, team.players, team.purse))}
                  >
                    Share
                  </button>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      const dataUrl = generateShareCard(team.name, team.players, team.color);
                      downloadImage(dataUrl, `${team.name.replace(/\s+/g, '-').toLowerCase()}-squad.png`);
                    }}
                  >
                    Download card
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div className="complete-actions">
            <button className="btn btn-primary btn-lg" onClick={() => { game.resetGame(); navigate('/'); }}>
              Start a new auction
            </button>
          </div>
        </main>
      </div>
    );
  }

  if (!currentPlayer) {
    return (
      <div className="auction-room page">
        <div className="auction-loading"><p>Setting up the auction floor...</p></div>
      </div>
    );
  }

  const timerPercent = (game.auction.timerSeconds / game.room.bidTimer) * 100;
  const timerColor = timerPercent > 50 ? 'var(--accent-secondary)' : timerPercent > 25 ? 'var(--accent-orange)' : 'var(--accent-rose)';
  const timerOffset = TIMER_CIRCUMFERENCE * (1 - Math.max(0, Math.min(100, timerPercent)) / 100);
  const leadingTeam = game.auction.highestBidder !== null ? game.teams[game.auction.highestBidder] : null;
  const nextIncrement = getNextBidIncrement(game.auction.currentBid);
  const nextBid = game.auction.currentBid + nextIncrement;
  const playerPhoto = getPlayerImageUrl(currentPlayer);
  const isWishlisted = Object.values(game.wishlists).some(list => Array.isArray(list) && list.includes(currentPlayer.id));
  const lotNumber = String(game.auction.currentPlayerIndex + 1).padStart(3, '0');
  const showsBatting = currentPlayer.role === 'BAT' || currentPlayer.role === 'AR' || currentPlayer.role === 'WK';
  const showsBowling = (currentPlayer.role === 'BOWL' || currentPlayer.role === 'AR') && currentPlayer.stats.wickets > 0;
  const soundCategories = [
    { key: 'bids', label: 'Bids' },
    { key: 'timer', label: 'Timer' },
    { key: 'celebrations', label: 'Celebrations' },
    { key: 'ui', label: 'UI' },
  ];

  return (
    <div className={`auction-room ${soldAnimation ? 'sold-flash' : ''} ${unsoldAnimation ? 'unsold-flash' : ''}`} data-theme={game.theme}>

      {/* Bidding War Overlay */}
      {biddingWarAnim && (
        <div className="bidding-war-overlay" role="status">
          <div className="bidding-war-text font-display">Bidding War</div>
        </div>
      )}

      {/* Achievement Toast */}
      {showBadge && (
        <div className="badge-toast" role="status">
          <span className="badge-toast-icon">{showBadge.icon}</span>
          <div>
            <div className="badge-toast-title">Achievement unlocked</div>
            <div className="badge-toast-name">{showBadge.name}</div>
            <div className="badge-toast-desc">{showBadge.desc}</div>
          </div>
        </div>
      )}

      {/* Top Bar */}
      <header className="auction-topbar">
        <div className="topbar-left">
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/lobby')}>← Exit</button>
          <div className="topbar-controls">
            <div className="sound-dropdown-wrapper">
              <button
                className={`icon-btn ${game.soundEnabled ? '' : 'muted'}`}
                onClick={() => setShowSoundMenu(!showSoundMenu)}
                aria-label="Sound settings"
                aria-expanded={showSoundMenu}
              >
                {game.soundEnabled ? '🔊' : '🔇'}
              </button>
              {showSoundMenu && (
                <div className="sound-dropdown">
                  <label className="toggle-label toggle-label-master">
                    <span>Master sound</span>
                    <input type="checkbox" checked={game.soundEnabled} onChange={(e) => game.setSound(e.target.checked)} />
                  </label>
                  {soundCategories.map(({ key, label }) => (
                    <label key={key} className={`toggle-label ${game.soundEnabled ? '' : 'is-disabled'}`}>
                      <span>{label}</span>
                      <input type="checkbox" checked={soundSettings[key]} onChange={() => toggleSoundCategory(key)} disabled={!game.soundEnabled} />
                    </label>
                  ))}
                </div>
              )}
            </div>
            <button
              className="icon-btn"
              onClick={() => game.setTheme(game.theme === 'dark' ? 'light' : 'dark')}
              aria-label="Toggle theme"
            >
              {game.theme === 'dark' ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
        <div className="topbar-info">
          <span className="topbar-live"><span className="live-dot" /> LIVE</span>
          <span className="topbar-room font-display">{game.room.name}</span>
          <span className="topbar-code font-mono">{game.room.code}</span>
          {game.room.mode && <span className="mode-badge">{game.room.mode}</span>}
        </div>
        <div className="topbar-right">
          {user && (
            <img src={user.avatar} alt={user.name} className="topbar-user-avatar" referrerPolicy="no-referrer" />
          )}
          <span className="topbar-progress font-mono">
            LOT {game.auction.currentPlayerIndex + 1}<span className="topbar-progress-total">/{game.playerPool.length}</span>
          </span>
          <button className="icon-btn" onClick={() => setShowChat(!showChat)} aria-label="Toggle chat">
            💬
          </button>
        </div>
      </header>

      <div className="auction-layout">
        {/* Left: Purse table */}
        <aside className="teams-sidebar" aria-label="Franchise purses">
          <h2 className="sidebar-title font-display">Purse Table</h2>
          <div className="sidebar-team-list">
            {game.teams.map((team, i) => {
              const spent = team.players.reduce((sum, p) => sum + (p.soldPrice || 0), 0);
              const startingPurse = team.purse + spent || 1;
              const pursePercent = Math.max(0, Math.min(100, (team.purse / startingPurse) * 100));
              return (
                <button
                  key={i}
                  className={`sidebar-team ${game.auction.highestBidder === i ? 'highest-bidder' : ''}`}
                  style={{ '--team': team.color, '--team-ink': getReadableText(team.color) }}
                  onClick={() => { setViewTeamIndex(i); setShowSquad(true); }}
                >
                  <span className="sidebar-team-short font-display">{getTeamShort(team.name)}</span>
                  <span className="sidebar-team-info">
                    <span className="sidebar-team-name">{team.name}</span>
                    <span className="sidebar-purse-bar"><span style={{ width: `${pursePercent}%` }} /></span>
                  </span>
                  <span className="sidebar-team-meta">
                    <span className="sidebar-team-purse font-mono">{formatPrice(team.purse)}</span>
                    <span className="sidebar-team-count font-mono">
                      {team.players.length}/{game.room.squadSize}
                      {team.rtmCards > 0 && <span className="rtm-indicator"> · RTM {team.rtmCards}</span>}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Center: Auction floor */}
        <main className="auction-center">
          {/* Auctioneer commentary */}
          <div className="commentary-bar" key={commentary}>
            <span className="commentary-icon font-display">Auctioneer</span>
            <span className="commentary-text">{commentary}</span>
          </div>

          {/* Lot stage */}
          <section className={`lot-stage ${bidAnimation ? 'bid-pop' : ''} ${game.auction.isBiddingWar ? 'is-war' : ''}`} aria-label="Current lot">
            {soldAnimation && leadingTeam && (
              <div className="hammer-stamp hammer-sold" role="status">
                <span className="hammer-stamp-word font-display">SOLD</span>
                <span className="hammer-stamp-sub font-display">{leadingTeam.name} · {formatPrice(game.auction.currentBid)}</span>
              </div>
            )}
            {unsoldAnimation && (
              <div className="hammer-stamp hammer-unsold" role="status">
                <span className="hammer-stamp-word font-display">UNSOLD</span>
              </div>
            )}

            <div className="lot-header">
              <span className="lot-number font-mono">LOT {lotNumber}</span>
              {game.auction.isBiddingWar && (
                <span className="bidding-war-badge font-display">Bidding war · {game.auction.bidCount} bids</span>
              )}
              <button
                className={`wishlist-star ${isWishlisted ? 'active' : ''}`}
                onClick={() => game.toggleWishlist(0, currentPlayer.id)}
                aria-label={isWishlisted ? 'Remove from shortlist' : 'Add to shortlist'}
                aria-pressed={isWishlisted}
              >
                {isWishlisted ? '★' : '☆'} Shortlist
              </button>
            </div>

            <div className="lot-player">
              <div className="player-portrait">
                {playerPhoto ? (
                  <img src={playerPhoto} alt={currentPlayer.name} className="player-photo" />
                ) : (
                  <span className="player-initials font-display">{getInitials(currentPlayer.name)}</span>
                )}
                <span className="portrait-team font-display">{currentPlayer.team}</span>
              </div>

              <div className="player-details">
                <div className="player-meta-large">
                  <span className={`badge ${getRoleBadgeClass(currentPlayer.role)}`}>
                    {getRoleName(currentPlayer.role)}
                  </span>
                  <span className={`origin-tag ${currentPlayer.country !== 'India' ? 'is-overseas' : ''}`}>
                    {currentPlayer.country !== 'India' ? `Overseas · ${currentPlayer.country}` : 'Indian'}
                  </span>
                </div>
                <h1 className="player-name-large font-display">{currentPlayer.name}</h1>
                <div className="player-rating" aria-label={`Rated ${currentPlayer.rating} out of 5`}>
                  <span className="stars" aria-hidden="true">{renderStars(currentPlayer.rating)}</span>
                </div>

                <dl className="player-stats-grid">
                  <div className="stat-item">
                    <dt className="stat-label">Matches</dt>
                    <dd className="stat-value font-mono">{currentPlayer.stats.matches}</dd>
                  </div>
                  {showsBatting && (
                    <>
                      <div className="stat-item">
                        <dt className="stat-label">Runs</dt>
                        <dd className="stat-value font-mono">{currentPlayer.stats.runs}</dd>
                      </div>
                      <div className="stat-item">
                        <dt className="stat-label">Avg</dt>
                        <dd className="stat-value font-mono">{currentPlayer.stats.avg}</dd>
                      </div>
                      <div className="stat-item">
                        <dt className="stat-label">SR</dt>
                        <dd className="stat-value font-mono">{currentPlayer.stats.sr}</dd>
                      </div>
                    </>
                  )}
                  {showsBowling && (
                    <>
                      <div className="stat-item">
                        <dt className="stat-label">Wkts</dt>
                        <dd className="stat-value font-mono">{currentPlayer.stats.wickets}</dd>
                      </div>
                      <div className="stat-item">
                        <dt className="stat-label">Econ</dt>
                        <dd className="stat-value font-mono">{currentPlayer.stats.eco}</dd>
                      </div>
                    </>
                  )}
                </dl>
              </div>
            </div>

            {/* Price board */}
            <div className="price-board">
              <div className="base-price">
                <span className="base-label">Base price</span>
                <span className="base-value font-mono">{formatPrice(currentPlayer.basePrice)}</span>
              </div>

              <div className="current-bid-section">
                <span className="current-bid-label">{leadingTeam ? 'Current bid' : 'Opening at'}</span>
                <span className={`current-bid-value font-display ${bidAnimation ? 'bid-animate' : ''}`}>
                  {formatPrice(game.auction.currentBid)}
                </span>
              </div>

              <div className={`timer-ring ${game.auction.timerSeconds <= 5 ? 'timer-danger' : ''}`} role="timer" aria-label={`${game.auction.timerSeconds} seconds left`}>
                <svg viewBox="0 0 80 80" aria-hidden="true">
                  <circle className="timer-track" cx="40" cy="40" r={TIMER_RADIUS} />
                  <circle
                    className="timer-fill"
                    cx="40"
                    cy="40"
                    r={TIMER_RADIUS}
                    style={{
                      stroke: timerColor,
                      strokeDasharray: TIMER_CIRCUMFERENCE,
                      strokeDashoffset: timerOffset,
                      transition: game.auction.timerActive ? 'stroke-dashoffset 1s linear, stroke 0.3s' : 'none',
                    }}
                  />
                </svg>
                <span className="timer-seconds font-mono">{game.auction.timerSeconds}</span>
              </div>
            </div>

            {/* Leading bidder banner */}
            <div
              className={`bidder-banner ${leadingTeam ? 'has-bidder' : ''}`}
              style={leadingTeam ? { '--team': leadingTeam.color, '--team-ink': getReadableText(leadingTeam.color) } : undefined}
            >
              {leadingTeam ? (
                <>
                  <span className="bidder-banner-label">{game.auction.rtmActive ? 'RTM claimed by' : 'Paddle up'}</span>
                  <span className="highest-bidder-name font-display">{leadingTeam.name}</span>
                </>
              ) : (
                <span className="bidder-banner-label">Awaiting opening bid</span>
              )}
            </div>

            {game.auction.bidHistory && game.auction.bidHistory.length > 0 && (
              <ol className="bid-history-trail" aria-label="Recent bids">
                {game.auction.bidHistory.slice(-5).map((bh, idx) => (
                  <li key={idx} className="bid-trail-item" style={{ '--team': bh.teamColor }}>
                    <span className="bid-trail-team font-display">{getTeamShort(bh.teamName)}</span>
                    <span className="bid-trail-amount font-mono">{formatPrice(bh.amount)}</span>
                  </li>
                ))}
              </ol>
            )}
          </section>

          {/* Paddles */}
          <section className="bid-buttons" aria-label="Raise paddle">
            {game.teams.map((team, i) => {
              const canAfford = nextBid <= team.purse;
              const squadFull = team.players.length >= game.room.squadSize;
              const disabled = !canAfford || squadFull || game.auction.rtmActive;
              const isLeading = game.auction.highestBidder === i;
              const canRTM = team.rtmCards > 0 && game.auction.highestBidder !== null && game.auction.highestBidder !== i && !game.auction.rtmActive;

              return (
                <div key={i} className="bid-team-wrapper">
                  <button
                    className={`bid-team-btn ${isLeading ? 'is-leading' : ''}`}
                    style={{ '--team-color': team.color, '--team-ink': getReadableText(team.color) }}
                    disabled={disabled}
                    onClick={() => handleBid(i)}
                    aria-label={`${team.name} bids ${formatPrice(nextBid)}`}
                  >
                    <span className="paddle-short font-display">{getTeamShort(team.name)}</span>
                    <span className="bid-team-name">{team.name}</span>
                    <span className="bid-amount font-mono">
                      {squadFull ? 'Squad full' : !canAfford ? 'Purse short' : `Bid ${formatPrice(nextBid)}`}
                    </span>
                  </button>
                  {canRTM && (
                    <button className="rtm-btn" onClick={() => handleRTM(i)} aria-label={`${team.name} uses Right to Match`}>
                      Use RTM
                    </button>
                  )}
                </div>
              );
            })}
          </section>

          {/* Hammer controls */}
          <div className="admin-controls">
            {leadingTeam ? (
              <button className="btn btn-emerald btn-lg hammer-btn" onClick={handleSold} disabled={soldAnimation}>
                Hammer · Sold to {getTeamShort(leadingTeam.name)}
              </button>
            ) : (
              <button className="btn btn-rose btn-lg hammer-btn" onClick={handleUnsold} disabled={unsoldAnimation}>
                Mark Unsold
              </button>
            )}
            {game.actionHistory && game.actionHistory.length > 0 && (
              <button className="btn btn-secondary btn-sm undo-btn" onClick={() => game.undoLastAction()}>
                ↩ Undo
              </button>
            )}
            <span className="increment-note">Next increment {formatPrice(nextIncrement)}</span>
          </div>
        </main>

        {/* Right: Activity Log + Chat */}
        <aside className={`activity-sidebar ${showChat ? 'chat-open' : ''}`} aria-label="Auction activity">
          <div className="sidebar-tabs" role="tablist">
            <button
              role="tab"
              aria-selected={!showChat}
              className={`sidebar-tab ${!showChat ? 'active' : ''}`}
              onClick={() => setShowChat(false)}
            >
              Results
            </button>
            <button
              role="tab"
              aria-selected={showChat}
              className={`sidebar-tab ${showChat ? 'active' : ''}`}
              onClick={() => setShowChat(true)}
            >
              Chat
            </button>
          </div>

          {!showChat ? (
            <div className="activity-list">
              {[...game.auction.soldPlayers].reverse().map((entry, i) => {
                const player = game.playerPool.find(p => p.id === entry.playerId);
                const team = game.teams[entry.teamIndex];
                return (
                  <div key={i} className="activity-item sold" style={{ '--team': team?.color }}>
                    <div className="activity-row">
                      <span className="activity-status">SOLD</span>
                      <span className="activity-price font-mono">{formatPrice(entry.soldPrice)}</span>
                    </div>
                    <span className="activity-player">{player?.name}</span>
                    <div className="activity-row">
                      <span className="activity-team">{team?.name}</span>
                      {entry.bidRounds >= 5 && <span className="war-tag">{entry.bidRounds} bids</span>}
                    </div>
                  </div>
                );
              })}
              {[...game.auction.unsoldPlayers].reverse().map((playerId, i) => {
                const player = game.playerPool.find(p => p.id === playerId);
                return (
                  <div key={`u-${i}`} className="activity-item unsold">
                    <span className="activity-status unsold-status">UNSOLD</span>
                    <span className="activity-player">{player?.name}</span>
                  </div>
                );
              })}
              {game.auction.soldPlayers.length === 0 && game.auction.unsoldPlayers.length === 0 && (
                <p className="activity-empty">No lots closed yet. Raise a paddle to open the bidding.</p>
              )}
            </div>
          ) : (
            <div className="chat-section">
              <div className="chat-messages">
                {game.chatMessages.map(msg => (
                  <div key={msg.id} className={`chat-msg ${msg.isEmoji ? 'emoji-msg' : ''}`}>
                    <span className="chat-sender">{msg.sender}</span>
                    <span className="chat-text">{msg.text}</span>
                    <span className="chat-time">{msg.timestamp}</span>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>
              <div className="quick-emojis">
                {QUICK_EMOJIS.map(e => (
                  <button key={e} className="emoji-btn" onClick={() => handleSendChat(e, true)} aria-label={`Send ${e}`}>
                    {e}
                  </button>
                ))}
              </div>
              <div className="chat-input-row">
                <input
                  className="input-field chat-input"
                  placeholder="Trash talk..."
                  aria-label="Chat message"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                    if (e.key === 'Enter') handleSendChat(chatInput);
                  }}
                />
                <button className="btn btn-primary btn-sm" onClick={() => handleSendChat(chatInput)}>
                  Send
                </button>
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Squad Overlay */}
      {showSquad && (
        <div className="modal-overlay" onClick={() => setShowSquad(false)}>
          <div
            className="modal squad-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="squad-modal-title"
            onClick={(e) => e.stopPropagation()}
            style={{ '--team': game.teams[viewTeamIndex]?.color }}
          >
            <h2 id="squad-modal-title" className="modal-title squad-modal-title">
              {game.teams[viewTeamIndex]?.name}
            </h2>
            <div className="squad-stats">
              <div className="squad-stat">
                <span className="squad-stat-value font-mono">{formatPrice(game.teams[viewTeamIndex]?.purse)}</span>
                <span className="squad-stat-label">Remaining</span>
              </div>
              <div className="squad-stat">
                <span className="squad-stat-value font-mono">{game.teams[viewTeamIndex]?.players.length}/{game.room.squadSize}</span>
                <span className="squad-stat-label">Players</span>
              </div>
              <div className="squad-stat">
                <span className="squad-stat-value font-mono">{game.teams[viewTeamIndex]?.rtmCards}</span>
                <span className="squad-stat-label">RTM cards</span>
              </div>
            </div>
            <div className="squad-players">
              {game.teams[viewTeamIndex]?.players.map((player, j) => (
                <div key={j} className="squad-player">
                  <div className="squad-player-avatar">
                    {getPlayerImageUrl(player) ? (
                      <img src={getPlayerImageUrl(player)} alt="" className="squad-photo" />
                    ) : (
                      getInitials(player.name)
                    )}
                  </div>
                  <div className="squad-player-info">
                    <span className="squad-player-name">{player.name}</span>
                    <span className={`badge ${getRoleBadgeClass(player.role)}`}>{getRoleName(player.role)}</span>
                  </div>
                  <span className="squad-player-price font-mono">{formatPrice(player.soldPrice)}</span>
                </div>
              ))}
              {game.teams[viewTeamIndex]?.players.length === 0 && (
                <p className="activity-empty">No players signed yet</p>
              )}
            </div>
            <button className="btn btn-secondary squad-close" onClick={() => setShowSquad(false)}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function getNextBidIncrement(currentBid) {
  if (currentBid < 100) return 5;
  if (currentBid < 500) return 10;
  if (currentBid < 1000) return 25;
  return 50;
}
