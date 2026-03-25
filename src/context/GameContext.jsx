import { createContext, useContext, useReducer, useCallback, useEffect } from 'react';
import { getTheme, setTheme as saveTheme, getSoundPref, setSoundPref, saveAuction } from '../utils/storage';

const GameContext = createContext();

// Auction Modes
export const AUCTION_MODES = {
  classic: { name: 'Classic', icon: '🏏', desc: 'Standard auction', purse: 10000, timer: 15, pool: 'all' },
  speed: { name: 'Speed Auction', icon: '⚡', desc: '5s timer, top 50 players', purse: 5000, timer: 5, pool: 50 },
  mega: { name: 'Mega Auction', icon: '💎', desc: 'All players, ₹100 Cr purse', purse: 20000, timer: 20, pool: 'all' },
  random_budget: { name: 'Random Budget', icon: '🎲', desc: 'Each team gets random purse', purse: 'random', timer: 15, pool: 'all' },
  retention: { name: 'Retention Mode', icon: '🔄', desc: 'Retain 3 before auction', purse: 8000, timer: 15, pool: 'all', retentions: 3 },
};

const teamColorPalette = [
  '#7c3aed', '#10b981', '#f97316', '#06b6d4', '#f43f5e',
  '#eab308', '#8b5cf6', '#14b8a6', '#fb923c', '#e11d48',
];

function generateRoomCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

const initialState = {
  phase: 'landing', // landing | lobby | player-select | auction | results
  theme: getTheme(),
  soundEnabled: getSoundPref(),
  
  room: {
    name: '',
    code: '',
    isPublic: false,
    purse: 10000,
    squadSize: 15,
    bidTimer: 15,
    mode: 'classic',
    rtmPerTeam: 2,
  },

  teams: [],

  playerPool: [],

  auction: {
    currentPlayerIndex: 0,
    currentBid: 0,
    highestBidder: null,
    timerSeconds: 15,
    timerActive: false,
    isComplete: false,
    soldPlayers: [],
    unsoldPlayers: [],
    bidCount: 0,
    isBiddingWar: false,
    rtmActive: false,
    rtmTeamIndex: null,
    bidHistory: [], // [{teamIndex, teamName, amount}]
  },

  // Undo history
  actionHistory: [], // stores snapshots for undo

  // Wishlists per team
  wishlists: {}, // { teamIndex: [playerId, ...] }

  // Chat
  chatMessages: [],

  // Meme events (for shareable moments)
  memeEvents: [],

  // Public rooms (mock data for V1)
  publicRooms: [
    { id: 1, name: 'Cricket Legends Auction', players: 4, maxPlayers: 8, timeAgo: '2 min ago' },
    { id: 2, name: 'Office IPL 2025', players: 6, maxPlayers: 10, timeAgo: '5 min ago' },
    { id: 3, name: 'College Boys Auction', players: 3, maxPlayers: 6, timeAgo: '8 min ago' },
  ],
};

