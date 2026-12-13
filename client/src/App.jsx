import { useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuthStore } from './store/useAuthStore';

import Home from './pages/Home';
import SolarSystem from './pages/SolarSystem';
import PlanetDetail from './pages/PlanetDetail';
import Asteroids from './pages/Asteroids';
import OrbitAi from './pages/OrbitAi';
import Missions from './pages/Missions';
import Simulator from './pages/Simulator';
import Discoveries from './pages/Discoveries';
import Learn from './pages/Learn';
import About from './pages/About';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import Dashboard from './pages/Dashboard';
import NotFound from './pages/NotFound';

export default function App() {
  const fetchMe = useAuthStore((s) => s.fetchMe);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/solar-system" element={<SolarSystem />} />
          <Route path="/solar-system/:slug" element={<PlanetDetail />} />
          <Route path="/asteroids" element={<Asteroids />} />
          <Route path="/orbit-ai" element={<OrbitAi />} />
          <Route
            path="/missions"
            element={
              <ProtectedRoute>
                <Missions />
              </ProtectedRoute>
            }
          />
          <Route path="/simulator" element={<Simulator />} />
          <Route path="/discoveries" element={<Discoveries />} />
          <Route path="/learn" element={<Learn />} />
          <Route path="/about" element={<About />} />
          <Route path="/sign-in" element={<SignIn />} />
          <Route path="/sign-up" element={<SignUp />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
