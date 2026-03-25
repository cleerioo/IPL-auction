import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame, AUCTION_MODES } from '../context/GameContext';
import { useAuth } from '../context/AuthContext';
import './LobbyPage.css';
import { IPL_TEAMS } from '../data/teamTemplates';

export default function LobbyPage() {
  const navigate = useNavigate();
  const game = useGame();
  const { user, signInWithGoogle, signOut } = useAuth();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [roomName, setRoomName] = useState('');
  const [teamName, setTeamName] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [joinTeamName, setJoinTeamName] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [selectedMode, setSelectedMode] = useState('classic');
  
  // Settings
  const [purse, setPurse] = useState(10000);
  const [squadSize, setSquadSize] = useState(15);
  const [bidTimer, setBidTimer] = useState(15);
  const [newTeamName, setNewTeamName] = useState('');

  const handleCreateRoom = () => {
    if (!roomName.trim() || !teamName.trim()) return;
    const modeConfig = AUCTION_MODES[selectedMode];
    game.createRoom({
      roomName: roomName.trim(),
      teamName: teamName.trim(),
      isPublic,
      purse: modeConfig.purse === 'random' ? 10000 : modeConfig.purse,
      squadSize,
      bidTimer: modeConfig.timer,
      mode: selectedMode,
    });
    setPurse(modeConfig.purse === 'random' ? 10000 : modeConfig.purse);
    setBidTimer(modeConfig.timer);
    setShowCreateModal(false);
    setShowSettings(true);
  };

  const handleAddTeam = () => {
    if (!newTeamName.trim()) return;
    game.addTeam(newTeamName.trim());
    setNewTeamName('');
  };

  const handleStartPlayerSelection = () => {
    if (game.teams.length < 2) {
      alert('You need at least 2 teams to start the auction!');
      return;
    }
    navigate('/players');
  };

  const handleJoinRoom = () => {
    if (!joinCode.trim() || !joinTeamName.trim()) return;
    game.createRoom({
      roomName: `Room ${joinCode}`,
      teamName: joinTeamName.trim(),
      isPublic: false,
    });
    setShowJoinModal(false);
    setShowSettings(true);
  };

  // Settings view
  if (showSettings && game.room.code) {
    return (
      <div className="lobby-page page" data-theme={game.theme}>
        <div className="lobby-header">
          <button 
            className="btn btn-secondary btn-sm"
            onClick={() => { game.resetGame(); setShowSettings(false); }}
          >
            ← Back
          </button>
          <div className="room-info">
            <h1 className="room-title font-display">{game.room.name}</h1>
            <div className="room-code-badge">
              <span className="code-label">ROOM CODE</span>
              <span className="code-value font-mono">{game.room.code}</span>
              <button 
                className="copy-btn"
                onClick={() => navigator.clipboard.writeText(game.room.code)}
                title="Copy code"
              >
                📋
              </button>
            </div>
          </div>
          <div className="header-controls">
            <button
              className="icon-btn"
              onClick={() => game.setTheme(game.theme === 'dark' ? 'light' : 'dark')}
              title="Toggle theme"
            >
              {game.theme === 'dark' ? '☀️' : '🌙'}
            </button>
          </div>
        </div>

        <div className="settings-layout">
          {/* Mode Selection */}
          <div className="mode-panel card" style={{ gridColumn: '1 / -1' }}>
            <h2 className="panel-title">🎮 Auction Mode</h2>
            <div className="mode-grid">
              {Object.entries(AUCTION_MODES).map(([key, mode]) => (
                <button
                  key={key}
                  className={`mode-card ${game.room.mode === key ? 'active' : ''}`}
                  onClick={() => {
                    game.setMode(key);
                    if (mode.purse !== 'random') setPurse(mode.purse);
                    setBidTimer(mode.timer);
                  }}
                >
                  <span className="mode-icon">{mode.icon}</span>
                  <span className="mode-name">{mode.name}</span>
                  <span className="mode-desc">{mode.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Settings Panel */}
          <div className="settings-panel card">
            <h2 className="panel-title">⚙️ Auction Settings</h2>
            
            <div className="setting-group">
              <label className="label">Purse Amount</label>
              <div className="setting-options">
                {[5000, 8000, 10000, 15000, 20000].map(v => (
                  <button
                    key={v}
                    className={`chip ${purse === v ? 'active' : ''}`}
                    onClick={() => { setPurse(v); game.updateRoomSettings({ purse: v }); }}
                  >
                    ₹{v / 100} Cr
                  </button>
                ))}
              </div>
            </div>

            <div className="setting-group">
              <label className="label">Squad Size</label>
              <div className="setting-options">
                {[5, 10, 15, 20, 25].map(v => (
                  <button
                    key={v}
                    className={`chip ${squadSize === v ? 'active' : ''}`}
                    onClick={() => { setSquadSize(v); game.updateRoomSettings({ squadSize: v }); }}
                  >
                    {v} players
                  </button>
                ))}
              </div>
            </div>

            <div className="setting-group">
              <label className="label">Bid Timer</label>
              <div className="setting-options">
                {[5, 10, 15, 20, 30].map(v => (
                  <button
                    key={v}
                    className={`chip ${bidTimer === v ? 'active' : ''}`}
                    onClick={() => { setBidTimer(v); game.updateRoomSettings({ bidTimer: v }); }}
                  >
                    {v}s
                  </button>
                ))}
              </div>
            </div>

            <div className="setting-group">
              <label className="label">RTM Cards per Team</label>
              <div className="setting-options">
                {[0, 1, 2, 3].map(v => (
                  <button
                    key={v}
                    className={`chip ${game.room.rtmPerTeam === v ? 'active' : ''}`}
                    onClick={() => game.updateRoomSettings({ rtmPerTeam: v })}
                  >
                    {v} RTM{v !== 1 ? 's' : ''}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Teams Panel */}
          <div className="teams-panel card">
            <h2 className="panel-title">👥 Teams ({game.teams.length})</h2>
            
            <div className="teams-list">
              {game.teams.map((team, i) => (
                <div key={i} className="team-item">
                  <div className="team-color" style={{ background: team.color }} />
                  <span className="team-item-name">{team.name}</span>
                  <span className="team-item-purse font-mono">{formatPurse(team.purse)}</span>
                  {i === 0 && <span className="admin-badge">ADMIN</span>}
                  {i > 0 && (
                    <button className="remove-btn" onClick={() => game.removeTeam(i)}>✕</button>
                  )}
                </div>
              ))}
            </div>

            <div className="add-team-form">
              <input
                className="input-field"
                placeholder="Enter team name..."
                value={newTeamName}
                onChange={(e) => setNewTeamName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddTeam()}
              />
              <button className="btn btn-secondary btn-sm" onClick={handleAddTeam}>
                + Add
              </button>
            </div>

            <div className="quick-add-teams" style={{ marginTop: '20px', padding: '16px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px' }}>
              <p className="quick-add-label" style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Quick Add IPL Team</p>
              <div className="ipl-team-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', gap: '8px' }}>
                {IPL_TEAMS.map(template => (
                  <button
                    key={template.short}
                    className="ipl-team-btn"
                    style={{ 
                      background: 'var(--bg-elevated)', border: `1px solid ${template.color}40`, 
                      borderRadius: '8px', padding: '8px 4px', cursor: 'pointer', transition: 'all 0.2s',
                      color: '#f0f4ff', fontWeight: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = `${template.color}20`; e.currentTarget.style.borderColor = template.color; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--bg-elevated)'; e.currentTarget.style.borderColor = `${template.color}40`; }}
                    onClick={() => game.addTeamWithColor(template.name, template.color)}
                    disabled={game.teams.some(t => t.name === template.name) || game.teams.length >= 10}
                    title={template.name}
                  >
                    <span style={{ fontSize: '20px' }}>{template.emoji}</span>
                    <span style={{ fontSize: '12px' }}>{template.short}</span>
                  </button>
                ))}
              </div>
            </div>

            <button 
              className="btn btn-primary start-btn"
              onClick={handleStartPlayerSelection}
            >
              🏏 Choose Players & Start
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="lobby-page page" data-theme={game.theme}>
      <div className="lobby-nav">
        <button className="btn btn-secondary btn-sm" onClick={() => navigate('/')}>
          ← Home
        </button>
        <h1 className="lobby-logo font-display">🏏 IPL AUCTION</h1>
        <div className="lobby-nav-controls">
          {user ? (
            <div className="user-chip">
              <img src={user.avatar} alt={user.name} className="user-chip-avatar" referrerPolicy="no-referrer" />
              <span className="user-chip-name">{user.name?.split(' ')[0]}</span>
              <button className="user-chip-signout" onClick={signOut}>✕</button>
            </div>
          ) : (
            <button className="google-signin-btn-sm" onClick={signInWithGoogle}>
              <svg viewBox="0 0 24 24" width="14" height="14"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18A10.96 10.96 0 0 0 1 12c0 1.77.42 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
              Sign in
            </button>
          )}
          <button
            className="icon-btn"
            onClick={() => game.setTheme(game.theme === 'dark' ? 'light' : 'dark')}
          >
            {game.theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/history')}>
            📜 History
          </button>
        </div>
      </div>

      <div className="lobby-content">
        <div className="lobby-actions">
          <button
            className="action-card card"
            onClick={() => setShowCreateModal(true)}
            id="create-room-btn"
          >
            <div className="action-icon">🏟️</div>
            <h3 className="action-title">Create Room</h3>
            <p className="action-desc">Set up a new auction room and invite friends</p>
          </button>

          <button
            className="action-card card"
            onClick={() => setShowJoinModal(true)}
            id="join-room-btn"
          >
            <div className="action-icon">🔗</div>
            <h3 className="action-title">Join Room</h3>
            <p className="action-desc">Enter a room code to join an existing auction</p>
          </button>
        </div>

        <div className="public-rooms">
          <h2 className="section-subtitle">🌐 Public Rooms</h2>
          <div className="rooms-list">
            {game.publicRooms.map((room) => (
              <div key={room.id} className="room-card card">
                <div className="room-card-info">
                  <h4 className="room-card-name">{room.name}</h4>
                  <span className="room-card-meta">
                    {room.players}/{room.maxPlayers} players • {room.timeAgo}
                  </span>
                </div>
                <button className="btn btn-secondary btn-sm">Join</button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Create Room Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">Create Room</h2>
            
            <div className="form-group">
              <label className="label">Room Name</label>
              <input className="input-field" placeholder="e.g. Boys IPL 2025" value={roomName} onChange={(e) => setRoomName(e.target.value)} autoFocus />
            </div>

            <div className="form-group">
              <label className="label">Your Team Name</label>
              <input className="input-field" placeholder="e.g. Super Kings" value={teamName} onChange={(e) => setTeamName(e.target.value)} />
            </div>

            {/* Mode Selector in Modal */}
            <div className="form-group">
              <label className="label">🎮 Auction Mode</label>
              <div className="mode-selector">
                {Object.entries(AUCTION_MODES).map(([key, mode]) => (
                  <button
                    key={key}
                    className={`mode-option ${selectedMode === key ? 'active' : ''}`}
                    onClick={() => setSelectedMode(key)}
                  >
                    <span>{mode.icon}</span>
                    <span>{mode.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <div className="toggle-wrapper" onClick={() => setIsPublic(!isPublic)}>
                <div className={`toggle ${isPublic ? 'active' : ''}`} />
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Make public</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Anyone can discover and join</div>
                </div>
              </div>
            </div>

            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleCreateRoom} disabled={!roomName.trim() || !teamName.trim()}>
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Join Room Modal */}
      {showJoinModal && (
        <div className="modal-overlay" onClick={() => setShowJoinModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">Join Room</h2>
            <div className="form-group">
              <label className="label">Room Code</label>
              <input className="input-field font-mono" placeholder="e.g. ABCD12" value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())} maxLength={6} autoFocus style={{ letterSpacing: '0.2em', textAlign: 'center', fontSize: '1.2rem' }} />
            </div>
            <div className="form-group">
              <label className="label">Your Team Name</label>
              <input className="input-field" placeholder="e.g. Mumbai Indians" value={joinTeamName} onChange={(e) => setJoinTeamName(e.target.value)} />
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowJoinModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleJoinRoom} disabled={!joinCode.trim() || !joinTeamName.trim()}>Join Room</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function formatPurse(lakhs) {
  if (lakhs >= 100) return `₹${(lakhs / 100).toFixed(lakhs % 100 === 0 ? 0 : 1)} Cr`;
  return `₹${lakhs}L`;
}
