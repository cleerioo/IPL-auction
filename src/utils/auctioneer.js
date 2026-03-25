// AI Auctioneer Bot — witty commentary for Indian GenZ audience
// Returns contextual commentary based on auction events

const MARQUEE_PLAYERS = [
  'Virat Kohli', 'MS Dhoni', 'Rohit Sharma', 'Jasprit Bumrah',
  'Hardik Pandya', 'Rishabh Pant', 'Suryakumar Yadav', 'Rashid Khan',
  'Pat Cummins', 'Mitchell Starc', 'Ben Stokes', 'KL Rahul',
  'Ravindra Jadeja', 'Andre Russell', 'Shubman Gill', 'Jos Buttler',
  'Heinrich Klaasen', 'Travis Head', 'Yashasvi Jaiswal', 'Babar Azam'
];

function isMarquee(playerName) {
  return MARQUEE_PLAYERS.some(m => playerName.includes(m) || m.includes(playerName));
}

// Commentary when a player comes up for bidding
export function getPlayerIntroComment(player) {
  if (player.name === 'MS Dhoni') {
    return "🐐 Thala is here! The auction room just got louder. Mahi maar raha hai!";
  }
  if (player.name === 'Virat Kohli') {
    return "👑 King Kohli enters the arena! Will someone break the bank for him?";
  }
  if (player.name === 'Rohit Sharma') {
    return "🎯 Hitman is up! 5 IPL trophies, endless talent. Who's got the purse?";
  }
  if (player.name === 'Jasprit Bumrah') {
    return "🔥 BOOM BUMRAH! The deadliest yorker king in cricket history!";
  }
  if (player.name === 'Andre Russell') {
    return "💥 DRE RUSS! Universe boss of finishers. Prepare your wallets!";
  }
  if (player.name === 'Rashid Khan') {
    return "🌀 The Afghan spin wizard! You can't read him, but you can buy him!";
  }

  if (isMarquee(player.name)) {
    const lines = [
      `⭐ ${player.name} — a premium pick! This could get expensive...`,
      `🏏 ${player.name} steps up! Big player, bigger expectations.`,
      `💎 Marquee alert! ${player.name} is worth every lakh.`,
      `🔥 ${player.name} on the block! Who's feeling brave today?`,
    ];
    return lines[Math.floor(Math.random() * lines.length)];
  }

  if (player.role === 'BAT') {
    const lines = [
      `🏏 ${player.name} — can they anchor your innings?`,
      `📊 A batting talent! ${player.name} could be a steal.`,
      `🎯 ${player.name} at the crease. Time to build your top order!`,
    ];
    return lines[Math.floor(Math.random() * lines.length)];
  }

  if (player.role === 'BOWL') {
    const lines = [
      `🎳 ${player.name} — death overs specialist or powerplay threat?`,
      `⚡ Need wickets? ${player.name} could be your answer!`,
      `🔥 ${player.name} ready to bowl! Smart teams invest in bowling.`,
    ];
    return lines[Math.floor(Math.random() * lines.length)];
  }

  if (player.role === 'AR') {
    const lines = [
      `🌟 ${player.name} — bat AND bowl! All-rounders win tournaments.`,
      `💪 ${player.name} brings balance. The most valuable asset!`,
      `🏆 ${player.name} — the kind of player that changes matches.`,
    ];
    return lines[Math.floor(Math.random() * lines.length)];
  }

  if (player.role === 'WK') {
    const lines = [
      `🧤 ${player.name} — keeper-batter! Two skills, one slot.`,
      `🎯 Need a keeper? ${player.name} could solve your problems!`,
      `⚡ ${player.name} behind the stumps — aggression meets safety.`,
    ];
    return lines[Math.floor(Math.random() * lines.length)];
  }

  return `🏏 ${player.name} is up for grabs! Let the bidding begin.`;
}

