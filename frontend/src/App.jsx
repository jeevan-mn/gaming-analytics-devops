import { useEffect, useMemo, useState } from "react";
import {
  Activity, Users, Trophy, Target, Plus, Search,
  LayoutDashboard, Gamepad2, BarChart3, Clock3,
  MapPin, Crosshair, X, CheckCircle2
} from "lucide-react";
import "./App.css";

function App() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [activePage, setActivePage] = useState("Overview");

  const [form, setForm] = useState({
    player: "", agent: "Jett", map: "Ascent",
    kills: "", deaths: "", assists: "", result: "Win"
  });

  useEffect(() => {
    fetch("http://localhost:8080/api/matches")
      .then((response) => {
        if (!response.ok) throw new Error("Failed to fetch matches from backend");
        return response.json();
      })
      .then((data) => {
        setMatches(data);
        setApiError("");
      })
      .catch((error) => {
        console.error("API Error:", error);
        setApiError("Unable to load matches from backend. Check that Spring Boot is running on port 8080.");
      })
      .finally(() => setLoading(false));
  }, []);

  const players = useMemo(() => {
    const grouped = {};
    matches.forEach((m) => {
      if (!grouped[m.player]) {
        grouped[m.player] = {
          player: m.player, matches: 0, wins: 0, kills: 0, deaths: 0, assists: 0
        };
      }
      const p = grouped[m.player];
      p.matches++;
      p.wins += m.result === "Win" ? 1 : 0;
      p.kills += Number(m.kills) || 0;
      p.deaths += Number(m.deaths) || 0;
      p.assists += Number(m.assists) || 0;
    });
    return Object.values(grouped)
      .map((p) => ({
        ...p,
        winRate: (p.wins / p.matches) * 100,
        kd: p.deaths ? p.kills / p.deaths : p.kills
      }))
      .sort((a, b) => b.winRate - a.winRate);
  }, [matches]);

  const totalWins = matches.filter((m) => m.result === "Win").length;
  const averageWinRate = matches.length ? Math.round((totalWins / matches.length) * 100) : 0;
  const filteredMatches = matches.filter((m) =>
    (m.player || "").toLowerCase().includes(search.toLowerCase())
  );


