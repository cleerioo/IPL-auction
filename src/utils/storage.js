// Auction History Manager — saves/loads from localStorage

const HISTORY_KEY = 'ipl_auction_history';

export function saveAuction(auctionData) {
  const history = getHistory();
  const entry = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    timestamp: new Date().toISOString(),
    roomName: auctionData.roomName,
    teams: auctionData.teams.map(team => ({
      name: team.name,
      color: team.color,
      purse: team.purse,
      players: team.players.map(p => ({
        name: p.name,
        role: p.role,
        soldPrice: p.soldPrice,
        country: p.country,
      })),
    })),
    totalPlayers: auctionData.totalPlayers,
    soldCount: auctionData.soldCount,
    unsoldCount: auctionData.unsoldCount,
    mode: auctionData.mode || 'classic',
  };
  
  history.unshift(entry);
  // Keep only last 20
  if (history.length > 20) history.pop();
  
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  return entry;
}

export function getHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
  } catch {
    return [];
  }
}

export function deleteAuction(id) {
  const history = getHistory().filter(h => h.id !== id);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}

export function clearHistory() {
  localStorage.removeItem(HISTORY_KEY);
}

// Theme persistence
const THEME_KEY = 'ipl_auction_theme';

export function getTheme() {
  return localStorage.getItem(THEME_KEY) || 'dark';
}

export function setTheme(theme) {
  localStorage.setItem(THEME_KEY, theme);
  document.documentElement.setAttribute('data-theme', theme);
}

// Sound preference
const SOUND_KEY = 'ipl_auction_sound';

export function getSoundPref() {
  return localStorage.getItem(SOUND_KEY) !== 'false';
}

export function setSoundPref(enabled) {
  localStorage.setItem(SOUND_KEY, String(enabled));
}
