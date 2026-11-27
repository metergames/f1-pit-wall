import { HashRouter, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import SeasonSelection from './pages/SeasonSelection';
import SeasonOverview from './pages/SeasonOverview';
import Races from './pages/Races';
import Drivers from './pages/Drivers';

export default function App() {
  return (
    <HashRouter>
      <aside className="data-outage" aria-label="Live data status">
        <div className="data-outage-inner">
          <strong>Live F1 data is unavailable</strong>
          <p>Pit Wall previously loaded schedules, results, and standings from f1api.dev. The API’s deployment is paused, and there’s no confirmed date for its return.</p>
        </div>
      </aside>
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
