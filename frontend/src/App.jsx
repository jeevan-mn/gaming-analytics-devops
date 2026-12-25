
import { useMemo, useState } from "react";
import {
  Activity, Users, Trophy, Target, Plus, Search,
  LayoutDashboard, Gamepad2, BarChart3, Clock3,
  MapPin, Crosshair, X, CheckCircle2
} from "lucide-react";
import "./App.css";

const initialMatches = [
  { id: 1, player: "Alpha", agent: "Jett", map: "Ascent", kills: 24, deaths: 15, assists: 6, result: "Win" },
  { id: 2, player: "Charlie", agent: "Reyna", map: "Bind", kills: 28, deaths: 12, assists: 4, result: "Win" },
  { id: 3, player: "Bravo", agent: "Omen", map: "Haven", kills: 12, deaths: 18, assists: 9, result: "Loss" },
  { id: 4, player: "Alpha", agent: "Raze", map: "Split", kills: 18, deaths: 20, assists: 4, result: "Loss" },
  { id: 5, player: "Charlie", agent: "Sage", map: "Lotus", kills: 21, deaths: 14, assists: 8, result: "Win" },
  { id: 6, player: "Delta", agent: "Phoenix", map: "Ascent", kills: 31, deaths: 13, assists: 3, result: "Win" },
];

