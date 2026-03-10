"use client";
import { useState, useEffect, useCallback } from "react";

interface Assignment {
  id: string;
  title: string;
  subject: string;
  description: string;
  dueDate: string;
  status: "pending" | "in-progress" | "completed";
  createdAt: string;
  updatedAt: string;
}

type View = "list" | "detail" | "create" | "edit";

const STATUS_COLORS: Record<string, string> = {
  pending: "#e67e00",
  "in-progress": "#0055cc",
  completed: "#2a7a00",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "PENDING",
  "in-progress": "IN PROGRESS",
  completed: "COMPLETED",
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: "6px",
      padding: "3px 10px", borderRadius: "2px", fontSize: "11px",
      fontWeight: 600, letterSpacing: "0.08em",
      color: STATUS_COLORS[status],
      border: `1px solid ${STATUS_COLORS[status]}55`,
      background: `${STATUS_COLORS[status]}15`,
    }}>
      <span style={{
        width: 6, height: 6, borderRadius: "50%",
        background: STATUS_COLORS[status],
        animation: status === "in-progress" ? "pulse 1.5s infinite" : "none",
      }} />
      {STATUS_LABELS[status]}
    </span>
  );
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

function getDaysLeft(dueDate: string) {
  const diff = Math.ceil((new Date(dueDate).getTime() - Date.now()) / 86400000);
  if (diff < 0) return { label: `${Math.abs(diff)}d overdue`, color: "#cc0000" };
  if (diff === 0) return { label: "Due today", color: "#e67e00" };
  return { label: `${diff}d left`, color: diff <= 3 ? "#e67e00" : "#888888" };
}

