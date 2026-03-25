// Sound Effects Manager for IPL Auction
// Uses Web Audio API for low-latency sound generation

class SoundManager {
  constructor() {
    this.audioContext = null;
    this.enabled = true;
    this.volume = 0.6;
    // Per-category controls
    this.categories = {
      bids: true,
      timer: true,
      celebrations: true,
      ui: true,
    };
  }

  init() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  setEnabled(enabled) {
    this.enabled = enabled;
  }

  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, vol));
  }

  setCategoryEnabled(category, enabled) {
    if (category in this.categories) {
      this.categories[category] = enabled;
    }
  }

  getCategories() {
    return { ...this.categories };
  }

  canPlay(category) {
    return this.enabled && this.categories[category];
  }

  // Play a tone with specific frequency and duration
  playTone(frequency, duration, type = 'sine', volumeMod = 1) {
    this.init();
    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();
    osc.connect(gain);
    gain.connect(this.audioContext.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
    gain.gain.setValueAtTime(this.volume * volumeMod, this.audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
    osc.start();
    osc.stop(this.audioContext.currentTime + duration);
  }

  // 🔨 Gavel slam - SOLD!
  gavelSlam() {
    if (!this.canPlay('celebrations')) return;
    this.playTone(80, 0.15, 'sine', 1.2);
    setTimeout(() => this.playTone(120, 0.08, 'square', 0.8), 50);
    setTimeout(() => this.playTone(60, 0.3, 'sine', 0.5), 100);
  }

  // 💰 Bid placed
  bidSound() {
    if (!this.canPlay('bids')) return;
    this.playTone(600, 0.08, 'sine', 0.5);
    setTimeout(() => this.playTone(800, 0.08, 'sine', 0.5), 60);
    setTimeout(() => this.playTone(1000, 0.12, 'sine', 0.4), 120);
  }

  // ⏱️ Timer tick (last 5 seconds)
  timerTick() {
    if (!this.canPlay('timer')) return;
    this.playTone(1200, 0.05, 'sine', 0.3);
  }

  // 🚨 Timer warning (last 3 seconds)
  timerWarning() {
    if (!this.canPlay('timer')) return;
    this.playTone(800, 0.08, 'square', 0.4);
    setTimeout(() => this.playTone(1000, 0.08, 'square', 0.4), 100);
  }

  // ❌ Unsold buzzer
  unsoldBuzzer() {
    if (!this.canPlay('celebrations')) return;
    this.playTone(200, 0.3, 'sawtooth', 0.4);
    setTimeout(() => this.playTone(150, 0.4, 'sawtooth', 0.3), 200);
  }

  // 🔥 Bidding war activated
  biddingWarSound() {
    if (!this.canPlay('celebrations')) return;
    [400, 500, 600, 700, 800, 900, 1000].forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, 0.08, 'sine', 0.4), i * 50);
    });
  }

  // 🎉 Celebration / confetti
  celebrationSound() {
    if (!this.canPlay('celebrations')) return;
    this.playTone(523, 0.3, 'sine', 0.4);
    setTimeout(() => this.playTone(659, 0.3, 'sine', 0.4), 100);
    setTimeout(() => this.playTone(784, 0.3, 'sine', 0.4), 200);
    setTimeout(() => this.playTone(1047, 0.5, 'sine', 0.5), 300);
  }

  // 🏏 Auction start fanfare
  auctionStartFanfare() {
    if (!this.canPlay('celebrations')) return;
    const notes = [523, 659, 784, 1047, 784, 1047];
    notes.forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, 0.15, 'sine', 0.5), i * 120);
    });
  }

  // 🖱️ Button click
  clickSound() {
    if (!this.canPlay('ui')) return;
    this.playTone(800, 0.03, 'sine', 0.2);
  }

  // 💬 Chat message
  chatSound() {
    if (!this.canPlay('ui')) return;
    this.playTone(1200, 0.04, 'sine', 0.2);
    setTimeout(() => this.playTone(1400, 0.04, 'sine', 0.15), 50);
  }

  // 🏆 Achievement unlocked
  achievementSound() {
    if (!this.canPlay('celebrations')) return;
    const notes = [523, 659, 784, 1047, 1319];
    notes.forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, 0.2, 'sine', 0.4), i * 100);
    });
  }

  // 📢 RTM activated
  rtmSound() {
    if (!this.canPlay('bids')) return;
    this.playTone(400, 0.1, 'square', 0.5);
    setTimeout(() => this.playTone(600, 0.1, 'square', 0.5), 120);
    setTimeout(() => this.playTone(800, 0.2, 'square', 0.6), 240);
  }
}

// Singleton
const soundManager = new SoundManager();
export default soundManager;
