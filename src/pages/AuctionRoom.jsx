import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { useGame } from '../context/GameContext';
import { useAuth } from '../context/AuthContext';
import {
  getInitials, getRoleName, getRoleBadgeClass, formatPrice,
  renderStars, getPlayerImageUrl
} from '../data/players';
import soundManager from '../utils/sounds';
import { getPlayerIntroComment, getBidComment, getSoldComment, getUnsoldComment, getRTMComment } from '../utils/auctioneer';
import { checkBadges, BADGES } from '../utils/achievements';
import { generateShareText, shareToWhatsApp, generateMemeText, generateShareCard, downloadImage } from '../utils/share';
import AuctionRecap from './AuctionRecap';
import './AuctionRoom.css';

const QUICK_EMOJIS = ['🔥', '💀', '😂', '🐐', '👀', '💸', '😱', '🏏', '👑', '🤡'];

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
  const [showStats, setShowStats] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [showMemes, setShowMemes] = useState(false);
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
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#7c3aed', '#10b981', '#06b6d4', '#ffd700'],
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
        <div className="auction-complete">
          <div className="complete-icon">🏆</div>
          <h1 className="complete-title font-display">Auction Complete!</h1>
          <p className="complete-subtitle">All players auctioned. Here are the final squads.</p>

          {/* Achievement Badges Summary */}
          <div className="badges-summary">
            {game.teams.map((team, i) => {
              const earned = checkBadges(team, game.room.squadSize);
              if (earned.length === 0) return null;
              return (
                <div key={i} className="team-badges">
                  <span className="team-badges-name" style={{ color: team.color }}>{team.name}</span>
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
              <h3 className="meme-title">😂 Meme-Worthy Moments</h3>
              <div className="meme-list">
                {memes.map((m, i) => (
                  <div key={i} className="meme-card">{m}</div>
                ))}
              </div>
            </div>
          )}

          <div className="results-grid">
            {game.teams.map((team, i) => (
              <div key={i} className="result-card card">
                <div className="result-header" style={{ borderColor: team.color }}>
                  <div className="result-team-color" style={{ background: team.color }} />
                  <h3 className="result-team-name">{team.name}</h3>
                  <span className="result-purse font-mono">{formatPrice(team.purse)} left</span>
                </div>
                <div className="result-stats">
                  <span>{team.players.length} players</span>
                  <span>{team.players.filter(p => p.country !== 'India').length} overseas</span>
                  <span>RTM: {team.rtmCards} left</span>
                </div>
                <div className="result-players">
                  {team.players.map((player, j) => (
                    <div key={j} className="result-player">
                      <span className={`badge ${getRoleBadgeClass(player.role)}`} style={{ fontSize: '0.6rem' }}>
                        {player.role}
                      </span>
                      <span className="result-player-name">{player.name}</span>
                      <span className="result-player-price font-mono">{formatPrice(player.soldPrice)}</span>
                    </div>
                  ))}
                  {team.players.length === 0 && <p className="no-players">No players</p>}
                </div>
              </div>
            ))}
          </div>

          {/* Share Buttons */}
          <div className="share-buttons">
            {game.teams.map((team, i) => (
              <div key={i} style={{ display: 'inline-flex', gap: '8px' }}>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => shareToWhatsApp(generateShareText(team.name, team.players, team.purse))}
                >
                  📱 Share {team.name}
                </button>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    const dataUrl = generateShareCard(team.name, team.players, team.color);
                    downloadImage(dataUrl, `${team.name.replace(/\\s+/g, '-').toLowerCase()}-squad.png`);
                  }}
                >
                  📸 Download
                </button>
              </div>
            ))}
          </div>

          <div className="complete-actions">
            <button className="btn btn-primary btn-lg" onClick={() => { game.resetGame(); navigate('/'); }}>
              🏏 New Auction
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!currentPlayer) {
    return (
      <div className="auction-room page">
        <div className="auction-loading"><p>Loading auction...</p></div>
      </div>
    );
  }

  const timerPercent = (game.auction.timerSeconds / game.room.bidTimer) * 100;
  const timerColor = timerPercent > 50 ? 'var(--accent-secondary)' : timerPercent > 25 ? 'var(--accent-orange)' : 'var(--accent-rose)';

  return (
    <div className={`auction-room page ${soldAnimation ? 'sold-flash' : ''} ${unsoldAnimation ? 'unsold-flash' : ''}`} data-theme={game.theme}>

      {/* Bidding War Overlay */}
      {biddingWarAnim && (
        <div className="bidding-war-overlay">
          <div className="bidding-war-text font-display">🔥 BIDDING WAR 🔥</div>
        </div>
      )}

      {/* Achievement Toast */}
      {showBadge && (
        <div className="badge-toast">
          <span className="badge-toast-icon">{showBadge.icon}</span>
          <div>
            <div className="badge-toast-title">Achievement Unlocked!</div>
            <div className="badge-toast-name">{showBadge.name}</div>
            <div className="badge-toast-desc">{showBadge.desc}</div>
          </div>
        </div>
      )}

      {/* Top Bar */}
      <div className="auction-topbar">
        <div className="topbar-left">
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/lobby')}>← Exit</button>
          <div className="topbar-controls">
            <div className="sound-dropdown-wrapper" style={{ position: 'relative' }}>
              <button
                className={`icon-btn ${game.soundEnabled ? '' : 'muted'}`}
                onClick={() => setShowSoundMenu(!showSoundMenu)}
                title="Sound Settings"
              >
                {game.soundEnabled ? '🔊' : '🔇'}
              </button>
              {showSoundMenu && (
                <div className="sound-dropdown menu-popover" style={{ position: 'absolute', top: '40px', left: '0', zIndex: 100, background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', borderRadius: '12px', padding: '12px', minWidth: '200px', display: 'flex', flexDirection: 'column', gap: '12px', boxShadow: '0 8px 24px rgba(0,0,0,0.2)' }}>
                  <label className="toggle-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', fontWeight: 600 }}>
                    <span>Master Sound</span>
                    <input type="checkbox" checked={game.soundEnabled} onChange={(e) => game.setSound(e.target.checked)} />
                  </label>
                  <label className="toggle-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', opacity: game.soundEnabled ? 1 : 0.5 }}>
                    <span>Bids</span>
                    <input type="checkbox" checked={soundSettings.bids} onChange={() => toggleSoundCategory('bids')} disabled={!game.soundEnabled} />
                  </label>
                  <label className="toggle-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', opacity: game.soundEnabled ? 1 : 0.5 }}>
                    <span>Timer</span>
                    <input type="checkbox" checked={soundSettings.timer} onChange={() => toggleSoundCategory('timer')} disabled={!game.soundEnabled} />
                  </label>
                  <label className="toggle-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', opacity: game.soundEnabled ? 1 : 0.5 }}>
                    <span>Celebrations</span>
                    <input type="checkbox" checked={soundSettings.celebrations} onChange={() => toggleSoundCategory('celebrations')} disabled={!game.soundEnabled} />
                  </label>
                  <label className="toggle-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', opacity: game.soundEnabled ? 1 : 0.5 }}>
                    <span>UI</span>
                    <input type="checkbox" checked={soundSettings.ui} onChange={() => toggleSoundCategory('ui')} disabled={!game.soundEnabled} />
                  </label>
                </div>
              )}
            </div>
            <button
              className="icon-btn"
              onClick={() => game.setTheme(game.theme === 'dark' ? 'light' : 'dark')}
              title="Toggle theme"
            >
              {game.theme === 'dark' ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
        <div className="topbar-info">
          <span className="topbar-room font-display">{game.room.name}</span>
          <span className="topbar-code font-mono">{game.room.code}</span>
          <span className="mode-badge">{game.room.mode?.toUpperCase()}</span>
        </div>
        <div className="topbar-right">
          {user && (
            <img src={user.avatar} alt={user.name} className="topbar-user-avatar" referrerPolicy="no-referrer" style={{ width: 28, height: 28, borderRadius: '50%', objectFit: 'cover' }} />
          )}
          <span className="topbar-progress font-mono">
            {game.auction.currentPlayerIndex + 1} / {game.playerPool.length}
          </span>
          <button className="icon-btn" onClick={() => setShowChat(!showChat)} title="Chat">
            💬
          </button>
        </div>
      </div>

      <div className="auction-layout">
        {/* Left: Teams sidebar */}
        <div className="teams-sidebar">
          <h3 className="sidebar-title">Teams</h3>
          {game.teams.map((team, i) => (
            <div
              key={i}
              className={`sidebar-team ${game.auction.highestBidder === i ? 'highest-bidder' : ''}`}
              onClick={() => { setViewTeamIndex(i); setShowSquad(true); }}
            >
              <div className="sidebar-team-color" style={{ background: team.color }} />
              <div className="sidebar-team-info">
                <span className="sidebar-team-name">{team.name}</span>
                <span className="sidebar-team-purse font-mono">{formatPrice(team.purse)}</span>
              </div>
              <div className="sidebar-team-meta">
                <span className="sidebar-team-count">{team.players.length}/{game.room.squadSize}</span>
                {team.rtmCards > 0 && <span className="rtm-indicator">🃏{team.rtmCards}</span>}
              </div>
            </div>
          ))}
        </div>

        {/* Center: Player Card & Bidding */}
        <div className="auction-center">
          {/* AI Commentary */}
          <div className="commentary-bar">
            <span className="commentary-icon">🤖</span>
            <span className="commentary-text">{commentary}</span>
          </div>

          {/* Timer Bar */}
          <div className="timer-bar">
            <div
              className="timer-fill"
              style={{
                width: `${timerPercent}%`,
                background: timerColor,
                transition: game.auction.timerActive ? 'width 1s linear' : 'none',
              }}
            />
          </div>
          <div className="timer-display">
            <span className={`timer-seconds font-mono ${game.auction.timerSeconds <= 5 ? 'timer-danger' : ''}`}>
              {game.auction.timerSeconds}s
            </span>
          </div>

          {/* Bidding War Badge */}
          {game.auction.isBiddingWar && (
            <div className="bidding-war-badge">🔥 BIDDING WAR — {game.auction.bidCount} bids!</div>
          )}

          {/* Player Card */}
          <div className={`player-card-main ${bidAnimation ? 'bid-pop' : ''}`}>
            <button 
              className={`wishlist-star ${Object.values(game.wishlists).some(list => Array.isArray(list) && list.includes(currentPlayer.id)) ? 'active' : ''}`}
              onClick={() => game.toggleWishlist(0, currentPlayer.id)}
              title="Add to Shortlist"
            >
              ⭐
            </button>
            <div className="player-avatar-large">
              {getPlayerImageUrl(currentPlayer) ? (
                <img src={getPlayerImageUrl(currentPlayer)} alt={currentPlayer.name} className="player-photo" />
              ) : (
                getInitials(currentPlayer.name)
              )}
            </div>
            <h2 className="player-name-large">{currentPlayer.name}</h2>

            {/* Rating Stars */}
            <div className="player-rating">
              <span className="stars">{renderStars(currentPlayer.rating)}</span>
            </div>

            <div className="player-meta-large">
              <span className={`badge ${getRoleBadgeClass(currentPlayer.role)}`}>
                {getRoleName(currentPlayer.role)}
              </span>
              <span>{currentPlayer.team}</span>
              {currentPlayer.country !== 'India' && <span className="overseas-tag">🌍 {currentPlayer.country}</span>}
            </div>

            {/* Stats Toggle */}
            <button className="stats-toggle" onClick={() => setShowStats(!showStats)}>
              {showStats ? 'Hide Stats ▲' : 'Show Stats ▼'}
            </button>

            {showStats && (
              <div className="player-stats-grid">
                <div className="stat-item">
                  <span className="stat-value font-mono">{currentPlayer.stats.matches}</span>
                  <span className="stat-label">Matches</span>
                </div>
                {(currentPlayer.role === 'BAT' || currentPlayer.role === 'AR' || currentPlayer.role === 'WK') && (
                  <>
                    <div className="stat-item">
                      <span className="stat-value font-mono">{currentPlayer.stats.runs}</span>
                      <span className="stat-label">Runs</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-value font-mono">{currentPlayer.stats.avg}</span>
                      <span className="stat-label">Average</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-value font-mono">{currentPlayer.stats.sr}</span>
                      <span className="stat-label">Strike Rate</span>
                    </div>
                  </>
                )}
                {(currentPlayer.role === 'BOWL' || currentPlayer.role === 'AR') && currentPlayer.stats.wickets > 0 && (
                  <>
                    <div className="stat-item">
                      <span className="stat-value font-mono">{currentPlayer.stats.wickets}</span>
                      <span className="stat-label">Wickets</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-value font-mono">{currentPlayer.stats.eco}</span>
                      <span className="stat-label">Economy</span>
                    </div>
                  </>
                )}
              </div>
            )}

            <div className="base-price">
              <span className="base-label">BASE PRICE</span>
              <span className="base-value font-mono">{formatPrice(currentPlayer.basePrice)}</span>
            </div>

            <div className="current-bid-section">
              <div className="current-bid-label">CURRENT BID</div>
              <div className={`current-bid-value font-display ${bidAnimation ? 'bid-animate' : ''}`}>
                {formatPrice(game.auction.currentBid)}
              </div>
              {game.auction.highestBidder !== null && (
                <div className="highest-bidder-name" style={{ color: game.teams[game.auction.highestBidder]?.color }}>
                  {game.auction.rtmActive ? '🃏 RTM: ' : '🏷️ '}
                  {game.teams[game.auction.highestBidder]?.name}
                </div>
              )}
              {game.auction.bidHistory && game.auction.bidHistory.length > 0 && (
                <div className="bid-history-trail font-mono">
                  {game.auction.bidHistory.slice(-5).map((bh, idx, arr) => (
                    <span key={idx}>
                      <span style={{ color: bh.teamColor }}>{bh.teamName?.substring(0, 3)}</span> 
                      ₹{formatPrice(bh.amount).replace('₹', '')}
                      {idx < arr.length - 1 ? ' → ' : ''}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Bid Buttons */}
          <div className="bid-buttons">
            {game.teams.map((team, i) => {
              const increment = getNextBidIncrement(game.auction.currentBid);
              const newBid = game.auction.currentBid + increment;
              const canAfford = newBid <= team.purse;
              const squadFull = team.players.length >= game.room.squadSize;
              const disabled = !canAfford || squadFull || game.auction.rtmActive;

              return (
                <div key={i} className="bid-team-wrapper">
                  <button
                    className="bid-team-btn"
                    style={{
                      '--team-color': team.color,
                      borderColor: disabled ? 'var(--border-subtle)' : team.color,
                      opacity: disabled ? 0.4 : 1,
                    }}
                    disabled={disabled}
                    onClick={() => handleBid(i)}
                  >
                    <span className="bid-team-name">{team.name}</span>
                    <span className="bid-amount font-mono">+{formatPrice(increment)}</span>
                  </button>
                  {/* RTM Button */}
                  {team.rtmCards > 0 && game.auction.highestBidder !== null && game.auction.highestBidder !== i && !game.auction.rtmActive && (
                    <button
                      className="rtm-btn"
                      onClick={() => handleRTM(i)}
                      title="Right to Match"
                    >
                      🃏 RTM
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Admin Controls */}
          <div className="admin-controls" style={{ position: 'relative' }}>
            {game.auction.highestBidder !== null ? (
              <button className="btn btn-emerald btn-lg" onClick={handleSold}>
                ✅ SOLD to {game.teams[game.auction.highestBidder]?.name}
              </button>
            ) : (
              <button className="btn btn-rose btn-lg" onClick={handleUnsold}>
                ❌ UNSOLD
              </button>
            )}
            {game.actionHistory && game.actionHistory.length > 0 && (
              <button 
                className="btn btn-secondary btn-sm" 
                onClick={() => game.undoLastAction()}
                style={{ position: 'absolute', right: '-80px', top: '50%', transform: 'translateY(-50%)' }}
              >
                ↩ Undo
              </button>
            )}
          </div>
        </div>

        {/* Right: Activity Log + Chat */}
        <div className="activity-sidebar">
          <div className="sidebar-tabs">
            <button
              className={`sidebar-tab ${!showChat ? 'active' : ''}`}
              onClick={() => setShowChat(false)}
            >
              📋 Log
            </button>
            <button
              className={`sidebar-tab ${showChat ? 'active' : ''}`}
              onClick={() => setShowChat(true)}
            >
              💬 Chat
            </button>
          </div>

          {!showChat ? (
            <div className="activity-list">
              {[...game.auction.soldPlayers].reverse().map((entry, i) => {
                const player = game.playerPool.find(p => p.id === entry.playerId);
                const team = game.teams[entry.teamIndex];
                return (
                  <div key={i} className="activity-item sold">
                    <span className="activity-status">SOLD</span>
                    <span className="activity-player">{player?.name}</span>
                    <span className="activity-team" style={{ color: team?.color }}>{team?.name}</span>
                    <span className="activity-price font-mono">{formatPrice(entry.soldPrice)}</span>
                    {entry.bidRounds >= 5 && <span className="war-tag">🔥 {entry.bidRounds} bids</span>}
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
                <p className="activity-empty">No activity yet. Start bidding!</p>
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
                  <button key={e} className="emoji-btn" onClick={() => handleSendChat(e, true)}>
                    {e}
                  </button>
                ))}
              </div>
              <div className="chat-input-row">
                <input
                  className="input-field chat-input"
                  placeholder="Trash talk..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendChat(chatInput)}
                />
                <button className="btn btn-primary btn-sm" onClick={() => handleSendChat(chatInput)}>
                  Send
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Squad Overlay */}
      {showSquad && (
        <div className="modal-overlay" onClick={() => setShowSquad(false)}>
          <div className="modal squad-modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title" style={{ color: game.teams[viewTeamIndex]?.color }}>
              {game.teams[viewTeamIndex]?.name} Squad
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
                <span className="squad-stat-value font-mono">🃏 {game.teams[viewTeamIndex]?.rtmCards}</span>
                <span className="squad-stat-label">RTM Cards</span>
              </div>
            </div>
            <div className="squad-players">
              {game.teams[viewTeamIndex]?.players.map((player, j) => (
                <div key={j} className="squad-player">
                  <div className="squad-player-avatar">
                    {getPlayerImageUrl(player) ? (
                      <img src={getPlayerImageUrl(player)} alt={player.name} className="squad-photo" />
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
                <p className="activity-empty">No players yet</p>
              )}
            </div>
            <button className="btn btn-secondary" onClick={() => setShowSquad(false)} style={{ marginTop: '16px', width: '100%' }}>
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