function gameReducer(state, action) {
  switch (action.type) {
    case 'CREATE_ROOM': {
      const { roomName, teamName, isPublic, purse, squadSize, bidTimer, mode } = action.payload;
      const modeConfig = AUCTION_MODES[mode || 'classic'];
      const actualPurse = purse || modeConfig.purse;
      
      return {
        ...state,
        phase: 'lobby',
        room: {
          name: roomName,
          code: generateRoomCode(),
          isPublic,
          purse: actualPurse === 'random' ? 10000 : actualPurse,
          squadSize: squadSize || 15,
          bidTimer: bidTimer || modeConfig.timer,
          mode: mode || 'classic',
          rtmPerTeam: 2,
        },
        teams: [{
          name: teamName,
          color: teamColorPalette[0],
          purse: actualPurse === 'random' 
            ? Math.floor(5000 + Math.random() * 10000) 
            : (actualPurse || 10000),
          players: [],
          rtmCards: 2,
          retentions: [],
          badges: [],
        }],
      };
    }

    case 'ADD_TEAM': {
      if (state.teams.length >= 10) return state;
      const newPurse = state.room.purse === 'random'
        ? Math.floor(5000 + Math.random() * 10000)
        : state.room.purse;
      return {
        ...state,
        teams: [...state.teams, {
          name: action.payload,
          color: teamColorPalette[state.teams.length % teamColorPalette.length],
          purse: newPurse,
          players: [],
          rtmCards: state.room.rtmPerTeam,
          retentions: [],
          badges: [],
        }],
      };
    }

    case 'ADD_TEAM_WITH_COLOR': {
      if (state.teams.length >= 10) return state;
      const { name: tplName, color: tplColor } = action.payload;
      const tplPurse = state.room.purse === 'random'
        ? Math.floor(5000 + Math.random() * 10000)
        : state.room.purse;
      return {
        ...state,
        teams: [...state.teams, {
          name: tplName,
          color: tplColor,
          purse: tplPurse,
          players: [],
          rtmCards: state.room.rtmPerTeam,
          retentions: [],
          badges: [],
        }],
      };
    }

    case 'REMOVE_TEAM': {
      return {
        ...state,
        teams: state.teams.filter((_, i) => i !== action.payload),
      };
    }

    case 'UPDATE_ROOM_SETTINGS': {
      const updated = { ...state.room, ...action.payload };
      const newTeams = state.teams.map(t => ({
        ...t,
        purse: action.payload.purse || t.purse,
        rtmCards: action.payload.rtmPerTeam ?? t.rtmCards,
      }));
      return { ...state, room: updated, teams: newTeams };
    }

    case 'SET_MODE': {
      const mode = action.payload;
      const config = AUCTION_MODES[mode];
      return {
        ...state,
        room: {
          ...state.room,
          mode,
          purse: config.purse === 'random' ? state.room.purse : config.purse,
          bidTimer: config.timer,
        },
      };
    }

    case 'SET_PLAYER_POOL':
      return { ...state, playerPool: action.payload };

    case 'START_AUCTION': {
      const firstPlayer = state.playerPool[0];
      return {
        ...state,
        phase: 'auction',
        auction: {
          ...state.auction,
          currentPlayerIndex: 0,
          currentBid: firstPlayer?.basePrice || 20,
          highestBidder: null,
          timerSeconds: state.room.bidTimer,
          timerActive: false,
          isComplete: false,
          soldPlayers: [],
          unsoldPlayers: [],
          bidCount: 0,
          isBiddingWar: false,
          rtmActive: false,
          rtmTeamIndex: null,
        },
      };
    }

    case 'PLACE_BID': {
      const { teamIndex, amount } = action.payload;
      const newBidCount = state.auction.bidCount + 1;
      const isBiddingWar = newBidCount >= 5;
      const bidTeam = state.teams[teamIndex];
      return {
        ...state,
        auction: {
          ...state.auction,
          currentBid: amount,
          highestBidder: teamIndex,
          timerSeconds: state.room.bidTimer,
          timerActive: true,
          bidCount: newBidCount,
          isBiddingWar,
          bidHistory: [...state.auction.bidHistory, {
            teamIndex,
            teamName: bidTeam?.name || 'Team',
            teamColor: bidTeam?.color || '#7c3aed',
            amount,
          }],
        },
      };
    }

    case 'TICK_TIMER':
      return {
        ...state,
        auction: {
          ...state.auction,
          timerSeconds: Math.max(0, state.auction.timerSeconds - 1),
        },
      };

    case 'MARK_SOLD': {
      const { currentPlayerIndex, currentBid, highestBidder, bidCount } = state.auction;
      const currentPlayer = state.playerPool[currentPlayerIndex];
      if (!currentPlayer || highestBidder === null) return state;

      // Save snapshot for undo
      const undoSnapshot = {
        type: 'sold',
        auction: { ...state.auction, bidHistory: [...state.auction.bidHistory] },
        teams: state.teams.map(t => ({ ...t, players: [...t.players] })),
        memeEvents: [...state.memeEvents],
      };

      const soldPlayer = { ...currentPlayer, soldPrice: currentBid };
      const newTeams = state.teams.map((team, i) => {
        if (i === highestBidder) {
          return {
            ...team,
            players: [...team.players, soldPlayer],
            purse: team.purse - currentBid,
          };
        }
        return team;
      });

      // Check for meme events
      const newMemeEvents = [...state.memeEvents];
      if (currentBid >= 1500) {
        newMemeEvents.push({
          type: 'overpay',
          teamName: state.teams[highestBidder].name,
          playerName: currentPlayer.name,
          price: currentBid,
        });
      }
      if (currentBid <= currentPlayer.basePrice + 5) {
        newMemeEvents.push({
          type: 'steal',
          teamName: state.teams[highestBidder].name,
          playerName: currentPlayer.name,
          price: currentBid,
        });
      }
      if (bidCount >= 7) {
        newMemeEvents.push({
          type: 'bidwar',
          team1: state.teams[highestBidder]?.name,
          team2: 'multiple teams',
          playerName: currentPlayer.name,
          rounds: bidCount,
        });
      }

      const nextPlayerIndex = currentPlayerIndex + 1;
      const isComplete = nextPlayerIndex >= state.playerPool.length;
      const nextPlayer = state.playerPool[nextPlayerIndex];

      return {
        ...state,
        teams: newTeams,
        memeEvents: newMemeEvents,
        actionHistory: [...state.actionHistory, undoSnapshot].slice(-5),
        auction: {
          ...state.auction,
          soldPlayers: [...state.auction.soldPlayers, {
            playerId: currentPlayer.id,
            teamIndex: highestBidder,
            soldPrice: currentBid,
            bidRounds: bidCount,
          }],
          currentPlayerIndex: nextPlayerIndex,
          currentBid: isComplete ? 0 : (nextPlayer?.basePrice || 20),
          highestBidder: null,
          timerSeconds: state.room.bidTimer,
          timerActive: false,
          isComplete,
          bidCount: 0,
          isBiddingWar: false,
          rtmActive: false,
          rtmTeamIndex: null,
          bidHistory: [],
        },
      };
    }

    case 'MARK_UNSOLD': {
      const { currentPlayerIndex } = state.auction;
      const currentPlayer = state.playerPool[currentPlayerIndex];
      if (!currentPlayer) return state;

      // Save snapshot for undo
      const undoUnsoldSnapshot = {
        type: 'unsold',
        auction: { ...state.auction, bidHistory: [...state.auction.bidHistory] },
        teams: state.teams.map(t => ({ ...t, players: [...t.players] })),
        memeEvents: [...state.memeEvents],
      };

      // Meme event for marquee unsold
      const newMemeEvents2 = [...state.memeEvents];
      if (currentPlayer.basePrice >= 200) {
        newMemeEvents2.push({
          type: 'unsold_marquee',
          playerName: currentPlayer.name,
        });
      }

      const nextPlayerIndex2 = currentPlayerIndex + 1;
      const isComplete2 = nextPlayerIndex2 >= state.playerPool.length;
      const nextPlayer2 = state.playerPool[nextPlayerIndex2];

      return {
        ...state,
        memeEvents: newMemeEvents2,
        actionHistory: [...state.actionHistory, undoUnsoldSnapshot].slice(-5),
        auction: {
          ...state.auction,
          unsoldPlayers: [...state.auction.unsoldPlayers, currentPlayer.id],
          currentPlayerIndex: nextPlayerIndex2,
          currentBid: isComplete2 ? 0 : (nextPlayer2?.basePrice || 20),
          highestBidder: null,
          timerSeconds: state.room.bidTimer,
          timerActive: false,
          isComplete: isComplete2,
          bidCount: 0,
          isBiddingWar: false,
          rtmActive: false,
          rtmTeamIndex: null,
          bidHistory: [],
        },
      };
    }

    case 'UNDO_LAST_ACTION': {
      if (state.actionHistory.length === 0) return state;
      const snapshot = state.actionHistory[state.actionHistory.length - 1];
      return {
        ...state,
        teams: snapshot.teams,
        memeEvents: snapshot.memeEvents,
        actionHistory: state.actionHistory.slice(0, -1),
        auction: {
          ...snapshot.auction,
          soldPlayers: snapshot.type === 'sold'
            ? state.auction.soldPlayers.slice(0, -1)
            : state.auction.soldPlayers,
          unsoldPlayers: snapshot.type === 'unsold'
            ? state.auction.unsoldPlayers.slice(0, -1)
            : state.auction.unsoldPlayers,
        },
      };
    }

    case 'TOGGLE_WISHLIST': {
      const { teamIndex: wlTeam, playerId: wlPlayer } = action.payload;
      const currentList = state.wishlists[wlTeam] || [];
      const hasPlayer = currentList.includes(wlPlayer);
      return {
        ...state,
        wishlists: {
          ...state.wishlists,
          [wlTeam]: hasPlayer
            ? currentList.filter(id => id !== wlPlayer)
            : [...currentList, wlPlayer],
        },
      };
    }

    case 'ACTIVATE_RTM': {
      const { teamIndex } = action.payload;
      const team = state.teams[teamIndex];
      if (!team || team.rtmCards <= 0) return state;

      return {
        ...state,
        teams: state.teams.map((t, i) => 
          i === teamIndex ? { ...t, rtmCards: t.rtmCards - 1 } : t
        ),
        auction: {
          ...state.auction,
          rtmActive: true,
          rtmTeamIndex: teamIndex,
          highestBidder: teamIndex,
        },
      };
    }

    case 'SEND_CHAT': {
      return {
        ...state,
        chatMessages: [...state.chatMessages, {
          id: Date.now(),
          ...action.payload,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }].slice(-100), // Keep last 100
      };
    }

    case 'SET_THEME': {
      saveTheme(action.payload);
      return { ...state, theme: action.payload };
    }

    case 'SET_SOUND': {
      setSoundPref(action.payload);
      return { ...state, soundEnabled: action.payload };
    }

    case 'SAVE_AUCTION': {
      saveAuction({
        roomName: state.room.name,
        teams: state.teams,
        totalPlayers: state.playerPool.length,
        soldCount: state.auction.soldPlayers.length,
        unsoldCount: state.auction.unsoldPlayers.length,
        mode: state.room.mode,
      });
      return state;
    }

    case 'RESET_GAME':
      return {
        ...initialState,
        theme: state.theme,
        soundEnabled: state.soundEnabled,
        actionHistory: [],
        wishlists: {},
      };

    default:
      return state;
  }
}

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  // Apply theme on mount
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
  }, [state.theme]);

  const createRoom = useCallback((payload) => dispatch({ type: 'CREATE_ROOM', payload }), []);
  const addTeam = useCallback((name) => dispatch({ type: 'ADD_TEAM', payload: name }), []);
  const removeTeam = useCallback((i) => dispatch({ type: 'REMOVE_TEAM', payload: i }), []);
  const updateRoomSettings = useCallback((s) => dispatch({ type: 'UPDATE_ROOM_SETTINGS', payload: s }), []);
  const setMode = useCallback((m) => dispatch({ type: 'SET_MODE', payload: m }), []);
  const setPlayerPool = useCallback((p) => dispatch({ type: 'SET_PLAYER_POOL', payload: p }), []);
  const startAuction = useCallback(() => dispatch({ type: 'START_AUCTION' }), []);
  const placeBid = useCallback((teamIndex, amount) => dispatch({ type: 'PLACE_BID', payload: { teamIndex, amount } }), []);
  const tickTimer = useCallback(() => dispatch({ type: 'TICK_TIMER' }), []);
  const markSold = useCallback(() => dispatch({ type: 'MARK_SOLD' }), []);
  const markUnsold = useCallback(() => dispatch({ type: 'MARK_UNSOLD' }), []);
  const activateRTM = useCallback((teamIndex) => dispatch({ type: 'ACTIVATE_RTM', payload: { teamIndex } }), []);
  const sendChat = useCallback((msg) => dispatch({ type: 'SEND_CHAT', payload: msg }), []);
  const setThemeAction = useCallback((t) => dispatch({ type: 'SET_THEME', payload: t }), []);
  const setSoundAction = useCallback((s) => dispatch({ type: 'SET_SOUND', payload: s }), []);
  const saveAuctionAction = useCallback(() => dispatch({ type: 'SAVE_AUCTION' }), []);
  const resetGame = useCallback(() => dispatch({ type: 'RESET_GAME' }), []);
  const undoLastAction = useCallback(() => dispatch({ type: 'UNDO_LAST_ACTION' }), []);
  const addTeamWithColor = useCallback((name, color) => dispatch({ type: 'ADD_TEAM_WITH_COLOR', payload: { name, color } }), []);
  const toggleWishlist = useCallback((teamIndex, playerId) => dispatch({ type: 'TOGGLE_WISHLIST', payload: { teamIndex, playerId } }), []);

  return (
    <GameContext.Provider value={{
      ...state,
      createRoom, addTeam, addTeamWithColor, removeTeam, updateRoomSettings, setMode,
      setPlayerPool, startAuction, placeBid, tickTimer, markSold, markUnsold,
      activateRTM, sendChat, setTheme: setThemeAction, setSound: setSoundAction,
      saveAuction: saveAuctionAction, resetGame, undoLastAction, toggleWishlist,
    }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}

export default GameContext;