function App() {
  const [matches, setMatches] = useState(initialMatches);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");

  const [form, setForm] = useState({
    player: "", agent: "Jett", map: "Ascent",
    kills: "", deaths: "", assists: "", result: "Win"
  });

  const players = useMemo(() => {
    const grouped = {};

    matches.forEach((m) => {
      if (!grouped[m.player]) {
        grouped[m.player] = {
          player: m.player, matches: 0, wins: 0,
          kills: 0, deaths: 0, assists: 0
        };
      }

      const p = grouped[m.player];
      p.matches++;
      p.wins += m.result === "Win" ? 1 : 0;
      p.kills += m.kills;
      p.deaths += m.deaths;
      p.assists += m.assists;
    });

    return Object.values(grouped)
      .map((p) => ({
        ...p,
        winRate: (p.wins / p.matches) * 100,
        kd: p.deaths ? p.kills / p.deaths : p.kills
      }))
      .sort((a, b) => b.winRate - a.winRate);
  }, [matches]);

  const totalWins = matches.filter(m => m.result === "Win").length;
  const averageWinRate = matches.length
    ? Math.round((totalWins / matches.length) * 100) : 0;

  const filteredMatches = matches.filter(m =>
    m.player.toLowerCase().includes(search.toLowerCase())
  );

  function handleSubmit(e) {
    e.preventDefault();

    if (!form.player.trim()) return;

    const newMatch = {
      ...form,
      id: Date.now(),
      player: form.player.trim(),
      kills: Number(form.kills),
      deaths: Number(form.deaths),
      assists: Number(form.assists),
    };

    setMatches(prev => [newMatch, ...prev]);
    setForm({
      player: "", agent: "Jett", map: "Ascent",
      kills: "", deaths: "", assists: "", result: "Win"
    });
    setShowForm(false);
    setNotice("Match added successfully!");
    setTimeout(() => setNotice(""), 2500);
  }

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
          <a className="nav-item active"><LayoutDashboard size={18} /> Overview</a>
          <a className="nav-item"><Users size={18} /> Players</a>
          <a className="nav-item"><BarChart3 size={18} /> Analytics</a>
          <a className="nav-item"><Clock3 size={18} /> Match History</a>
        </nav>

        <div className="sidebar-bottom">
          <div className="online-dot" />
          <span>Analytics system online</span>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <div className="breadcrumb">GAMING / <span>OVERVIEW</span></div>
            <h1>Dashboard</h1>
            <p>Track player performance and match statistics.</p>
          </div>
          <button className="primary-btn" onClick={() => setShowForm(true)}>
            <Plus size={18} /> Add Match
          </button>
        </header>

        {notice && (
          <div className="notice">
            <CheckCircle2 size={17} /> {notice}
          </div>
        )}

        <section className="stats-grid">
          <StatCard icon={<Users />} label="TOTAL PLAYERS" value={players.length} detail="Unique players" />
          <StatCard icon={<Activity />} label="MATCHES PLAYED" value={matches.length} detail="Recorded matches" />
          <StatCard icon={<Trophy />} label="WIN RATE" value={`${averageWinRate}%`} detail={`${totalWins} matches won`} />
          <StatCard icon={<Target />} label="TOTAL KILLS" value={matches.reduce((s, m) => s + m.kills, 0)} detail="Across all matches" />
        </section>

        <section className="content-grid">
          <div className="panel leaderboard-panel">
            <div className="panel-heading">
              <div>
                <h3>Player Leaderboard</h3>
                <p>Ranked by win rate</p>
              </div>
              <Trophy className="heading-icon" size={20} />
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>RANK</th>
                    <th>PLAYER</th>
                    <th>MATCHES</th>
                    <th>WINS</th>
                    <th>WIN RATE</th>
                    <th>K/D</th>
                  </tr>
                </thead>
                <tbody>
                  {players.map((p, i) => (
                    <tr key={p.player}>
                      <td><span className={`rank rank-${i + 1}`}>#{i + 1}</span></td>
                      <td className="player-name">{p.player}</td>
                      <td>{p.matches}</td>
                      <td>{p.wins}</td>
                      <td>
                        <div className="rate-cell">
                          <span>{p.winRate.toFixed(0)}%</span>
                          <div className="rate-track"><div style={{ width: `${p.winRate}%` }} /></div>
                        </div>
                      </td>
                      <td>{p.kd.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="panel performance-panel">
            <div className="panel-heading">
              <div>
                <h3>Match Summary</h3>
                <p>Overall performance</p>
              </div>
              <Crosshair className="heading-icon" size={20} />
            </div>

            <div className="summary-number">{averageWinRate}%</div>
            <p className="summary-caption">Overall win rate</p>
            <div className="summary-track">
              <div style={{ width: `${averageWinRate}%` }} />
            </div>
            <div className="summary-details">
              <div><span>Wins</span><strong>{totalWins}</strong></div>
              <div><span>Losses</span><strong>{matches.length - totalWins}</strong></div>
            </div>
            <div className="summary-footer">
              <Activity size={16} /> Based on all recorded matches
            </div>
          </div>
        </section>

        <section className="panel history-panel">
          <div className="panel-heading history-heading">
            <div>
              <h3>Recent Matches</h3>
              <p>Latest recorded player performances</p>
            </div>
            <div className="search-box">
              <Search size={16} />
              <input
                placeholder="Search player..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>PLAYER</th>
                  <th>AGENT</th>
                  <th>MAP</th>
                  <th>KILLS</th>
                  <th>DEATHS</th>
                  <th>ASSISTS</th>
                  <th>RESULT</th>
                </tr>
              </thead>
              <tbody>
                {filteredMatches.map(m => (
                  <tr key={m.id}>
                    <td className="player-name">{m.player}</td>
                    <td>{m.agent}</td>
                    <td><MapPin size={13} className="inline-icon" /> {m.map}</td>
                    <td>{m.kills}</td>
                    <td>{m.deaths}</td>
                    <td>{m.assists}</td>
                    <td><span className={`result ${m.result.toLowerCase()}`}>{m.result}</span></td>
                  </tr>
                ))}
                {filteredMatches.length === 0 && (
                  <tr><td colSpan="7" className="empty">No matches found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <footer>GAMESTATS <span>•</span> GAMING ANALYTICS PLATFORM</footer>
      </main>

      {showForm && (
        <div className="modal-backdrop" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-heading">
              <div>
                <h2>Add Match Data</h2>
                <p>Enter the player's match statistics.</p>
              </div>
              <button className="close-btn" onClick={() => setShowForm(false)}><X /></button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Player Name</label>
              <input required placeholder="Enter player name" value={form.player}
                onChange={e => setForm({...form, player: e.target.value})} />

              <div className="form-row">
                <div>
                  <label>Agent</label>
                  <select value={form.agent} onChange={e => setForm({...form, agent: e.target.value})}>
                    {["Jett", "Reyna", "Sage", "Raze", "Omen", "Sova", "Phoenix", "Killjoy", "Other"].map(x => <option key={x}>{x}</option>)}
                  </select>
                </div>
                <div>
                  <label>Map</label>
                  <select value={form.map} onChange={e => setForm({...form, map: e.target.value})}>
                    {["Ascent", "Bind", "Haven", "Split", "Lotus", "Sunset", "Abyss", "Other"].map(x => <option key={x}>{x}</option>)}
                  </select>
                </div>
              </div>

              <div className="form-row three">
                <div><label>Kills</label><input required type="number" min="0" value={form.kills} onChange={e => setForm({...form, kills: e.target.value})} /></div>
                <div><label>Deaths</label><input required type="number" min="0" value={form.deaths} onChange={e => setForm({...form, deaths: e.target.value})} /></div>
                <div><label>Assists</label><input required type="number" min="0" value={form.assists} onChange={e => setForm({...form, assists: e.target.value})} /></div>
              </div>

              <label>Match Result</label>
              <select value={form.result} onChange={e => setForm({...form, result: e.target.value})}>
                <option>Win</option>
                <option>Loss</option>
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
      <div className="stat-top">
        <span>{label}</span>
        <div className="stat-icon">{icon}</div>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-detail">{detail}</div>
    </div>
  );
}

export default App;
