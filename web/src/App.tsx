import { Routes, Route, NavLink } from "react-router-dom";
import HomePage from "./pages/HomePage";
import TrendsPage from "./pages/TrendsPage";
import ProfilePage from "./pages/ProfilePage";

export default function App() {
  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="logo">◆</span> velnix
        </div>
        <nav>
          <NavLink to="/" end>Discover</NavLink>
          <NavLink to="/trends">Trends</NavLink>
          <NavLink to="/profile">Profile</NavLink>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/trends" element={<TrendsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Routes>
      </main>
      <footer className="footer">
        velnix · Zura Hack · $0 budget ·{" "}
        <a href="https://github.com/0xmists/velnix">github.com/0xmists/velnix</a>
      </footer>
    </div>
  );
}
