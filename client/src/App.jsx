
import { useEffect, useState } from "react";
import {
  LayoutDashboard, Code2, Search, Plus, Terminal,
  Bug, BookOpen, Settings, LogOut, ChevronRight,
  Trash2, Edit3, X, Check, Filter, Menu, Loader2,
  AlertCircle, Sparkles, Clock, Tag
} from "lucide-react";
import api from "./api";
import "./App.css";

const emptyForm = {
  title: "",
  errorMessage: "",
  language: "Python",
  framework: "",
  rootCause: "",
  solution: "",
  tags: "",
  codeSnippet: ""
};

function App() {
  const [user, setUser] = useState(null);
  const [errors, setErrors] = useState([]);
  const [page, setPage] = useState("dashboard");
  const [search, setSearch] = useState("");
  const [language, setLanguage] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({
    name: "", email: "", password: ""
  });
  const [authLoading, setAuthLoading] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [similar, setSimilar] = useState([]);

  const loadErrors = async () => {
    try {
      const response = await api.get("/errors", {
        params: {
          search: search || undefined,
          language: language || undefined
        }
      });
      setErrors(response.data.errors);
    } catch {
      setMessage("Could not load saved errors.");
    }
  };

  const checkUser = async () => {
    try {
      const response = await api.get("/auth/me");
      setUser(response.data.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkUser();
  }, []);

  useEffect(() => {
    if (user) loadErrors();
  }, [user, search, language]);

  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setMessage("");

    try {
      const endpoint = authMode === "login" ? "/auth/login" : "/auth/register";
      const response = await api.post(endpoint, authForm);
      setUser(response.data.user);
      setMessage(response.data.message);
    } catch (error) {
      setMessage(error.response?.data?.message || "Authentication failed.");
    } finally {
      setAuthLoading(false);
    }
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setUser(null);
      setErrors([]);
      setPage("dashboard");
    }
  };

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowForm(true);
    setMessage("");
  };

  const openEdit = (entry) => {
    setEditing(entry._id);
    setForm({
      ...entry,
      tags: (entry.tags || []).join(", ")
    });
    setShowForm(true);
    setMessage("");
  };

  const saveError = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const payload = {
      ...form,
      tags: form.tags.split(",").map(t => t.trim()).filter(Boolean)
    };

    try {
      if (editing) {
        await api.put(`/errors/${editing}`, payload);
        setMessage("Error updated successfully.");
      } else {
        await api.post("/errors", payload);
        setMessage("Error saved successfully.");
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditing(null);
      await loadErrors();
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not save error.");
    } finally {
      setSaving(false);
    }
  };

  const deleteError = async (id) => {
    if (!window.confirm("Delete this saved error permanently?")) return;

    try {
      await api.delete(`/errors/${id}`);
      setMessage("Error deleted.");
      await loadErrors();
    } catch {
      setMessage("Could not delete this error.");
    }
  };

  const findSimilar = async (entry) => {
    try {
      const response = await api.post("/errors/similar", {
        title: entry.title,
        errorMessage: entry.errorMessage,
        rootCause: entry.rootCause,
        language: entry.language,
        tags: entry.tags
      });
      setSimilar(response.data.matches.filter(
        item => item._id !== entry._id
      ));
      setPage("similar");
    } catch {
      setMessage("Could not find similar errors.");
    }
  };

  if (loading) {
    return <div className="loading-screen"><Loader2 className="spin" /> Loading ErrorDiary...</div>;
  }

  if (!user) {
    return (
      <div className="auth-screen">
        <div className="auth-decoration decoration-one" />
        <div className="auth-decoration decoration-two" />
        <div className="auth-card">
          <div className="brand auth-brand">
            <div className="brand-icon"><Bug size={22} /></div>
            <span>Error<span className="brand-accent">Diary</span></span>
          </div>
          <div className="auth-heading">
            <span className="eyebrow"><Sparkles size={14} /> YOUR DEVELOPER MEMORY</span>
            <h1>{authMode === "login" ? "Welcome back." : "Start your bug diary."}</h1>
            <p>{authMode === "login" ? "Pick up where you left off. Your fixes are waiting." : "Save the bugs you solve. Never lose a fix again."}</p>
          </div>
          <form onSubmit={handleAuth} className="auth-form">
            {authMode === "register" && (
              <label>Full name
                <input required value={authForm.name} onChange={e => setAuthForm({...authForm, name:e.target.value})} placeholder="Your name" />
              </label>
            )}
            <label>Email address
              <input required type="email" value={authForm.email} onChange={e => setAuthForm({...authForm, email:e.target.value})} placeholder="you@example.com" />
            </label>
            <label>Password
              <input required type="password" minLength={8} value={authForm.password} onChange={e => setAuthForm({...authForm, password:e.target.value})} placeholder="At least 8 characters" />
            </label>
            {message && <div className="notice"><AlertCircle size={16}/>{message}</div>}
            <button className="primary-btn auth-submit" disabled={authLoading}>
              {authLoading ? <Loader2 className="spin" size={18}/> : authMode === "login" ? "Sign in" : "Create account"}
              <ChevronRight size={17}/>
            </button>
          </form>
          <p className="auth-switch">
            {authMode === "login" ? "New to ErrorDiary?" : "Already have an account?"}
            <button onClick={() => {setAuthMode(authMode === "login" ? "register" : "login");setMessage("");}}>
              {authMode === "login" ? "Create an account" : "Sign in"}
            </button>
          </p>
        </div>
        <div className="auth-footer">BUILT FOR DEVELOPERS WHO LEARN FROM EVERY BUG.</div>
      </div>
    );
  }

  const recentErrors = [...errors].slice(0, 5);
  const languages = [...new Set(errors.map(e => e.language).filter(Boolean))];

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand sidebar-brand">
          <div className="brand-icon"><Bug size={21}/></div>
          <span>Error<span className="brand-accent">Diary</span></span>
        </div>

        <div className="side-label">WORKSPACE</div>
        <nav className="side-nav">
          <button className={page === "dashboard" ? "nav-item active" : "nav-item"} onClick={() => {setPage("dashboard");setMobileMenu(false);}}>
            <LayoutDashboard size={18}/> Overview
          </button>
          <button className={page === "library" ? "nav-item active" : "nav-item"} onClick={() => {setPage("library");setMobileMenu(false);}}>
            <BookOpen size={18}/> My error library <span className="nav-count">{errors.length}</span>
          </button>
          <button className={page === "similar" ? "nav-item active" : "nav-item"} onClick={() => {setPage("similar");setMobileMenu(false);}}>
            <Sparkles size={18}/> Similar errors
          </button>
        </nav>

        <div className="side-bottom">
          <div className="sidebar-tip">
            <div className="tip-icon"><Terminal size={17}/></div>
            <strong>Fix it once.</strong>
            <p>Remember it forever. Your personal bug memory.</p>
          </div>
          <div className="profile-row">
            <div className="avatar">{user.name?.charAt(0)?.toUpperCase()}</div>
            <div className="profile-info"><strong>{user.name}</strong><span>Developer</span></div>
            <button className="icon-btn" title="Log out" onClick={logout}><LogOut size={17}/></button>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-toggle icon-btn" onClick={() => setMobileMenu(!mobileMenu)}><Menu/></button>
          <div className="breadcrumb">Workspace <ChevronRight size={14}/> <strong>{page === "dashboard" ? "Overview" : page === "library" ? "My error library" : "Similar errors"}</strong></div>
          <div className="topbar-right">
            <span className="online-dot"/> <span className="online-text">All changes synced</span>
            <button className="primary-btn top-add" onClick={openAdd}><Plus size={17}/> Save an error</button>
          </div>
        </header>

        <div className="content-area">
          {message && (
            <div className="notice global-notice">
              <AlertCircle size={16}/>{message}
              <button className="icon-btn" onClick={() => setMessage("")}><X size={15}/></button>
            </div>
          )}

          {page === "dashboard" && (
            <>
              <div className="page-heading">
                <div><span className="eyebrow">YOUR PERSONAL BUG DATABASE</span><h1>Good to see you, {user.name?.split(" ")[0]}.</h1><p>Every bug you fix is a lesson worth keeping.</p></div>
                <button className="primary-btn" onClick={openAdd}><Plus size={17}/> Save an error</button>
              </div>
              <div className="stats-grid">
                <div className="stat-card"><div className="stat-top"><span>Total saved errors</span><BookOpen size={18}/></div><strong>{errors.length}</strong><small>Your growing knowledge base</small></div>
                <div className="stat-card"><div className="stat-top"><span>Languages explored</span><Code2 size={18}/></div><strong>{languages.length}</strong><small>Across your saved fixes</small></div>
                <div className="stat-card"><div className="stat-top"><span>Recent activity</span><Clock size={18}/></div><strong>{recentErrors.length}</strong><small>Latest saved entries</small></div>
              </div>
              <div className="section-heading"><div><h2>Recently saved</h2><p>Your latest debugging notes.</p></div><button className="text-btn" onClick={() => setPage("library")}>View library <ChevronRight size={16}/></button></div>
              <ErrorList entries={recentErrors} onEdit={openEdit} onDelete={deleteError} onSimilar={findSimilar}/>
            </>
          )}

          {page === "library" && (
            <>
              <div className="page-heading"><div><span className="eyebrow">YOUR KNOWLEDGE BASE</span><h1>My error library</h1><p>All the bugs you've solved, in one place.</p></div><button className="primary-btn" onClick={openAdd}><Plus size={17}/> Save an error</button></div>
              <div className="toolbar">
                <div className="search-box"><Search size={17}/><input placeholder="Search errors, causes, solutions..." value={search} onChange={e => setSearch(e.target.value)}/></div>
                <div className="filter-box"><Filter size={16}/><select value={language} onChange={e => setLanguage(e.target.value)}><option value="">All languages</option>{languages.map(l => <option key={l}>{l}</option>)}</select></div>
              </div>
              <ErrorList entries={errors} onEdit={openEdit} onDelete={deleteError} onSimilar={findSimilar}/>
            </>
          )}

          {page === "similar" && (
            <>
              <div className="page-heading"><div><span className="eyebrow">PATTERN RECOGNITION</span><h1>Similar errors</h1><p>Previously saved errors that resemble your debugging notes.</p></div></div>
              <ErrorList entries={similar} onEdit={openEdit} onDelete={deleteError} onSimilar={findSimilar}/>
              {similar.length === 0 && <div className="empty-state"><Sparkles size={28}/><h3>No matches yet</h3><p>Open a saved error and choose Find similar to discover related fixes.</p></div>}
            </>
          )}
        </div>
      </main>

      {showForm && (
        <div className="modal-backdrop" onMouseDown={e => {if(e.target === e.currentTarget) setShowForm(false);}}>
          <div className="form-modal">
            <div className="modal-header"><div><span className="eyebrow">BUILD YOUR BUG MEMORY</span><h2>{editing ? "Edit saved error" : "Save a new error"}</h2></div><button className="icon-btn" onClick={() => setShowForm(false)}><X/></button></div>
            <form onSubmit={saveError} className="error-form">
              <label>Error title *<input required maxLength={120} value={form.title} onChange={e => setForm({...form,title:e.target.value})} placeholder="e.g. ModuleNotFoundError: No module named cv2"/></label>
              <label>Error message *<textarea required rows={3} value={form.errorMessage} onChange={e => setForm({...form,errorMessage:e.target.value})} placeholder="Paste the complete error message..."/></label>
              <div className="form-row">
                <label>Language *<select value={form.language} onChange={e => setForm({...form,language:e.target.value})}><option>Python</option><option>JavaScript</option><option>Java</option><option>C++</option><option>C</option><option>TypeScript</option><option>Other</option></select></label>
                <label>Framework<input value={form.framework} onChange={e => setForm({...form,framework:e.target.value})} placeholder="e.g. React, Flask"/></label>
              </div>
              <label>Root cause *<textarea required rows={3} value={form.rootCause} onChange={e => setForm({...form,rootCause:e.target.value})} placeholder="Why did this error occur?"/></label>
              <label>Solution *<textarea required rows={3} value={form.solution} onChange={e => setForm({...form,solution:e.target.value})} placeholder="What fixed it?"/></label>
              <label>Tags <input value={form.tags} onChange={e => setForm({...form,tags:e.target.value})} placeholder="python, imports, dependencies (comma separated)"/></label>
              <label>Code snippet <textarea rows={3} value={form.codeSnippet} onChange={e => setForm({...form,codeSnippet:e.target.value})} placeholder="Optional code or command..."/></label>
              <div className="modal-actions"><button type="button" className="secondary-btn" onClick={() => setShowForm(false)}>Cancel</button><button className="primary-btn" disabled={saving}>{saving ? <Loader2 className="spin" size={17}/> : <Check size={17}/>} {editing ? "Update entry" : "Save to diary"}</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function ErrorList({ entries, onEdit, onDelete, onSimilar }) {
  if (!entries.length) {
    return <div className="empty-state"><Bug size={30}/><h3>Nothing in your diary yet</h3><p>Save your first error and keep its solution for next time.</p></div>;
  }

  return (
    <div className="error-list">
      {entries.map(entry => (
        <article className="error-card" key={entry._id}>
          <div className="error-card-main">
            <div className="error-symbol"><Terminal size={19}/></div>
            <div className="error-details">
              <div className="error-meta"><span className="language-pill">{entry.language}</span>{entry.framework && <span>{entry.framework}</span>}<span>{new Date(entry.updatedAt).toLocaleDateString()}</span></div>
              <h3>{entry.title}</h3>
              <p className="error-message">{entry.errorMessage}</p>
              <div className="solution-preview"><Check size={15}/><span>{entry.solution}</span></div>
              <div className="tag-row">{(entry.tags || []).map(tag => <span className="tag" key={tag}><Tag size={11}/>{tag}</span>)}</div>
            </div>
          </div>
          <div className="error-actions">
            <button title="Find similar errors" onClick={() => onSimilar(entry)}><Sparkles size={16}/><span>Similar</span></button>
            <button title="Edit" onClick={() => onEdit(entry)}><Edit3 size={16}/></button>
            <button title="Delete" onClick={() => onDelete(entry._id)}><Trash2 size={16}/></button>
          </div>
        </article>
      ))}
    </div>
  );
}

export default App;