// Commentary when a bid is placed
export function getBidComment(player, teamName, bidAmount, bidCount) {
  if (bidCount >= 5) {
    const lines = [
      `🔥 BIDDING WAR! ${teamName} won't back down — ₹${formatL(bidAmount)}!`,
      `💀 This is getting EXPENSIVE! ${teamName} raises to ₹${formatL(bidAmount)}!`,
      `😱 ${bidCount} bids and counting! ${teamName} at ₹${formatL(bidAmount)}!`,
      `🚀 ${teamName} going ALL IN at ₹${formatL(bidAmount)}! Who dares challenge?`,
    ];
    return lines[Math.floor(Math.random() * lines.length)];
  }

  if (bidAmount >= 1500) {
    const lines = [
      `💸 BIG MONEY! ${teamName} bids ₹${formatL(bidAmount)} for ${player.name}!`,
      `👀 ${teamName} is not playing around — ₹${formatL(bidAmount)}!`,
      `🤑 Deep pockets alert! ${teamName} at ₹${formatL(bidAmount)}!`,
    ];
    return lines[Math.floor(Math.random() * lines.length)];
  }

  const lines = [
    `${teamName} bids ₹${formatL(bidAmount)} for ${player.name}`,
    `${teamName} enters at ₹${formatL(bidAmount)}!`,
    `New bid! ${teamName} — ₹${formatL(bidAmount)}`,
  ];
  return lines[Math.floor(Math.random() * lines.length)];
}

// Commentary when sold
export function getSoldComment(player, teamName, soldPrice) {
  if (isMarquee(player.name)) {
    const lines = [
      `🏆 SOLD! ${player.name} goes to ${teamName} for ₹${formatL(soldPrice)}! What a signing!`,
      `💎 ${teamName} bags ${player.name} for ₹${formatL(soldPrice)}! Tournament-winning buy!`,
      `👏 ${player.name} SOLD to ${teamName}! That's a statement of intent!`,
    ];
    return lines[Math.floor(Math.random() * lines.length)];
  }

  if (soldPrice >= 1500) {
    return `💸 ${player.name} SOLD for ₹${formatL(soldPrice)} to ${teamName}! Big bucks!`;
  }

  if (soldPrice <= player.basePrice + 10) {
    return `🤫 STEAL! ${teamName} gets ${player.name} for just ₹${formatL(soldPrice)}! Smart buy.`;
  }

  return `✅ SOLD! ${player.name} → ${teamName} for ₹${formatL(soldPrice)}`;
}

// Commentary when unsold
export function getUnsoldComment(player) {
  if (isMarquee(player.name)) {
    return `😱 SHOCKING! ${player.name} goes UNSOLD! Nobody expected this!`;
  }
  const lines = [
    `❌ ${player.name} goes unsold. Better luck in the next round!`,
    `🤷 No takers for ${player.name}. Moving on...`,
    `❌ ${player.name} unsold. Sometimes the auction is cruel.`,
  ];
  return lines[Math.floor(Math.random() * lines.length)];
}

// Commentary for RTM
export function getRTMComment(player, teamName) {
  return `🃏 RTM ACTIVATED! ${teamName} uses Right to Match for ${player.name}! Clutch move!`;
}

// Achievement commentary
export function getAchievementComment(badge) {
  const comments = {
    'budget_king': "👑 BUDGET KING unlocked! Spending smart, winning smarter!",
    'big_spender': "💸 BIG SPENDER badge earned! Money talks in the IPL!",
    'overseas_expert': "🌍 OVERSEAS EXPERT! International flavor at its best!",
    'allrounder_collector': "💪 ALL-ROUNDER COLLECTOR! Balance is everything!",
    'pace_army': "⚡ PACE ARMY assembled! Death overs sorted!",
    'spin_wizard': "🌀 SPIN WIZARD squad! The turning point!",
    'first_buy': "🛒 First player bought! The journey begins!",
  };
  return comments[badge] || "🏆 Achievement unlocked!";
}

function formatL(lakhs) {
  if (lakhs >= 100) return `${(lakhs / 100).toFixed(lakhs % 100 === 0 ? 0 : 1)} Cr`;
  return `${lakhs}L`;
}

export default {
  getPlayerIntroComment,
  getBidComment,
  getSoldComment,
  getUnsoldComment,
  getRTMComment,
  getAchievementComment,
};
