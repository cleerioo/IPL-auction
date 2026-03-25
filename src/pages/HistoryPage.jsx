import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getHistory, deleteAuction, clearHistory } from '../utils/storage';
import { useGame } from '../context/GameContext';
import { shareToWhatsApp, generateShareText } from '../utils/share';
import './HistoryPage.css';

export default function HistoryPage() {
  const navigate = useNavigate();
  const game = useGame();
  const [history, setHistory] = useState(getHistory());
  const [expandedId, setExpandedId] = useState(null);

  const handleDelete = (id) => {
    deleteAuction(id);
    setHistory(getHistory());
  };

  const handleClear = () => {
    if (confirm('Clear all auction history?')) {
      clearHistory();
      setHistory([]);
    }
  };

  return (
    <div className="history-page page" data-theme={game.theme}>
      <div className="history-header">
        <button className="btn btn-secondary btn-sm" onClick={() => navigate('/lobby')}>← Back</button>
        <h1 className="history-title font-display">📜 Auction History</h1>
        <div className="history-header-controls">
          <button
            className="icon-btn"
            onClick={() => game.setTheme(game.theme === 'dark' ? 'light' : 'dark')}
          >
            {game.theme === 'dark' ? '☀️' : '🌙'}
          </button>
          {history.length > 0 && (
            <button className="btn btn-secondary btn-sm" onClick={handleClear}>🗑️ Clear All</button>
          )}
        </div>
      </div>

      <div className="history-content">
        {history.length === 0 ? (
          <div className="history-empty">
            <div className="empty-icon">📭</div>
            <h2>No auction history yet</h2>
            <p>Your completed auctions will show up here.</p>
            <button className="btn btn-primary" onClick={() => navigate('/lobby')}>
              🏏 Start an Auction
            </button>
          </div>
        ) : (
          <div className="history-list">
            {history.map((entry) => (
              <div key={entry.id} className="history-card card">
                <div
                  className="history-card-header"
                  onClick={() => setExpandedId(expandedId === entry.id ? null : entry.id)}
                >
                  <div>
                    <h3 className="history-room-name">{entry.roomName}</h3>
                    <div className="history-meta">
                      <span>{new Date(entry.timestamp).toLocaleDateString('en-IN', {
                        day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                      })}</span>
                      <span className="mode-tag">{entry.mode?.toUpperCase() || 'CLASSIC'}</span>
                      <span>{entry.teams?.length || 0} teams</span>
                      <span>{entry.soldCount || 0} sold / {entry.unsoldCount || 0} unsold</span>
                    </div>
                  </div>
                  <span className="expand-arrow">{expandedId === entry.id ? '▲' : '▼'}</span>
                </div>

                {expandedId === entry.id && (
                  <div className="history-details">
                    {entry.teams.map((team, i) => (
                      <div key={i} className="history-team">
                        <div className="history-team-header">
                          <div className="history-team-color" style={{ background: team.color }} />
                          <span className="history-team-name">{team.name}</span>
                          <span className="history-team-purse font-mono">₹{((team.purse || 0) / 100).toFixed(1)} Cr left</span>
                        </div>
                        <div className="history-team-players">
                          {(team.players || []).map((p, j) => (
                            <div key={j} className="history-player">
                              <span className="history-player-role">{p.role}</span>
                              <span className="history-player-name">{p.name}</span>
                              <span className="history-player-price font-mono">₹{(p.soldPrice / 100).toFixed(1)} Cr</span>
                            </div>
                          ))}
                          {(!team.players || team.players.length === 0) && (
                            <span className="no-players-text">No players</span>
                          )}
                        </div>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => shareToWhatsApp(generateShareText(team.name, team.players || [], team.purse || 0))}
                        >
                          📱 Share
                        </button>
                      </div>
                    ))}
                    <button className="btn btn-secondary btn-sm delete-btn" onClick={() => handleDelete(entry.id)}>
                      🗑️ Delete
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
