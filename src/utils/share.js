// Share utilities for WhatsApp and Instagram
// Generates shareable text and images for auction results

export function generateShareText(teamName, players, purseRemaining) {
  let text = `🏏 *IPL AUCTION RESULTS*\n\n`;
  text += `Team: *${teamName}*\n`;
  text += `Players: ${players.length}\n`;
  text += `Purse Remaining: ₹${formatL(purseRemaining)}\n\n`;
  
  text += `📋 *Squad:*\n`;
  players.forEach((p, i) => {
    const emoji = p.role === 'BAT' ? '🏏' : p.role === 'BOWL' ? '🎳' : p.role === 'AR' ? '⭐' : '🧤';
    text += `${i + 1}. ${emoji} ${p.name} — ₹${formatL(p.soldPrice)}\n`;
  });

  text += `\n🎮 Play Virtual IPL Auction with your friends!`;
  return text;
}

export function generateMemeText(events) {
  const memes = [];
  
  events.forEach(event => {
    if (event.type === 'overpay') {
      memes.push(`💀 ${event.teamName} spent ₹${formatL(event.price)} on ${event.playerName}... BRO WHAT?!`);
    }
    if (event.type === 'steal') {
      memes.push(`🤫 ${event.teamName} got ${event.playerName} for just ₹${formatL(event.price)}... ABSOLUTE STEAL!`);
    }
    if (event.type === 'broke') {
      memes.push(`😅 ${event.teamName} went BROKE in Round ${event.round}... Purse management 101 failed!`);
    }
    if (event.type === 'bidwar') {
      memes.push(`🔥 ${event.team1} vs ${event.team2} — ${event.rounds} bid rounds for ${event.playerName}! INSANE WAR!`);
    }
    if (event.type === 'unsold_marquee') {
      memes.push(`😱 ${event.playerName} went UNSOLD! Nobody expected this!`);
    }
  });

  return memes;
}

export function shareToWhatsApp(text) {
  const encoded = encodeURIComponent(text);
  window.open(`https://wa.me/?text=${encoded}`, '_blank');
}

export function shareToTwitter(text) {
  const encoded = encodeURIComponent(text);
  window.open(`https://twitter.com/intent/tweet?text=${encoded}`, '_blank');
}

export function copyToClipboard(text) {
  navigator.clipboard.writeText(text);
}

// Generate a shareable image using Canvas API
export function generateShareCard(teamName, players, teamColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');

  // Background
  const gradient = ctx.createLinearGradient(0, 0, 0, 1920);
  gradient.addColorStop(0, '#060d1f');
  gradient.addColorStop(0.5, '#0b1428');
  gradient.addColorStop(1, '#0f0a1f');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1080, 1920);

  // Team color strip
  ctx.fillStyle = teamColor || '#7c3aed';
  ctx.fillRect(0, 0, 1080, 8);

  // Title
  ctx.fillStyle = '#f0f4ff';
  ctx.font = 'bold 60px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🏏 IPL AUCTION', 540, 120);

  // Team name
  ctx.fillStyle = teamColor || '#7c3aed';
  ctx.font = 'bold 48px Inter, sans-serif';
  ctx.fillText(teamName, 540, 200);

  // Players
  ctx.textAlign = 'left';
  ctx.font = '32px Inter, sans-serif';
  
  players.slice(0, 15).forEach((player, i) => {
    const y = 300 + i * 90;
    
    // Role badge
    const roleColors = { BAT: '#06b6d4', BOWL: '#f97316', AR: '#7c3aed', WK: '#10b981' };
    ctx.fillStyle = roleColors[player.role] || '#64748b';
    ctx.fillRect(60, y - 24, 80, 32);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 18px Inter, sans-serif';
    ctx.fillText(player.role, 72, y);

    // Name
    ctx.fillStyle = '#f0f4ff';
    ctx.font = '30px Inter, sans-serif';
    ctx.fillText(player.name, 160, y);

    // Price
    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 28px JetBrains Mono, monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`₹${formatL(player.soldPrice)}`, 1020, y);
    ctx.textAlign = 'left';
  });

  // Footer
  ctx.fillStyle = '#64748b';
  ctx.font = '24px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Virtual IPL Auction — Play with friends for free!', 540, 1860);

  return canvas.toDataURL('image/png');
}

export function downloadImage(dataUrl, filename = 'ipl-auction-squad.png') {
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  link.click();
}

function formatL(lakhs) {
  if (lakhs >= 100) return `${(lakhs / 100).toFixed(lakhs % 100 === 0 ? 0 : 1)} Cr`;
  return `${lakhs}L`;
}
