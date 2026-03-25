import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import players from '../data/players';
import { getInitials, getRoleName, getRoleBadgeClass, formatPrice, allTeams, allRoles, getPlayerImageUrl } from '../data/players';
import './PlayerSelection.css';

export default function PlayerSelection() {
  const navigate = useNavigate();
  const game = useGame();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [teamFilter, setTeamFilter] = useState('ALL');
  const [selectedIds, setSelectedIds] = useState(new Set(players.map(p => p.id)));

  const filteredPlayers = useMemo(() => {
    return players.filter(p => {
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
      const matchRole = roleFilter === 'ALL' || p.role === roleFilter;
      const matchTeam = teamFilter === 'ALL' || p.team === teamFilter;
      return matchSearch && matchRole && matchTeam;
    });
  }, [search, roleFilter, teamFilter]);

  const togglePlayer = (id) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAll = () => {
    setSelectedIds(new Set(filteredPlayers.map(p => p.id)));
  };

  const deselectAll = () => {
    const filteredIds = new Set(filteredPlayers.map(p => p.id));
    setSelectedIds(prev => {
      const next = new Set(prev);
      filteredIds.forEach(id => next.delete(id));
      return next;
    });
  };

  const handleDone = () => {
    const selectedPlayers = players.filter(p => selectedIds.has(p.id));
    // Shuffle the players for a random auction order
    const shuffled = [...selectedPlayers].sort(() => Math.random() - 0.5);
    game.setPlayerPool(shuffled);
    game.startAuction();
    navigate('/auction');
  };

  return (
    <div className="player-selection page">
      <div className="ps-header">
        <button className="btn btn-secondary btn-sm" onClick={() => navigate('/lobby')}>
          ← Back to Lobby
        </button>
        <div className="ps-header-info">
          <h1 className="ps-title font-display">Choose Players</h1>
          <p className="ps-subtitle">Select the players to include in the auction</p>
          <div className="ps-count">
            <span className="count-selected">{selectedIds.size} of {players.length} selected</span>
            <span className="count-shown">{filteredPlayers.length} shown</span>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="ps-controls">
        <input
          className="input-field ps-search"
          placeholder="Search player name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          id="player-search"
        />

        {/* Role Filters */}
        <div className="filter-row">
          <button
            className={`chip ${roleFilter === 'ALL' ? 'active' : ''}`}
            onClick={() => setRoleFilter('ALL')}
          >
            All Roles
          </button>
          {allRoles.map(role => (
            <button
              key={role}
              className={`chip ${roleFilter === role ? 'active' : ''}`}
              onClick={() => setRoleFilter(role)}
            >
              {getRoleName(role)}
            </button>
          ))}
        </div>

        {/* Team Filters */}
        <div className="filter-row">
          <button
            className={`chip ${teamFilter === 'ALL' ? 'active' : ''}`}
            onClick={() => setTeamFilter('ALL')}
          >
            All Teams
          </button>
          {allTeams.map(team => (
            <button
              key={team}
              className={`chip ${teamFilter === team ? 'active' : ''}`}
              onClick={() => setTeamFilter(team)}
            >
              <span className={`team-dot ${team.toLowerCase()}`} />
              {team}
            </button>
          ))}
        </div>

        {/* Select/Deselect */}
        <div className="filter-row">
          <button className="btn btn-secondary btn-sm" onClick={selectAll}>
            Select All
          </button>
          <button className="btn btn-secondary btn-sm" onClick={deselectAll}>
            Deselect All
          </button>
        </div>
      </div>

      {/* Player List */}
      <div className="ps-list">
        {filteredPlayers.map(player => (
          <div
            key={player.id}
            className={`ps-player card ${selectedIds.has(player.id) ? 'selected' : ''}`}
            onClick={() => togglePlayer(player.id)}
          >
            <div className={`ps-checkbox ${selectedIds.has(player.id) ? 'checked' : ''}`}>
              {selectedIds.has(player.id) && '✓'}
            </div>
            <div className="ps-avatar">
              {getPlayerImageUrl(player) ? (
                <img src={getPlayerImageUrl(player)} alt={player.name} className="ps-photo" />
              ) : (
                getInitials(player.name)
              )}
            </div>
            <div className="ps-player-info">
              <span className="ps-player-name">{player.name}</span>
              <div className="ps-player-meta">
                <span className={`badge ${getRoleBadgeClass(player.role)}`}>
                  {getRoleName(player.role)}
                </span>
                <span className={`team-dot ${player.team.toLowerCase()}`} />
                <span className="ps-player-team">{player.team}</span>
                <span className="ps-player-price font-mono">{formatPrice(player.basePrice)}</span>
              </div>
            </div>
            {player.country !== 'India' && (
              <span className="overseas-badge">🌍</span>
            )}
          </div>
        ))}
      </div>

      {/* Bottom Bar */}
      <div className="ps-bottom-bar">
        <button className="btn btn-emerald btn-lg ps-done-btn" onClick={handleDone}>
          Done ({selectedIds.size} players selected) — Start Auction 🏏
        </button>
      </div>
    </div>
  );
}