async function handleSubmit(e) {
  e.preventDefault();

  if (!form.player.trim()) return;

  const newMatch = {
    player: form.player.trim(),
    agent: form.agent,
    map: form.map,
    kills: Number(form.kills),
    deaths: Number(form.deaths),
    assists: Number(form.assists),
    result: form.result
  };

  try {
    const response = await fetch("http://localhost:8080/api/matches", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(newMatch)
    });

    if (!response.ok) {
      throw new Error("Failed to save match");
    }

    const updatedMatches = await response.json();
    setMatches(updatedMatches);

    setForm({
      player: "",
      agent: "Jett",
      map: "Ascent",
      kills: "",
      deaths: "",
      assists: "",
      result: "Win"
    });

    setShowForm(false);
    setNotice("Match saved successfully to SQLite!");

    setTimeout(() => setNotice(""), 3000);

  } catch (error) {
    console.error("Save Match Error:", error);
    setNotice("Failed to save match. Check backend.");
  }
}


  const navItems = [
    { name: "Overview", icon: <LayoutDashboard size={18} /> },
    { name: "Players", icon: <Users size={18} /> },
    { name: "Analytics", icon: <BarChart3 size={18} /> },
    { name: "Match History", icon: <Clock3 size={18} /> }
  ];

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Gamepad2 size={23} /></div>
          <div>
            <h2>GAME<span>STATS</span></h2>
            <small>ANALYTICS PLATFORM</small>
          </div>
        </div>
        <div className="nav-label">MENU</div>
        <nav>
          {navItems.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${activePage === item.name ? "active" : ""}`}
              onClick={() => setActivePage(item.name)}
              type="button"
            >
              {item.icon}{item.name}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="online-dot" /><span>Analytics system online</span>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <div className="breadcrumb">GAMING / <span>{activePage.toUpperCase()}</span></div>
            <h1>{activePage === "Overview" ? "Dashboard" : activePage}</h1>
            <p>
              {activePage === "Players" && "View player rankings and performance."}
              {activePage === "Analytics" && "Analyze gaming performance and statistics."}
              {activePage === "Match History" && "Browse and search recorded matches."}
              {activePage === "Overview" && "Track player performance and match statistics."}
            </p>
          </div>
          <button className="primary-btn" onClick={() => setShowForm(true)}>
            <Plus size={18} /> Add Match
          </button>
        </header>

        {notice && <div className="notice"><CheckCircle2 size={17} /> {notice}</div>}
        {loading && <div className="notice">Loading matches from SQLite...</div>}
        {apiError && <div className="notice">{apiError}</div>}

        {(activePage === "Overview" || activePage === "Analytics") && (
          <section className="stats-grid">
            <StatCard icon={<Users />} label="TOTAL PLAYERS" value={players.length} detail="Unique players" />
            <StatCard icon={<Activity />} label="MATCHES PLAYED" value={matches.length} detail="Recorded matches" />
            <StatCard icon={<Trophy />} label="WIN RATE" value={`${averageWinRate}%`} detail={`${totalWins} matches won`} />
            <StatCard icon={<Target />} label="TOTAL KILLS" value={matches.reduce((s, m) => s + (Number(m.kills) || 0), 0)} detail="Across all matches" />
          </section>
        )}

        {(activePage === "Overview" || activePage === "Players") && (
          <section className="panel leaderboard-panel">
            <div className="panel-heading">
              <div><h3>Player Leaderboard</h3><p>Ranked by win rate</p></div>
              <Trophy className="heading-icon" size={20} />
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr>
                  <th>RANK</th><th>PLAYER</th><th>MATCHES</th><th>WINS</th><th>WIN RATE</th><th>K/D</th>
                </tr></thead>
                <tbody>
                  {players.map((p, i) => (
                    <tr key={p.player}>
                      <td><span className={`rank rank-${i + 1}`}>#{i + 1}</span></td>
                      <td className="player-name">{p.player}</td><td>{p.matches}</td><td>{p.wins}</td>
                      <td><div className="rate-cell">
                        <span>{p.winRate.toFixed(0)}%</span>
                        <div className="rate-track"><div style={{ width: `${p.winRate}%` }} /></div>
                      </div></td>
                      <td>{p.kd.toFixed(2)}</td>
                    </tr>
                  ))}
                  {players.length === 0 && !loading && (
                    <tr><td colSpan="6" className="empty">No player data available.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {(activePage === "Overview" || activePage === "Analytics") && (
          <section className="content-grid">
            <div className="panel performance-panel">
              <div className="panel-heading">
                <div><h3>Match Summary</h3><p>Overall performance</p></div>
                <Crosshair className="heading-icon" size={20} />
              </div>
              <div className="summary-number">{averageWinRate}%</div>
              <p className="summary-caption">Overall win rate</p>
              <div className="summary-track"><div style={{ width: `${averageWinRate}%` }} /></div>
              <div className="summary-details">
                <div><span>Wins</span><strong>{totalWins}</strong></div>
                <div><span>Losses</span><strong>{matches.length - totalWins}</strong></div>
              </div>
              <div className="summary-footer"><Activity size={16} /> Based on all recorded matches</div>
            </div>
          </section>
        )}

        {(activePage === "Overview" || activePage === "Match History") && (
          <section className="panel history-panel">
            <div className="panel-heading history-heading">
              <div><h3>Recent Matches</h3><p>Latest recorded player performances</p></div>
              <div className="search-box">
                <Search size={16} />
                <input placeholder="Search player..." value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr>
                  <th>PLAYER</th><th>AGENT</th><th>MAP</th><th>KILLS</th><th>DEATHS</th><th>ASSISTS</th><th>RESULT</th>
                </tr></thead>
                <tbody>
                  {filteredMatches.map((m) => (
                    <tr key={m.id}>
                      <td className="player-name">{m.player}</td><td>{m.agent}</td>
                      <td><MapPin size={13} className="inline-icon" /> {m.map}</td>
                      <td>{m.kills}</td><td>{m.deaths}</td><td>{m.assists}</td>
                      <td><span className={`result ${(m.result || "").toLowerCase()}`}>{m.result}</span></td>
                    </tr>
                  ))}
                  {filteredMatches.length === 0 && (
                    <tr><td colSpan="7" className="empty">{loading ? "Loading matches..." : "No matches found."}</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}
        <footer>GAMESTATS <span>•</span> GAMING ANALYTICS PLATFORM</footer>
      </main>

      {showForm && (
        <div className="modal-backdrop" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-heading">
              <div><h2>Add Match Data</h2><p>Enter the player's match statistics.</p></div>
              <button className="close-btn" onClick={() => setShowForm(false)} type="button"><X /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <label>Player Name</label>
              <input required placeholder="Enter player name" value={form.player}
                onChange={(e) => setForm({ ...form, player: e.target.value })} />
              <div className="form-row">
                <div>
                  <label>Agent</label>
                  <select value={form.agent} onChange={(e) => setForm({ ...form, agent: e.target.value })}>
                    {["Jett", "Reyna", "Sage", "Raze", "Omen", "Sova", "Phoenix", "Killjoy", "Other"].map((x) => <option key={x}>{x}</option>)}
                  </select>
                </div>
                <div>
                  <label>Map</label>
                  <select value={form.map} onChange={(e) => setForm({ ...form, map: e.target.value })}>
                    {["Ascent", "Bind", "Haven", "Split", "Lotus", "Sunset", "Abyss", "Other"].map((x) => <option key={x}>{x}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-row three">
                <div><label>Kills</label><input required type="number" min="0" value={form.kills} onChange={(e) => setForm({ ...form, kills: e.target.value })} /></div>
                <div><label>Deaths</label><input required type="number" min="0" value={form.deaths} onChange={(e) => setForm({ ...form, deaths: e.target.value })} /></div>
                <div><label>Assists</label><input required type="number" min="0" value={form.assists} onChange={(e) => setForm({ ...form, assists: e.target.value })} /></div>
              </div>
              <label>Match Result</label>
              <select value={form.result} onChange={(e) => setForm({ ...form, result: e.target.value })}>
                <option>Win</option><option>Loss</option>
              </select>
              <button className="primary-btn submit-btn" type="submit"><Plus size={17} /> Save Match</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value, detail }) {
  return (
    <div className="stat-card">
      <div className="stat-top"><span>{label}</span><div className="stat-icon">{icon}</div></div>
      <div className="stat-value">{value}</div>
      <div className="stat-detail">{detail}</div>
    </div>
  );
}

export default App;
