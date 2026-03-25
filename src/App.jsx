import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { GameProvider } from './context/GameContext';
import { AuthProvider } from './context/AuthContext';
import LandingPage from './pages/LandingPage';
import LobbyPage from './pages/LobbyPage';
import PlayerSelection from './pages/PlayerSelection';
import AuctionRoom from './pages/AuctionRoom';
import HistoryPage from './pages/HistoryPage';
import './index.css';

function App() {
  return (
    <AuthProvider>
      <GameProvider>
        <Router>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/lobby" element={<LobbyPage />} />
            <Route path="/players" element={<PlayerSelection />} />
            <Route path="/auction" element={<AuctionRoom />} />
            <Route path="/history" element={<HistoryPage />} />
          </Routes>
        </Router>
      </GameProvider>
    </AuthProvider>
  );
}

export default App;