export default function App() {
  const [view, setView] = useState<View>("list");
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [selected, setSelected] = useState<Assignment | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const [form, setForm] = useState({
    title: "", subject: "", description: "", dueDate: "", status: "pending" as Assignment["status"],
  });

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/assignments");
      const data = await res.json();
      setAssignments(data);
    } catch {
      setError("Failed to load assignments");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const openDetail = async (id: string) => {
    const res = await fetch(`/api/assignments/${id}`);
    const data = await res.json();
    setSelected(data);
    setView("detail");
  };

  const openEdit = (a: Assignment) => {
    setForm({ title: a.title, subject: a.subject, description: a.description, dueDate: a.dueDate, status: a.status });
    setSelected(a);
    setView("edit");
  };

  const openCreate = () => {
    setForm({ title: "", subject: "", description: "", dueDate: "", status: "pending" });
    setSelected(null);
    setView("create");
  };

  const handleSubmit = async () => {
    if (!form.title || !form.subject || !form.description || !form.dueDate) {
      setError("All fields are required.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const isEdit = view === "edit" && selected;
      const res = await fetch(isEdit ? `/api/assignments/${selected.id}` : "/api/assignments", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const err = await res.json();
        setError(err.error || "Something went wrong");
        return;
      }
      await fetchAll();
      showToast(isEdit ? "Assignment updated!" : "Assignment created!");
      setView("list");
    } catch {
      setError("Request failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/assignments/${id}`, { method: "DELETE" });
    if (res.ok) {
      await fetchAll();
      showToast("Assignment deleted.");
      setView("list");
      setDeleteConfirm(null);
    }
  };

  const filtered = filterStatus === "all" ? assignments : assignments.filter(a => a.status === filterStatus);

  const stats = {
    total: assignments.length,
    pending: assignments.filter(a => a.status === "pending").length,
    progress: assignments.filter(a => a.status === "in-progress").length,
    done: assignments.filter(a => a.status === "completed").length,
  };

  const inputStyle: React.CSSProperties = {
    width: "100%", background: "#ffffff", border: "1px solid #cccccc",
    borderRadius: "4px", padding: "10px 14px", color: "#1a1a1a",
    fontFamily: "'DM Mono', monospace", fontSize: "13px", outline: "none",
    transition: "border-color 0.2s",
  };

  const btnPrimary: React.CSSProperties = {
    background: "#1a1a1a", color: "#ffffff", border: "none",
    padding: "10px 22px", borderRadius: "4px", fontFamily: "'DM Mono', monospace",
    fontSize: "13px", fontWeight: 600, cursor: "pointer", letterSpacing: "0.04em",
  };

  const btnGhost: React.CSSProperties = {
    background: "transparent", color: "#555555", border: "1px solid #cccccc",
    padding: "10px 22px", borderRadius: "4px", fontFamily: "'DM Mono', monospace",
    fontSize: "13px", cursor: "pointer",
  };

  const btnDanger: React.CSSProperties = {
    background: "transparent", color: "#cc0000", border: "1px solid #cc000044",
    padding: "10px 22px", borderRadius: "4px", fontFamily: "'DM Mono', monospace",
    fontSize: "13px", cursor: "pointer",
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f7f7f7" }}>

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", top: 24, right: 24, zIndex: 999,
          background: "#1a1a1a", color: "#ffffff", padding: "12px 20px",
          borderRadius: "4px", fontWeight: 600, fontSize: "13px",
          animation: "fadeUp 0.3s ease",
        }}>{toast}</div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirm && (
        <div style={{
          position: "fixed", inset: 0, background: "#00000066", zIndex: 998,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <div style={{
            background: "#ffffff", border: "1px solid #cccccc", borderRadius: "8px",
            padding: "32px", maxWidth: "380px", width: "90%",
            animation: "fadeUp 0.2s ease",
          }}>
            <p style={{ fontFamily: "'Syne', sans-serif", fontSize: "18px", fontWeight: 700, marginBottom: "8px", color: "#1a1a1a" }}>
              Delete assignment?
            </p>
            <p style={{ color: "#666666", fontSize: "13px", marginBottom: "24px" }}>
              This action cannot be undone.
            </p>
            <div style={{ display: "flex", gap: "12px" }}>
              <button style={btnDanger} onClick={() => handleDelete(deleteConfirm)}>Delete</button>
              <button style={btnGhost} onClick={() => setDeleteConfirm(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header style={{
        borderBottom: "1px solid #dddddd", padding: "0 40px",
        display: "flex", alignItems: "center", justifyContent: "space-between", height: "60px",
        position: "sticky", top: 0, background: "#ffffffee", backdropFilter: "blur(12px)", zIndex: 10,
      }}>
        <button onClick={() => setView("list")} style={{
          background: "none", border: "none", cursor: "pointer",
          fontFamily: "'Syne', sans-serif", fontSize: "18px", fontWeight: 800,
          color: "#1a1a1a", letterSpacing: "-0.02em", display: "flex", alignItems: "center", gap: "10px",
        }}>
          <span style={{
            width: 28, height: 28, background: "#1a1a1a", borderRadius: "4px",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px",
          }}>📓</span>
          LOGBOOK
        </button>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          {view !== "list" && (
            <button style={btnGhost} onClick={() => setView("list")}>← Back</button>
          )}
          {view === "list" && (
            <button style={btnPrimary} onClick={openCreate}>+ New Assignment</button>
          )}
          <a href="/docs" target="_blank" style={{
            ...btnGhost, textDecoration: "none", display: "inline-flex", alignItems: "center",
          }}>API Docs</a>
        </div>
      </header>

      <main style={{ maxWidth: "900px", margin: "0 auto", padding: "40px 24px" }}>

        {/* ── LIST VIEW ── */}
        {view === "list" && (
          <div style={{ animation: "fadeUp 0.4s ease" }}>

            {/* Stats */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px", marginBottom: "32px" }}>
              {[
                { label: "TOTAL", value: stats.total, color: "#1a1a1a" },
                { label: "PENDING", value: stats.pending, color: "#e67e00" },
                { label: "IN PROGRESS", value: stats.progress, color: "#0055cc" },
                { label: "COMPLETED", value: stats.done, color: "#2a7a00" },
              ].map(s => (
                <div key={s.label} style={{
                  background: "#ffffff", border: "1px solid #dddddd", borderRadius: "6px", padding: "16px 20px",
                }}>
                  <p style={{ fontSize: "11px", color: "#888888", letterSpacing: "0.1em", marginBottom: "6px" }}>{s.label}</p>
                  <p style={{ fontFamily: "'Syne', sans-serif", fontSize: "28px", fontWeight: 800, color: s.color }}>{s.value}</p>
                </div>
              ))}
            </div>

            {/* Filter */}
            <div style={{ display: "flex", gap: "8px", marginBottom: "20px" }}>
              {["all", "pending", "in-progress", "completed"].map(f => (
                <button key={f} onClick={() => setFilterStatus(f)} style={{
                  padding: "6px 14px", borderRadius: "3px", fontSize: "11px", fontWeight: 600,
                  letterSpacing: "0.06em", cursor: "pointer", fontFamily: "'DM Mono', monospace",
                  border: filterStatus === f ? `1px solid ${STATUS_COLORS[f] || "#1a1a1a"}` : "1px solid #cccccc",
                  background: filterStatus === f ? `${STATUS_COLORS[f] || "#1a1a1a"}15` : "transparent",
                  color: filterStatus === f ? (STATUS_COLORS[f] || "#1a1a1a") : "#555555",
                }}>
                  {f === "all" ? "ALL" : STATUS_LABELS[f]}
                </button>
              ))}
            </div>

            {/* List */}
            {loading ? (
              <div style={{ textAlign: "center", padding: "60px", color: "#888888", fontSize: "13px" }}>
                Loading...
              </div>
            ) : filtered.length === 0 ? (
              <div style={{
                textAlign: "center", padding: "80px 20px",
                border: "1px dashed #cccccc", borderRadius: "8px", background: "#ffffff",
              }}>
                <p style={{ fontSize: "32px", marginBottom: "12px" }}>📭</p>
                <p style={{ color: "#888888", fontSize: "13px" }}>No assignments found.</p>
                <button style={{ ...btnPrimary, marginTop: "20px" }} onClick={openCreate}>
                  + Create your first
                </button>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {filtered.map((a, i) => {
                  const days = getDaysLeft(a.dueDate);
                  return (
                    <div key={a.id} onClick={() => openDetail(a.id)} style={{
                      background: "#ffffff", border: "1px solid #dddddd", borderRadius: "6px",
                      padding: "18px 22px", cursor: "pointer", transition: "border-color 0.2s, background 0.2s",
                      display: "grid", gridTemplateColumns: "1fr auto", gap: "12px", alignItems: "center",
                      animation: `fadeUp ${0.2 + i * 0.05}s ease`,
                    }}
                      onMouseEnter={e => {
                        (e.currentTarget as HTMLElement).style.borderColor = "#1a1a1a";
                        (e.currentTarget as HTMLElement).style.background = "#f9f9f9";
                      }}
                      onMouseLeave={e => {
                        (e.currentTarget as HTMLElement).style.borderColor = "#dddddd";
                        (e.currentTarget as HTMLElement).style.background = "#ffffff";
                      }}
                    >
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "6px" }}>
                          <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: "15px", color: "#1a1a1a" }}>
                            {a.title}
                          </span>
                          <StatusBadge status={a.status} />
                        </div>
                        <div style={{ display: "flex", gap: "16px", fontSize: "12px", color: "#888888" }}>
                          <span>{a.subject}</span>
                          <span>·</span>
                          <span>Due {formatDate(a.dueDate)}</span>
                        </div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <span style={{ fontSize: "12px", color: days.color, fontWeight: 500 }}>{days.label}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ── DETAIL VIEW ── */}
        {view === "detail" && selected && (
          <div style={{ animation: "fadeUp 0.3s ease" }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "32px" }}>
              <div>
                <p style={{ fontSize: "11px", color: "#888888", letterSpacing: "0.1em", marginBottom: "8px" }}>ASSIGNMENT DETAIL</p>
                <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: "28px", fontWeight: 800, marginBottom: "10px", color: "#1a1a1a" }}>
                  {selected.title}
                </h1>
                <StatusBadge status={selected.status} />
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <button style={btnPrimary} onClick={() => openEdit(selected)}>Edit</button>
                <button style={btnDanger} onClick={() => setDeleteConfirm(selected.id)}>Delete</button>
              </div>
            </div>

            <div style={{
              background: "#ffffff", border: "1px solid #dddddd", borderRadius: "8px", overflow: "hidden",
            }}>
              {[
                { label: "Subject", value: selected.subject },
                { label: "Due Date", value: formatDate(selected.dueDate) },
                { label: "Description", value: selected.description },
                { label: "Created", value: formatDate(selected.createdAt) },
                { label: "Last Updated", value: formatDate(selected.updatedAt) },
                { label: "ID", value: selected.id },
              ].map((row, i) => (
                <div key={row.label} style={{
                  display: "grid", gridTemplateColumns: "160px 1fr",
                  padding: "16px 22px", borderBottom: i < 5 ? "1px solid #eeeeee" : "none",
                }}>
                  <span style={{ fontSize: "11px", color: "#888888", letterSpacing: "0.08em", paddingTop: "2px" }}>
                    {row.label.toUpperCase()}
                  </span>
                  <span style={{ fontSize: "13px", color: "#1a1a1a", lineHeight: 1.6 }}>{row.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── CREATE / EDIT FORM ── */}
        {(view === "create" || view === "edit") && (
          <div style={{ animation: "fadeUp 0.3s ease", maxWidth: "600px" }}>
            <p style={{ fontSize: "11px", color: "#888888", letterSpacing: "0.1em", marginBottom: "8px" }}>
              {view === "create" ? "NEW ASSIGNMENT" : "EDIT ASSIGNMENT"}
            </p>
            <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: "26px", fontWeight: 800, marginBottom: "32px", color: "#1a1a1a" }}>
              {view === "create" ? "Add to Log Book" : `Editing: ${selected?.title}`}
            </h1>

            {error && (
              <div style={{
                background: "#fff0f0", border: "1px solid #ffcccc", borderRadius: "4px",
                padding: "12px 16px", marginBottom: "20px", color: "#cc0000", fontSize: "13px",
              }}>{error}</div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
              {[
                { label: "TITLE", key: "title", placeholder: "e.g. REST API Assignment" },
                { label: "SUBJECT", key: "subject", placeholder: "e.g. Web Development" },
                { label: "DUE DATE", key: "dueDate", placeholder: "", type: "date" },
              ].map(f => (
                <div key={f.key}>
                  <label style={{ display: "block", fontSize: "11px", color: "#888888", letterSpacing: "0.1em", marginBottom: "8px" }}>
                    {f.label}
                  </label>
                  <input
                    type={f.type || "text"}
                    placeholder={f.placeholder}
                    value={form[f.key as keyof typeof form]}
                    onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                    style={inputStyle}
                    onFocus={e => (e.target.style.borderColor = "#1a1a1a")}
                    onBlur={e => (e.target.style.borderColor = "#cccccc")}
                  />
                </div>
              ))}

              <div>
                <label style={{ display: "block", fontSize: "11px", color: "#888888", letterSpacing: "0.1em", marginBottom: "8px" }}>
                  DESCRIPTION
                </label>
                <textarea
                  placeholder="Describe the assignment..."
                  value={form.description}
                  rows={4}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  style={{ ...inputStyle, resize: "vertical", lineHeight: 1.6 }}
                  onFocus={e => (e.target.style.borderColor = "#1a1a1a")}
                  onBlur={e => (e.target.style.borderColor = "#cccccc")}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "11px", color: "#888888", letterSpacing: "0.1em", marginBottom: "8px" }}>
                  STATUS
                </label>
                <select
                  value={form.status}
                  onChange={e => setForm({ ...form, status: e.target.value as Assignment["status"] })}
                  style={{ ...inputStyle, cursor: "pointer" }}
                  onFocus={e => (e.target.style.borderColor = "#1a1a1a")}
                  onBlur={e => (e.target.style.borderColor = "#cccccc")}
                >
                  <option value="pending">Pending</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div style={{ display: "flex", gap: "12px", paddingTop: "8px" }}>
                <button style={{ ...btnPrimary, opacity: saving ? 0.6 : 1 }} onClick={handleSubmit} disabled={saving}>
                  {saving ? "Saving..." : view === "create" ? "Create Assignment" : "Save Changes"}
                </button>
                <button style={btnGhost} onClick={() => setView("list")}>Cancel</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}