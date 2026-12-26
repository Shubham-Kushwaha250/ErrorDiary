
import { useEffect, useState, useCallback, useRef } from "react";
import {
  LayoutDashboard,
  Code2,
  Search,
  Plus,
  Terminal,
  Bug,
  BookOpen,
  LogOut,
  ChevronRight,
  Trash2,
  Edit3,
  X,
  Check,
  Filter,
  Menu,
  Loader2,
  AlertCircle,
  Sparkles,
  Clock,
  Tag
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

const getErrorMessage = (error, fallback) =>
  error.response?.data?.message || fallback;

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
  const [errorsLoading, setErrorsLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [message, setMessage] = useState("");

  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [authLoading, setAuthLoading] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  const [similar, setSimilar] = useState([]);
  const [similarLoading, setSimilarLoading] = useState(false);

  const requestId = useRef(0);

  // Verify the existing login session
  useEffect(() => {
    let active = true;

    const verifySession = async () => {
      try {
        const response = await api.get("/auth/me");

        if (active) {
          setUser(response.data.user || null);
        }
      } catch {
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    verifySession();

    return () => {
      active = false;
    };
  }, []);

  // Fetch errors with stale-response protection
  const loadErrors = useCallback(async () => {
    const currentRequest = ++requestId.current;

    setErrorsLoading(true);

    try {
      const response = await api.get("/errors", {
        params: {
          search: search.trim() || undefined,
          language: language || undefined
        }
      });

      if (currentRequest === requestId.current) {
        setErrors(
          Array.isArray(response.data.errors)
            ? response.data.errors
            : []
        );
      }
    } catch (error) {
      if (currentRequest === requestId.current) {
        setMessage(
          getErrorMessage(error, "Could not load saved errors.")
        );
      }
    } finally {
      if (currentRequest === requestId.current) {
        setErrorsLoading(false);
      }
    }
  }, [search, language]);

  // Debounced search and data loading
  useEffect(() => {
    if (!user) return;

    const timer = setTimeout(() => {
      loadErrors();
    }, 300);

    return () => clearTimeout(timer);
  }, [user, search, language, loadErrors]);

  // Authentication
  const handleAuth = async (e) => {
    e.preventDefault();

    if (authLoading) return;

    setAuthLoading(true);
    setMessage("");

    try {
      const endpoint =
        authMode === "login"
          ? "/auth/login"
          : "/auth/register";

      const payload = {
        ...authForm,
        email: authForm.email.trim().toLowerCase(),
        name: authForm.name.trim()
      };

      const response = await api.post(endpoint, payload);

      setUser(response.data.user);
      setAuthForm({
        name: "",
        email: "",
        password: ""
      });

      setMessage(
        response.data.message || "Authentication successful."
      );
    } catch (error) {
      setMessage(
        getErrorMessage(error, "Authentication failed. Please try again.")
      );
    } finally {
      setAuthLoading(false);
    }
  };

  // Logout
  const logout = async () => {
    try {
      await api.post("/auth/logout");

      setUser(null);
      setErrors([]);
      setSimilar([]);
      setSearch("");
      setLanguage("");
      setPage("dashboard");
      setMessage("");
      setShowForm(false);
    } catch (error) {
      setMessage(
        getErrorMessage(error, "Could not log out. Please try again.")
      );
    }
  };

  // Open add form
  const openAdd = () => {
    setEditing(null);
    setForm({ ...emptyForm });
    setShowForm(true);
    setMessage("");
  };

  // Open edit form
  const openEdit = (entry) => {
    setEditing(entry._id);

    setForm({
      title: entry.title || "",
      errorMessage: entry.errorMessage || "",
      language: entry.language || "Python",
      framework: entry.framework || "",
      rootCause: entry.rootCause || "",
      solution: entry.solution || "",
      tags: (entry.tags || []).join(", "),
      codeSnippet: entry.codeSnippet || ""
    });

    setShowForm(true);
    setMessage("");
  };

  // Save or update an error
  const saveError = async (e) => {
    e.preventDefault();

    if (saving) return;

    setMessage("");

    const tags = form.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    const payload = {
      title: form.title.trim(),
      errorMessage: form.errorMessage.trim(),
      language: form.language.trim(),
      framework: form.framework.trim(),
      rootCause: form.rootCause.trim(),
      solution: form.solution.trim(),
      tags,
      codeSnippet: form.codeSnippet.trim()
    };

    if (
      !payload.title ||
      !payload.errorMessage ||
      !payload.language ||
      !payload.rootCause ||
      !payload.solution
    ) {
      setMessage("Please complete all required fields.");
      return;
    }

    if (payload.title.length > 120) {
      setMessage("Title cannot exceed 120 characters.");
      return;
    }

    if (payload.errorMessage.length > 5000) {
      setMessage("Error message cannot exceed 5000 characters.");
      return;
    }

    if (payload.language.length > 50) {
      setMessage("Language cannot exceed 50 characters.");
      return;
    }

    if (payload.framework.length > 100) {
      setMessage("Framework cannot exceed 100 characters.");
      return;
    }

    if (payload.rootCause.length > 5000) {
      setMessage("Root cause cannot exceed 5000 characters.");
      return;
    }

    if (payload.solution.length > 5000) {
      setMessage("Solution cannot exceed 5000 characters.");
      return;
    }

    if (payload.codeSnippet.length > 10000) {
      setMessage("Code snippet cannot exceed 10000 characters.");
      return;
    }

    if (tags.length > 10) {
      setMessage("You can add a maximum of 10 tags.");
      return;
    }

    if (tags.some((tag) => tag.length > 30)) {
      setMessage("Each tag cannot exceed 30 characters.");
      return;
    }

    setSaving(true);

    try {
      if (editing) {
        await api.put(`/errors/${editing}`, payload);
        setMessage("Error updated successfully.");
      } else {
        await api.post("/errors", payload);
        setMessage("Error saved successfully.");
      }

      setShowForm(false);
      setForm({ ...emptyForm });
      setEditing(null);

      await loadErrors();
    } catch (error) {
      setMessage(
        getErrorMessage(error, "Could not save error. Please try again.")
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete an error
  const deleteError = async (id) => {
    if (deletingId) return;

    if (!window.confirm("Delete this saved error permanently?")) {
      return;
    }

    setDeletingId(id);
    setMessage("");

    try {
      await api.delete(`/errors/${id}`);

      setSimilar((previous) =>
        previous.filter((item) => item._id !== id)
      );

      setMessage("Error deleted successfully.");

      await loadErrors();
    } catch (error) {
      setMessage(
        getErrorMessage(error, "Could not delete this error.")
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Find similar errors
  const findSimilar = async (entry) => {
    if (similarLoading) return;

    setSimilarLoading(true);
    setMessage("");

    try {
      const response = await api.post("/errors/similar", {
        title: entry.title,
        errorMessage: entry.errorMessage,
        rootCause: entry.rootCause,
        language: entry.language,
        tags: entry.tags || []
      });

      const matches = Array.isArray(response.data.matches)
        ? response.data.matches
        : [];

      setSimilar(
        matches.filter((item) => item._id !== entry._id)
      );

      setPage("similar");
      setMobileMenu(false);
    } catch (error) {
      setMessage(
        getErrorMessage(error, "Could not find similar errors.")
      );
    } finally {
      setSimilarLoading(false);
    }
  };

  // Close form
  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditing(null);
    setForm({ ...emptyForm });
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <Loader2 className="spin" />
        Loading ErrorDiary...
      </div>
    );
  }

  // Login and registration screen
  if (!user) {
    return (
      <div className="auth-screen">
        <div className="auth-decoration decoration-one" />
        <div className="auth-decoration decoration-two" />

        <div className="auth-card">
          <div className="brand auth-brand">
            <div className="brand-icon">
              <Bug size={22} />
            </div>

            <span>
              Error<span className="brand-accent">Diary</span>
            </span>
          </div>

          <div className="auth-heading">
            <span className="eyebrow">
              <Sparkles size={14} />
              YOUR DEVELOPER MEMORY
            </span>

            <h1>
              {authMode === "login"
                ? "Welcome back."
                : "Start your bug diary."}
            </h1>

            <p>
              {authMode === "login"
                ? "Pick up where you left off. Your fixes are waiting."
                : "Save the bugs you solve. Never lose a fix again."}
            </p>
          </div>

          <form onSubmit={handleAuth} className="auth-form">
            {authMode === "register" && (
              <label>
                Full name
                <input
                  required
                  type="text"
                  minLength={2}
                  maxLength={50}
                  value={authForm.name}
                  onChange={(e) =>
                    setAuthForm({
                      ...authForm,
                      name: e.target.value
                    })
                  }
                  placeholder="Your name"
                />
              </label>
            )}

            <label>
              Email address
              <input
                required
                type="email"
                maxLength={254}
                value={authForm.email}
                onChange={(e) =>
                  setAuthForm({
                    ...authForm,
                    email: e.target.value
                  })
                }
                placeholder="you@example.com"
              />
            </label>

            <label>
              Password
              <input
                required
                type="password"
                minLength={8}
                value={authForm.password}
                onChange={(e) =>
                  setAuthForm({
                    ...authForm,
                    password: e.target.value
                  })
                }
                placeholder="At least 8 characters"
              />
            </label>

            {message && (
              <div className="notice">
                <AlertCircle size={16} />
                {message}
              </div>
            )}

            <button
              className="primary-btn auth-submit"
              disabled={authLoading}
            >
              {authLoading ? (
                <Loader2 className="spin" size={18} />
              ) : authMode === "login" ? (
                "Sign in"
              ) : (
                "Create account"
              )}

              <ChevronRight size={17} />
            </button>
          </form>

          <p className="auth-switch">
            {authMode === "login"
              ? "New to ErrorDiary?"
              : "Already have an account?"}

            <button
              type="button"
              onClick={() => {
                setAuthMode(
                  authMode === "login" ? "register" : "login"
                );
                setMessage("");
              }}
            >
              {authMode === "login"
                ? "Create an account"
                : "Sign in"}
            </button>
          </p>
        </div>

        <div className="auth-footer">
          BUILT FOR DEVELOPERS WHO LEARN FROM EVERY BUG.
        </div>
      </div>
    );
  }

  const recentErrors = [...errors].slice(0, 5);

  const languages = [
    ...new Set(
      errors.map((entry) => entry.language).filter(Boolean)
    )
  ];

  return (
    <div className="app-shell">
      <aside
        className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}
      >
        <div className="brand sidebar-brand">
          <div className="brand-icon">
            <Bug size={21} />
          </div>

          <span>
            Error<span className="brand-accent">Diary</span>
          </span>
        </div>

        <div className="side-label">WORKSPACE</div>

        <nav className="side-nav">
          <button
            className={
              page === "dashboard"
                ? "nav-item active"
                : "nav-item"
            }
            onClick={() => {
              setPage("dashboard");
              setMobileMenu(false);
            }}
          >
            <LayoutDashboard size={18} />
            Overview
          </button>

          <button
            className={
              page === "library"
                ? "nav-item active"
                : "nav-item"
            }
            onClick={() => {
              setPage("library");
              setMobileMenu(false);
            }}
          >
            <BookOpen size={18} />
            My error library
            <span className="nav-count">{errors.length}</span>
          </button>

          <button
            className={
              page === "similar"
                ? "nav-item active"
                : "nav-item"
            }
            onClick={() => {
              setPage("similar");
              setMobileMenu(false);
            }}
          >
            <Sparkles size={18} />
            Similar errors
          </button>
        </nav>

        <div className="side-bottom">
          <div className="sidebar-tip">
            <div className="tip-icon">
              <Terminal size={17} />
            </div>

            <strong>Fix it once.</strong>

            <p>
              Remember it forever. Your personal bug memory.
            </p>
          </div>

          <div className="profile-row">
            <div className="avatar">
              {user.name?.charAt(0)?.toUpperCase()}
            </div>

            <div className="profile-info">
              <strong>{user.name}</strong>
              <span>Developer</span>
            </div>

            <button
              className="icon-btn"
              title="Log out"
              onClick={logout}
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button
            className="mobile-toggle icon-btn"
            onClick={() => setMobileMenu(!mobileMenu)}
          >
            <Menu />
          </button>

          <div className="breadcrumb">
            Workspace
            <ChevronRight size={14} />

            <strong>
              {page === "dashboard"
                ? "Overview"
                : page === "library"
                  ? "My error library"
                  : "Similar errors"}
            </strong>
          </div>

          <div className="topbar-right">
            <span className="online-dot" />
            <span className="online-text">
              All changes synced
            </span>

            <button
              className="primary-btn top-add"
              onClick={openAdd}
            >
              <Plus size={17} />
              Save an error
            </button>
          </div>
        </header>

        <div className="content-area">
          {message && (
            <div className="notice global-notice">
              <AlertCircle size={16} />
              {message}

              <button
                className="icon-btn"
                onClick={() => setMessage("")}
                aria-label="Dismiss notification"
              >
                <X size={15} />
              </button>
            </div>
          )}

          {page === "dashboard" && (
            <>
              <div className="page-heading">
                <div>
                  <span className="eyebrow">
                    YOUR PERSONAL BUG DATABASE
                  </span>

                  <h1>
                    Good to see you, {user.name?.split(" ")[0]}.
                  </h1>

                  <p>
                    Every bug you fix is a lesson worth keeping.
                  </p>
                </div>

                <button
                  className="primary-btn"
                  onClick={openAdd}
                >
                  <Plus size={17} />
                  Save an error
                </button>
              </div>

              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-top">
                    <span>Total saved errors</span>
                    <BookOpen size={18} />
                  </div>

                  <strong>{errors.length}</strong>
                  <small>Your growing knowledge base</small>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Languages explored</span>
                    <Code2 size={18} />
                  </div>

                  <strong>{languages.length}</strong>
                  <small>Across your saved fixes</small>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Recent activity</span>
                    <Clock size={18} />
                  </div>

                  <strong>{recentErrors.length}</strong>
                  <small>Latest saved entries</small>
                </div>
              </div>

              <div className="section-heading">
                <div>
                  <h2>Recently saved</h2>
                  <p>Your latest debugging notes.</p>
                </div>

                <button
                  className="text-btn"
                  onClick={() => setPage("library")}
                >
                  View library
                  <ChevronRight size={16} />
                </button>
              </div>

              {errorsLoading ? (
                <div className="loading-screen">
                  <Loader2 className="spin" />
                  Loading errors...
                </div>
              ) : (
                <ErrorList
                  entries={recentErrors}
                  onEdit={openEdit}
                  onDelete={deleteError}
                  onSimilar={findSimilar}
                  deletingId={deletingId}
                  similarLoading={similarLoading}
                />
              )}
            </>
          )}

          {page === "library" && (
            <>
              <div className="page-heading">
                <div>
                  <span className="eyebrow">
                    YOUR KNOWLEDGE BASE
                  </span>

                  <h1>My error library</h1>

                  <p>
                    All the bugs you've solved, in one place.
                  </p>
                </div>

                <button
                  className="primary-btn"
                  onClick={openAdd}
                >
                  <Plus size={17} />
                  Save an error
                </button>
              </div>

              <div className="toolbar">
                <div className="search-box">
                  <Search size={17} />

                  <input
                    placeholder="Search errors, causes, solutions..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <div className="filter-box">
                  <Filter size={16} />

                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                  >
                    <option value="">All languages</option>

                    {languages.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {errorsLoading ? (
                <div className="loading-screen">
                  <Loader2 className="spin" />
                  Searching your library...
                </div>
              ) : (
                <ErrorList
                  entries={errors}
                  onEdit={openEdit}
                  onDelete={deleteError}
                  onSimilar={findSimilar}
                  deletingId={deletingId}
                  similarLoading={similarLoading}
                />
              )}
            </>
          )}

          {page === "similar" && (
            <>
              <div className="page-heading">
                <div>
                  <span className="eyebrow">
                    PATTERN RECOGNITION
                  </span>

                  <h1>Similar errors</h1>

                  <p>
                    Previously saved errors that resemble your
                    debugging notes.
                  </p>
                </div>
              </div>

              {similarLoading ? (
                <div className="loading-screen">
                  <Loader2 className="spin" />
                  Finding similar errors...
                </div>
              ) : (
                <ErrorList
                  entries={similar}
                  onEdit={openEdit}
                  onDelete={deleteError}
                  onSimilar={findSimilar}
                  deletingId={deletingId}
                  similarLoading={similarLoading}
                />
              )}
            </>
          )}
        </div>
      </main>

      {showForm && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              closeForm();
            }
          }}
        >
          <div className="form-modal">
            <div className="modal-header">
              <div>
                <span className="eyebrow">
                  BUILD YOUR BUG MEMORY
                </span>

                <h2>
                  {editing
                    ? "Edit saved error"
                    : "Save a new error"}
                </h2>
              </div>

              <button
                className="icon-btn"
                onClick={closeForm}
                disabled={saving}
                aria-label="Close form"
              >
                <X />
              </button>
            </div>

            <form onSubmit={saveError} className="error-form">
              <label>
                Error title *
                <input
                  required
                  maxLength={120}
                  value={form.title}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      title: e.target.value
                    })
                  }
                  placeholder="e.g. ModuleNotFoundError: No module named cv2"
                />
              </label>

              <label>
                Error message *
                <textarea
                  required
                  maxLength={5000}
                  rows={3}
                  value={form.errorMessage}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      errorMessage: e.target.value
                    })
                  }
                  placeholder="Paste the complete error message..."
                />
              </label>

              <div className="form-row">
                <label>
                  Language *
                  <select
                    required
                    value={form.language}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        language: e.target.value
                      })
                    }
                  >
                    <option>Python</option>
                    <option>JavaScript</option>
                    <option>Java</option>
                    <option>C++</option>
                    <option>C</option>
                    <option>TypeScript</option>
                    <option>Other</option>
                  </select>
                </label>

                <label>
                  Framework
                  <input
                    maxLength={100}
                    value={form.framework}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        framework: e.target.value
                      })
                    }
                    placeholder="e.g. React, Flask"
                  />
                </label>
              </div>

              <label>
                Root cause *
                <textarea
                  required
                  maxLength={5000}
                  rows={3}
                  value={form.rootCause}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      rootCause: e.target.value
                    })
                  }
                  placeholder="Why did this error occur?"
                />
              </label>

              <label>
                Solution *
                <textarea
                  required
                  maxLength={5000}
                  rows={3}
                  value={form.solution}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      solution: e.target.value
                    })
                  }
                  placeholder="What fixed it?"
                />
              </label>

              <label>
                Tags
                <input
                  value={form.tags}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      tags: e.target.value
                    })
                  }
                  placeholder="python, imports, dependencies (comma separated)"
                />
                <small>
                  Maximum 10 tags, 30 characters each.
                </small>
              </label>

              <label>
                Code snippet
                <textarea
                  maxLength={10000}
                  rows={3}
                  value={form.codeSnippet}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      codeSnippet: e.target.value
                    })
                  }
                  placeholder="Optional code or command..."
                />
              </label>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-btn"
                  disabled={saving}
                >
                  {saving ? (
                    <Loader2 className="spin" size={17} />
                  ) : (
                    <Check size={17} />
                  )}

                  {editing
                    ? "Update entry"
                    : "Save to diary"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function ErrorList({
  entries,
  onEdit,
  onDelete,
  onSimilar,
  deletingId,
  similarLoading
}) {
  if (!entries || entries.length === 0) {
    return (
      <div className="empty-state">
        <Bug size={30} />
        <h3>Nothing in your diary yet</h3>
        <p>
          Save your first error and keep its solution for next time.
        </p>
      </div>
    );
  }

  return (
    <div className="error-list">
      {entries.map((entry) => (
        <article className="error-card" key={entry._id}>
          <div className="error-card-main">
            <div className="error-symbol">
              <Terminal size={19} />
            </div>

            <div className="error-details">
              <div className="error-meta">
                <span className="language-pill">
                  {entry.language}
                </span>

                {entry.framework && (
                  <span>{entry.framework}</span>
                )}

                <span>
                  {entry.updatedAt
                    ? new Date(
                        entry.updatedAt
                      ).toLocaleDateString()
                    : ""}
                </span>
              </div>

              <h3>{entry.title}</h3>

              <p className="error-message">
                {entry.errorMessage}
              </p>

              <div className="solution-preview">
                <Check size={15} />
                <span>{entry.solution}</span>
              </div>

              <div className="tag-row">
                {(entry.tags || []).map((tag, index) => (
                  <span
                    className="tag"
                    key={`${tag}-${index}`}
                  >
                    <Tag size={11} />
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="error-actions">
            <button
              title="Find similar errors"
              onClick={() => onSimilar(entry)}
              disabled={similarLoading}
            >
              <Sparkles size={16} />
              <span>Similar</span>
            </button>

            <button
              title="Edit"
              onClick={() => onEdit(entry)}
            >
              <Edit3 size={16} />
            </button>

            <button
              title="Delete"
              onClick={() => onDelete(entry._id)}
              disabled={Boolean(deletingId)}
            >
              {deletingId === entry._id ? (
                <Loader2 className="spin" size={16} />
              ) : (
                <Trash2 size={16} />
              )}
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}

export default App;
