import { useSyncExternalStore } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import SeasonSelection from './pages/SeasonSelection';
import SeasonOverview from './pages/SeasonOverview';
import Races from './pages/Races';
import Drivers from './pages/Drivers';
import { isUsingSavedSeason, subscribeToSavedSeason } from './services/f1-api';

export default function App() {
  const usingSavedSeason = useSyncExternalStore(subscribeToSavedSeason, isUsingSavedSeason);

  return (
    <HashRouter>
      {usingSavedSeason && (
        <aside className="data-outage" role="status">
          <div className="data-outage-inner">
            <strong>Live F1 data isn’t responding</strong>
            <p>You’re looking at a saved copy of the last full season. Reload the page to try live data again.</p>
          </div>
        </aside>
      )}
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/seasons" element={<SeasonSelection />} />
        
        <Route path="/overview" element={<SeasonOverview />} />
        <Route path="/races" element={<Races />} />
        <Route path="/drivers" element={<Drivers />} />
      </Routes>
    </HashRouter>
  );
}
