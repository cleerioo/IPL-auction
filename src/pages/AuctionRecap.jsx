import { useState, useEffect } from 'react';
import './AuctionRecap.css';

export default function AuctionRecap({ memes, onComplete }) {
  const [currentMemeIndex, setCurrentMemeIndex] = useState(0);

  useEffect(() => {
    if (!memes || memes.length === 0) {
      onComplete();
      return;
    }

    const timer = setTimeout(() => {
      if (currentMemeIndex < memes.length - 1) {
        setCurrentMemeIndex(prev => prev + 1);
      } else {
        onComplete();
      }
    }, 4000);

    return () => clearTimeout(timer);
  }, [currentMemeIndex, memes, onComplete]);

  if (!memes || memes.length === 0) return null;

  return (
    <div className="auction-recap-overlay" onClick={onComplete}>
      <div className="recap-content slide-in-bottom" key={currentMemeIndex}>
        <div className="recap-badge">HIGHLIGHT</div>
        <h2 className="recap-text font-display">{memes[currentMemeIndex]}</h2>
        <div className="recap-progress">
          <div className="recap-progress-bar" style={{ animationDuration: '4s' }}></div>
        </div>
        <div className="recap-skip">Click to skip</div>
      </div>
    </div>
  );
}
