import { useEffect, useState } from "react";
import Login from "./components/Login";
import Signup from "./components/Signup";
import Tasks from "./components/Tasks";
import Workspaces from "./components/Workspaces";
import api from "./api";
import "./App.css";

function App() {
  const [page, setPage] = useState("login");
  const [user, setUser] = useState(null);
  const [activePage, setActivePage] = useState("Tasks");
  const [workspaces, setWorkspaces] = useState([]);
  const [activeWorkspace, setActiveWorkspace] = useState(null);
  const [loadingWorkspaces, setLoadingWorkspaces] = useState(false);

  const loadWorkspaces = () => {
    setLoadingWorkspaces(true);
    api.get("/api/workspaces")
      .then(({ data }) => {
        const list = Array.isArray(data) ? data : [];
        setWorkspaces(list);
        setActiveWorkspace((current) => list.find((item) => item._id === current?._id) || list[0] || null);
      })
      .catch((error) => console.error("Workspace loading failed:", error.response?.data || error))
      .finally(() => setLoadingWorkspaces(false));
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("pulseworksUser");
    if (token && savedUser) {
      try { setUser(JSON.parse(savedUser)); } catch { localStorage.removeItem("pulseworksUser"); }
    }
  }, []);

  useEffect(() => { if (user) loadWorkspaces(); }, [user]);

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    localStorage.setItem("pulseworksUser", JSON.stringify(userData));
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("pulseworksUser");
    setUser(null);
    setWorkspaces([]);
    setActiveWorkspace(null);
    setPage("login");
    setActivePage("Tasks");
  };

  if (!user) {
    return page === "login"
      ? <Login onSignup={() => setPage("signup")} onLoginSuccess={handleLoginSuccess} />
      : <Signup onLogin={() => setPage("login")} />;
  }

  const initials = (user.name || user.email || "U").slice(0, 1).toUpperCase();
  
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand"><span className="brand-mark">P</span><span>PulseWorks <b>AI</b></span></div>
        <div className="topbar-right">
          <span className="environment-label">WORKSPACE</span>
          <div className="user-menu"><span className="avatar">{initials}</span><span>{user.name || user.email}</span></div>
          <button className="logout-button" onClick={handleLogout}>Log out</button>
        </div>
      </header>

      <div className="app-layout">
        <aside className="sidebar">
          <div className="workspace-switcher">
            <span className="side-label">CURRENT WORKSPACE</span>
            <select aria-label="Select workspace" value={activeWorkspace?._id || ""} onChange={(event) => setActiveWorkspace(workspaces.find((item) => item._id === event.target.value) || null)}>
              <option value="">Select workspace</option>
              {workspaces.map((workspace) => <option key={workspace._id} value={workspace._id}>{workspace.name}</option>)}
            </select>
            {loadingWorkspaces && <small>Loading workspaces…</small>}
          </div>
          <span className="side-label nav-heading">WORKSPACE</span>
          <button className={`nav-item ${activePage === "Tasks" ? "selected" : ""}`} onClick={() => setActivePage("Tasks")}><span>▦</span> Tasks</button>
          <button className={`nav-item ${activePage === "Workspaces" ? "selected" : ""}`} onClick={() => setActivePage("Workspaces")}><span>▣</span> Workspaces</button>
          <div className="sidebar-bottom">
            <div className="help-card"><div className="help-icon">✦</div><b>Work smarter with AI</b><p>Get summaries and answers from your task documents.</p></div>
            <div className="profile-row"><span className="avatar">{initials}</span><div><b>{user.name || "My account"}</b><small>{user.email}</small></div></div>
          </div>
        </aside>

        <main className="main-content">
          {activePage === "Tasks" ? <Tasks workspace={activeWorkspace} user={user} /> : <Workspaces workspaces={workspaces} onRefresh={loadWorkspaces} onSelect={(workspace) => { setActiveWorkspace(workspace); setActivePage("Tasks"); }} user={user} />}
        </main>
        <aside className="activity-panel">
          <div className="activity-title"><h3>Activity feed</h3><span className="live-dot" /></div>
          <div className="activity-empty"><div className="activity-symbol">◷</div><b>You're all caught up</b><p>Workspace updates and task activity will appear here.</p></div>
          <div className="activity-note">Activity feed preview</div>
        </aside>
      </div>
    </div>
  );
}
export default App;
