// Achievement Badge System
// Checks auction state and awards badges based on team performance

export const BADGES = {
  first_buy: {
    id: 'first_buy',
    icon: '🛒',
    name: 'First Blood',
    desc: 'Bought your first player',
  },
  budget_king: {
    id: 'budget_king',
    icon: '👑',
    name: 'Budget King',
    desc: 'Won 3+ players at base price',
  },
  big_spender: {
    id: 'big_spender',
    icon: '💸',
    name: 'Big Spender',
    desc: 'Spent ₹10 Cr+ on a single player',
  },
  overseas_expert: {
    id: 'overseas_expert',
    icon: '🌍',
    name: 'Overseas Expert',
    desc: 'Bought 4+ overseas players',
  },
  allrounder_collector: {
    id: 'allrounder_collector',
    icon: '💪',
    name: 'All-Rounder Collector',
    desc: 'Bought 3+ all-rounders',
  },
  pace_army: {
    id: 'pace_army',
    icon: '⚡',
    name: 'Pace Army',
    desc: 'Bought 4+ bowlers',
  },
  spin_wizard: {
    id: 'spin_wizard',
    icon: '🌀',
    name: 'Spin King',
    desc: 'Bought 3+ spinners/all-rounders',
  },
  squad_complete: {
    id: 'squad_complete',
    icon: '🏆',
    name: 'Squad Complete',
    desc: 'Filled your entire squad',
  },
  steal_master: {
    id: 'steal_master',
    icon: '🤫',
    name: 'Steal Master',
    desc: 'Won 5+ players below ₹1 Cr',
  },
  bidding_war_survivor: {
    id: 'bidding_war_survivor',
    icon: '🔥',
    name: 'War Survivor',
    desc: 'Won a player after 5+ bid rounds',
  },
  marquee_hunter: {
    id: 'marquee_hunter',
    icon: '⭐',
    name: 'Marquee Hunter',
    desc: 'Bought 3+ marquee (₹2Cr+ base) players',
  },
  broke_but_won: {
    id: 'broke_but_won',
    icon: '😅',
    name: 'Broke but Happy',
    desc: 'Ended with less than ₹50L remaining',
  },
};

const MARQUEE_NAMES = [
  'Virat Kohli', 'MS Dhoni', 'Rohit Sharma', 'Jasprit Bumrah',
  'Hardik Pandya', 'Rishabh Pant', 'Suryakumar Yadav', 'Rashid Khan',
  'Pat Cummins', 'Mitchell Starc', 'Ben Stokes', 'KL Rahul',
];

// Check all badges for a team
export function checkBadges(team, squadSize) {
  const earned = [];
  const players = team.players || [];

  if (players.length >= 1) {
    earned.push('first_buy');
  }

  const basePriceBuys = players.filter(p => p.soldPrice <= p.basePrice + 5);
  if (basePriceBuys.length >= 3) earned.push('budget_king');

  const bigBuys = players.filter(p => p.soldPrice >= 1000);
  if (bigBuys.length >= 1) earned.push('big_spender');

  const overseas = players.filter(p => p.country !== 'India');
  if (overseas.length >= 4) earned.push('overseas_expert');

  const allrounders = players.filter(p => p.role === 'AR');
  if (allrounders.length >= 3) earned.push('allrounder_collector');

  const bowlers = players.filter(p => p.role === 'BOWL');
  if (bowlers.length >= 4) earned.push('pace_army');

  const spinAllrounders = players.filter(p => p.role === 'AR' || p.role === 'BOWL');
  if (spinAllrounders.length >= 3) earned.push('spin_wizard');

  if (players.length >= squadSize) earned.push('squad_complete');

  const steals = players.filter(p => p.soldPrice < 100);
  if (steals.length >= 5) earned.push('steal_master');

  const marquees = players.filter(p => p.basePrice >= 200);
  if (marquees.length >= 3) earned.push('marquee_hunter');

  if (team.purse < 50) earned.push('broke_but_won');

  return earned;
}

export default BADGES;
