import { useCallback, useEffect, useState } from "react";
import {
  Archive,
  BarChart3,
  Briefcase,
  ChevronRight,
  Globe,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  Trash2,
  User,
  X,
} from "lucide-react";

const ADMIN_EMAIL = "passymiller2008@gmail.com";

const api = async (path, options = {}) => {
  const response = await fetch(path, {
    credentials: "same-origin",
    ...options,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Request failed.");
  return data;
};

function Field({ label, name, type = "text", autoComplete, readOnly = false, defaultValue, minLength }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs text-muted-foreground">{label}</span>
      <input
        name={name}
        type={type}
        autoComplete={autoComplete}
        readOnly={readOnly}
        defaultValue={defaultValue}
        minLength={minLength}
        required
        className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm outline-none focus:border-primary/60"
      />
    </label>
  );
}

function AuthScreen({ setup = false, onAuthenticated, onSetupComplete }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    const form = new FormData(event.currentTarget);
    try {
      if (setup) {
        await api("/api/admin/setup", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            token: form.get("token"),
            name: form.get("name"),
            email: form.get("email"),
            password: form.get("password"),
            passwordConfirmation: form.get("passwordConfirmation"),
          }),
        });
        onSetupComplete();
      } else {
        const data = await api("/api/admin/login", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
        });
        onAuthenticated(data.administrator, data.csrf);
      }
    } catch (caught) {
      setError(caught.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-6 bg-background">
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-white/10 bg-card p-7 shadow-2xl">
        <p className="text-xs uppercase tracking-[0.24em] text-primary">{setup ? "One-time setup" : "Private area"}</p>
        <h1 className="mt-3 text-3xl font-bold">{setup ? "Create administrator password" : "Administrator login"}</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {setup
            ? "Enter the server setup token and create your private password."
            : "Sign in with the designated portfolio owner account."}
        </p>
        <div className="mt-7 space-y-4">
          {setup ? <Field label="Setup token" name="token" type="password" autoComplete="off" /> : null}
          {setup ? <Field label="Name" name="name" autoComplete="name" /> : null}
          <Field
            label="Administrator email"
            name="email"
            type="email"
            autoComplete="email"
            readOnly={setup}
            defaultValue={ADMIN_EMAIL}
          />
          <Field label="Password" name="password" type="password" autoComplete={setup ? "new-password" : "current-password"} minLength={setup ? 12 : undefined} />
          {setup ? <Field label="Confirm password" name="passwordConfirmation" type="password" autoComplete="new-password" minLength={12} /> : null}
        </div>
        {error ? <p role="alert" className="mt-4 text-sm text-primary">{error}</p> : null}
        <button disabled={busy} className="mt-6 w-full rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-60">
          {busy ? "Please wait..." : setup ? "Create password" : "Sign in"}
        </button>
        {setup ? (
          <a href="/admin/login" className="mt-5 block text-center text-xs text-muted-foreground hover:text-primary">
            Back to login
          </a>
        ) : (
          <a href="/admin/setup" className="mt-5 block text-center text-xs text-muted-foreground hover:text-primary">
            Initial administrator setup
          </a>
        )}
      </form>
    </main>
  );
}

function AccessChoice({ administrator }) {
  return (
    <main className="min-h-screen bg-background px-6 py-16 flex items-center">
      <div className="mx-auto w-full max-w-5xl">
        <p className="text-xs uppercase tracking-[0.24em] text-primary">Authenticated administrator</p>
        <h1 className="mt-4 max-w-2xl text-4xl sm:text-6xl font-bold tracking-tight">
          Choose where to go.
        </h1>
        <p className="mt-5 max-w-xl text-sm leading-7 text-muted-foreground">
          Signed in as {administrator.name} · {administrator.email}
        </p>
        <div className="mt-10 grid md:grid-cols-2 gap-5">
          <a href="/" className="group rounded-2xl border border-white/10 p-7 hover:border-primary/50 transition">
            <Globe className="text-primary" />
            <p className="mt-8 text-xs uppercase tracking-[0.2em] text-muted-foreground">Option A</p>
            <h2 className="mt-3 text-2xl font-semibold">Visit Public Website</h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">Open the normal portfolio exactly as ordinary visitors see it.</p>
            <span className="mt-7 inline-flex items-center gap-2 text-sm text-primary">Open website <ChevronRight size={16} /></span>
          </a>
          <a href="/admin/dashboard" className="group rounded-2xl border border-primary/30 bg-primary/[0.07] p-7 hover:border-primary transition">
            <User className="text-primary" />
            <p className="mt-8 text-xs uppercase tracking-[0.2em] text-muted-foreground">Option B</p>
            <h2 className="mt-3 text-2xl font-semibold">Enter Admin Panel</h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">Open the private dashboard and manage portfolio data.</p>
            <span className="mt-7 inline-flex items-center gap-2 text-sm text-primary">Enter dashboard <ChevronRight size={16} /></span>
          </a>
        </div>
      </div>
    </main>
  );
}

export default function AdminApp() {
  const [administrator, setAdministrator] = useState(null);
  const [csrf, setCsrf] = useState("");
  const [checking, setChecking] = useState(true);
  const [authError, setAuthError] = useState("");
  const [route, setRoute] = useState(window.location.pathname);

  const navigate = useCallback((path) => {
    window.history.pushState({}, "", path);
    setRoute(path);
  }, []);

  const replace = useCallback((path) => {
    window.history.replaceState({}, "", path);
    setRoute(path);
  }, []);

  useEffect(() => {
    api("/api/admin/me")
      .then((data) => {
        setAdministrator(data.administrator);
        setCsrf(data.csrf);
        if (window.location.pathname === "/admin/login") replace("/admin");
      })
      .catch(() => {
        if (window.location.pathname === "/admin" || window.location.pathname === "/admin/dashboard") {
          replace("/admin/login");
        }
      })
      .finally(() => setChecking(false));
    const handlePopState = () => setRoute(window.location.pathname);
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [replace]);

  const logout = async () => {
    setAuthError("");
    try {
      await api("/api/admin/logout", {
        method: "POST",
        headers: { "x-csrf-token": csrf },
      });
      setAdministrator(null);
      setCsrf("");
      navigate("/admin/login");
    } catch (caught) {
      setAuthError(caught.message);
    }
  };

  if (checking) {
    return <main className="min-h-screen flex items-center justify-center bg-background text-muted-foreground">Loading private area...</main>;
  }

  if (!administrator) {
    if (route === "/admin/setup") {
      return <AuthScreen setup onSetupComplete={() => navigate("/admin/login")} />;
    }
    return (
      <AuthScreen
        onAuthenticated={(account, token) => {
          setAdministrator(account);
          setCsrf(token);
          navigate("/admin");
        }}
      />
    );
  }

  if (route === "/admin" || route === "/admin/") return <AccessChoice administrator={administrator} />;
  if (route === "/admin/login") return null;
  if (route === "/admin/dashboard") return <Dashboard administrator={administrator} csrf={csrf} onLogout={logout} authError={authError} />;
  return <AccessChoice administrator={administrator} />;
}

function Dashboard({ administrator, csrf, onLogout, authError }) {
  const [section, setSection] = useState("overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const nav = [
    ["overview", LayoutDashboard, "Overview"],
    ["messages", Inbox, "Messages"],
    ["inquiries", MessageSquare, "Inquiries"],
    ["content", Briefcase, "Website content"],
    ["settings", Settings, "Account & security"],
  ];

  return (
    <div className="min-h-screen bg-background text-foreground lg:grid lg:grid-cols-[240px_1fr]">
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-white/10 bg-card p-5 transition-transform lg:static lg:w-auto lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between">
          <span className="font-semibold">AN<span className="text-primary">.</span></span>
          <button aria-label="Close dashboard menu" onClick={() => setMobileOpen(false)} className="lg:hidden"><X size={20} /></button>
        </div>
        <nav className="mt-10 space-y-2" aria-label="Admin navigation">
          {nav.map(([key, Icon, label]) => (
            <button key={key} onClick={() => { setSection(key); setMobileOpen(false); }} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm ${section === key ? "bg-primary/15 text-primary" : "text-muted-foreground hover:bg-white/[0.03] hover:text-foreground"}`}>
              <Icon size={17} /> {label}
            </button>
          ))}
        </nav>
        <button onClick={onLogout} className="absolute bottom-5 left-5 flex items-center gap-3 text-sm text-muted-foreground hover:text-primary"><LogOut size={17} /> Sign out</button>
      </aside>
      <main className="min-w-0">
        <header className="flex h-16 items-center justify-between border-b border-white/10 px-5 lg:px-8">
          <button aria-label="Open dashboard menu" onClick={() => setMobileOpen(true)} className="lg:hidden"><Menu size={22} /></button>
          <a href="/" className="text-xs text-muted-foreground hover:text-primary">Return to public website</a>
          <span className="text-xs text-muted-foreground">{administrator.name}</span>
        </header>
        {authError ? <p role="alert" className="mx-5 mt-5 rounded-xl border border-red-400/30 px-4 py-3 text-sm text-red-300 lg:mx-8">{authError}</p> : null}
        <div className="p-5 lg:p-8">
          {section === "overview" ? <Overview /> : null}
          {section === "messages" ? <Messages csrf={csrf} /> : null}
          {section === "inquiries" ? <Inquiries csrf={csrf} /> : null}
          {section === "content" ? <ContentView csrf={csrf} /> : null}
          {section === "settings" ? <SettingsView administrator={administrator} csrf={csrf} /> : null}
        </div>
      </main>
    </div>
  );
}

function Overview() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api("/api/admin/overview")
      .then(setData)
      .catch((caught) => setError(caught.message));
  }, []);
  if (error) return <p role="alert" className="text-sm text-red-300">{error}</p>;
  if (!data) return <p className="text-sm text-muted-foreground">Loading overview...</p>;
  const cards = [
    ["Total messages", data.totals.messages],
    ["Unread messages", data.totals.unreadMessages],
    ["Project inquiries", data.totals.inquiries],
    ["Unread inquiries", data.totals.unreadInquiries],
  ];
  return (
    <section>
      <h1 className="text-3xl font-bold">Overview</h1>
      <div className="mt-6 grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map(([label, value]) => (
          <article key={label} className="rounded-2xl border border-white/10 p-5">
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="mt-3 text-3xl font-semibold">{value}</p>
          </article>
        ))}
      </div>
      <div className="mt-6 grid xl:grid-cols-[1.3fr_.7fr] gap-4">
        <article className="rounded-2xl border border-white/10 p-5">
          <div className="flex items-center gap-2"><BarChart3 size={18} className="text-primary" /><h2 className="text-sm font-semibold">Submission activity</h2></div>
          <div className="mt-6 flex h-44 items-end gap-2">
            {data.trend.map((row) => (
              <div key={row.day} className="flex-1">
                <div title={`${row.day}: ${row.count}`} className="min-h-1 rounded-t bg-primary/70" style={{ height: `${Math.max(8, Math.min(100, row.count * 12))}%` }} />
                <p className="mt-2 truncate text-[9px] text-muted-foreground">{row.day.slice(5)}</p>
              </div>
            ))}
            {!data.trend.length ? <p className="text-sm text-muted-foreground">No submission activity yet.</p> : null}
          </div>
        </article>
        <Recent
          title="Recent activity"
          rows={[...data.recentMessages, ...data.recentInquiries]
            .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
            .slice(0, 6)}
        />
      </div>
    </section>
  );
}

function Recent({ title, rows }) {
  return (
    <article className="rounded-2xl border border-white/10">
      <h2 className="border-b border-white/10 px-5 py-4 text-sm font-semibold">{title}</h2>
      <div className="divide-y divide-white/[0.06]">
        {rows.map((row) => (
          <div key={row.id} className="px-5 py-4">
            <p className="text-sm">{row.name}</p>
            <p className="mt-1 text-xs text-muted-foreground">{row.subject || row.project_type || row.email}</p>
          </div>
        ))}
        {!rows.length ? <p className="p-5 text-sm text-muted-foreground">No activity yet.</p> : null}
      </div>
    </article>
  );
}

function Messages({ csrf }) {
  const [messages, setMessages] = useState([]);
  const [selected, setSelected] = useState(null);
  const [query, setQuery] = useState("");
  const [reply, setReply] = useState("");
  const [archived, setArchived] = useState(false);
  const [error, setError] = useState("");
  const load = useCallback(() => api(`/api/admin/messages?q=${encodeURIComponent(query)}&archived=${archived ? "1" : "0"}`).then((data) => setMessages(data.messages)).catch((caught) => setError(caught.message)), [query, archived]);
  useEffect(() => { load(); }, [load]);

  const openMessage = async (id) => {
    try {
      const data = await api(`/api/admin/messages/${id}`);
      setSelected(data.message);
      await load();
    } catch (caught) { setError(caught.message); }
  };
  const update = async (body) => {
    try {
      await api(`/api/admin/messages/${selected.id}`, { method: "PATCH", headers: { "content-type": "application/json", "x-csrf-token": csrf }, body: JSON.stringify(body) });
      setSelected({ ...selected, ...body, is_archived: body.archived ?? selected.is_archived });
      await load();
    } catch (caught) { setError(caught.message); }
  };
  const remove = async () => {
    try {
      await api(`/api/admin/messages/${selected.id}`, { method: "DELETE", headers: { "x-csrf-token": csrf } });
      setSelected(null);
      await load();
    } catch (caught) { setError(caught.message); }
  };
  const sendReply = async () => {
    try {
      await api(`/api/admin/messages/${selected.id}/reply`, { method: "POST", headers: { "content-type": "application/json", "x-csrf-token": csrf }, body: JSON.stringify({ reply }) });
      setReply("");
      setSelected({ ...selected, status: "replied" });
      await load();
    } catch (caught) { setError(caught.message); }
  };

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl font-bold">Messages</h1><label className="flex items-center gap-2 text-sm text-muted-foreground"><input type="checkbox" checked={archived} onChange={(event) => setArchived(event.target.checked)} /> Archived</label></div>
      <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search messages" className="mt-5 w-full max-w-md rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm outline-none focus:border-primary/60" />
      {error ? <p role="alert" className="mt-3 text-sm text-primary">{error}</p> : null}
      <div className="mt-5 grid lg:grid-cols-[350px_1fr] gap-4">
        <div className="rounded-2xl border border-white/10 divide-y divide-white/[0.06] max-h-[520px] overflow-auto">
          {messages.map((message) => <button key={message.id} onClick={() => openMessage(message.id)} className="w-full px-4 py-4 text-left hover:bg-white/[0.03]"><p className="text-sm font-medium">{message.name}</p><p className="mt-1 truncate text-xs text-muted-foreground">{message.subject}</p></button>)}
          {!messages.length ? <p className="p-5 text-sm text-muted-foreground">No messages found.</p> : null}
        </div>
        {selected ? (
          <article className="rounded-2xl border border-white/10 p-5">
            <div className="flex flex-wrap justify-between gap-3 border-b border-white/10 pb-4"><div><h2 className="font-semibold">{selected.name}</h2><p className="text-xs text-muted-foreground">{selected.email}</p></div><div className="flex gap-2"><button title="Toggle read" onClick={() => update({ status: selected.status === "unread" ? "read" : "unread" })} className="rounded-lg border border-white/10 p-2 text-muted-foreground hover:text-primary"><Inbox size={16} /></button><button title="Archive" onClick={() => update({ archived: !selected.is_archived })} className="rounded-lg border border-white/10 p-2 text-muted-foreground hover:text-primary"><Archive size={16} /></button><button title="Delete" onClick={remove} className="rounded-lg border border-white/10 p-2 text-muted-foreground hover:text-red-400"><Trash2 size={16} /></button></div></div>
            <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-muted-foreground">{selected.message}</p>
            <textarea value={reply} onChange={(event) => setReply(event.target.value)} rows="4" placeholder="Write a reply" className="mt-5 w-full resize-none rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm outline-none focus:border-primary/60" />
            <button onClick={sendReply} className="mt-3 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground">Send reply</button>
          </article>
        ) : <div className="hidden lg:flex rounded-2xl border border-white/10 items-center justify-center text-sm text-muted-foreground">Select a message</div>}
      </div>
    </section>
  );
}

function Inquiries({ csrf }) {
  const [inquiries, setInquiries] = useState([]);
  const [selected, setSelected] = useState(null);
  const [archived, setArchived] = useState(false);
  const [error, setError] = useState("");
  const load = useCallback(() => api(`/api/admin/inquiries?archived=${archived ? "1" : "0"}`).then((data) => setInquiries(data.inquiries)).catch((caught) => setError(caught.message)), [archived]);
  useEffect(() => { load(); }, [load]);
  const openInquiry = async (id) => {
    try { setSelected((await api(`/api/admin/inquiries/${id}`)).inquiry); } catch (caught) { setError(caught.message); }
  };
  const update = async (body) => {
    try { await api(`/api/admin/inquiries/${selected.id}`, { method: "PATCH", headers: { "content-type": "application/json", "x-csrf-token": csrf }, body: JSON.stringify(body) }); setSelected({ ...selected, ...body }); await load(); } catch (caught) { setError(caught.message); }
  };
  const remove = async () => {
    try { await api(`/api/admin/inquiries/${selected.id}`, { method: "DELETE", headers: { "x-csrf-token": csrf } }); setSelected(null); await load(); } catch (caught) { setError(caught.message); }
  };
  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl font-bold">Project inquiries</h1><label className="flex items-center gap-2 text-sm text-muted-foreground"><input type="checkbox" checked={archived} onChange={(event) => setArchived(event.target.checked)} /> Archived</label></div>
      {error ? <p role="alert" className="mt-3 text-sm text-primary">{error}</p> : null}
      <div className="mt-5 grid lg:grid-cols-[350px_1fr] gap-4">
        <div className="rounded-2xl border border-white/10 divide-y divide-white/[0.06]">{inquiries.map((item) => <button key={item.id} onClick={() => openInquiry(item.id)} className="w-full px-4 py-4 text-left hover:bg-white/[0.03]"><p className="text-sm font-medium">{item.name}</p><p className="mt-1 text-xs text-muted-foreground">{item.project_type}</p></button>)}{!inquiries.length ? <p className="p-5 text-sm text-muted-foreground">No inquiries yet.</p> : null}</div>
        {selected ? <article className="rounded-2xl border border-white/10 p-5"><h2 className="font-semibold">{selected.name}</h2><p className="mt-1 text-xs text-muted-foreground">{selected.email} · {selected.organization || "Independent"}</p><dl className="mt-5 grid sm:grid-cols-2 gap-4 text-sm"><div><dt className="text-xs text-muted-foreground">Project type</dt><dd className="mt-1">{selected.project_type}</dd></div><div><dt className="text-xs text-muted-foreground">Budget</dt><dd className="mt-1">{selected.budget || "Not provided"}</dd></div><div><dt className="text-xs text-muted-foreground">Preferred contact</dt><dd className="mt-1">{selected.preferred_contact}</dd></div><div><dt className="text-xs text-muted-foreground">Submitted</dt><dd className="mt-1">{new Date(selected.created_at).toLocaleString()}</dd></div></dl><p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-muted-foreground">{selected.description}</p><div className="mt-5 flex gap-2"><button onClick={() => update({ status: "replied" })} className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Mark replied</button><button onClick={() => update({ archived: true })} className="rounded-xl border border-white/10 px-4 py-2 text-sm">Archive</button><button onClick={remove} className="ml-auto rounded-xl border border-red-400/30 px-4 py-2 text-sm text-red-300">Delete</button></div></article> : <div className="hidden lg:flex rounded-2xl border border-white/10 items-center justify-center text-sm text-muted-foreground">Select an inquiry</div>}
      </div>
    </section>
  );
}

const contentTabs = [
  ["profile", "Profile & About"],
  ["focusAreas", "Focus Areas"],
  ["skills", "Skills"],
  ["experience", "Experience"],
  ["services", "Services"],
  ["projects", "Projects"],
];

function ProjectsEditor({ content, setContent, csrf, setStatus }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [uploading, setUploading] = useState(false);
  const projects = content.projects || [];
  const project = projects[selectedIndex];

  const updateProject = (field, value) => {
    setStatus("");
    const nextProjects = projects.map((item, index) =>
      index === selectedIndex ? { ...item, [field]: value } : item
    );
    setContent({ ...content, projects: nextProjects });
  };

  const addProject = () => {
    const next = [...projects, {
      title: "",
      description: "",
      technologies: [],
      category: "",
      role: "",
      liveUrl: "",
      sourceUrl: "",
      imageUrl: "",
      published: true,
    }];
    setContent({ ...content, projects: next });
    setSelectedIndex(next.length - 1);
  };

  const removeProject = () => {
    const next = projects.filter((_, index) => index !== selectedIndex);
    setContent({ ...content, projects: next });
    setSelectedIndex(Math.max(0, selectedIndex - 1));
  };

  const uploadImage = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setStatus("");
    try {
      const form = new FormData();
      form.append("file", file);
      const data = await api("/api/admin/project-images", {
        method: "POST",
        headers: { "x-csrf-token": csrf },
        body: form,
      });
      updateProject("imageUrl", data.url);
      setStatus("Project image uploaded.");
    } catch (caught) {
      setStatus(caught.message);
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const save = async () => {
    setStatus("");
    try {
      await api("/api/admin/content", {
        method: "PATCH",
        headers: { "content-type": "application/json", "x-csrf-token": csrf },
        body: JSON.stringify(content),
      });
      setStatus("Projects updated.");
    } catch (caught) {
      setStatus(caught.message);
    }
  };

  return (
    <div className="mt-5 grid lg:grid-cols-[260px_1fr] gap-5">
      <aside className="rounded-2xl border border-white/10 p-3">
        <button onClick={addProject} className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground">Add project</button>
        <div className="mt-3 divide-y divide-white/[0.06]">
          {projects.map((item, index) => (
            <button key={`${item.title}-${index}`} onClick={() => setSelectedIndex(index)} className={`w-full px-3 py-4 text-left text-sm ${selectedIndex === index ? "text-primary" : "text-muted-foreground"}`}>
              {item.title || `Untitled project ${index + 1}`}
              {item.published === false ? " · Draft" : ""}
            </button>
          ))}
        </div>
      </aside>
      {project ? (
        <div className="max-w-3xl rounded-2xl border border-white/10 p-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block"><span className="mb-2 block text-xs text-muted-foreground">Project title</span><input value={project.title || ""} onChange={(event) => updateProject("title", event.target.value)} className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm" /></label>
            <label className="block"><span className="mb-2 block text-xs text-muted-foreground">Category</span><input value={project.category || ""} onChange={(event) => updateProject("category", event.target.value)} className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm" /></label>
          </div>
          <label className="mt-4 block"><span className="mb-2 block text-xs text-muted-foreground">Description</span><textarea value={project.description || ""} onChange={(event) => updateProject("description", event.target.value)} rows="5" className="w-full resize-y rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm" /></label>
          <div className="mt-4 grid sm:grid-cols-2 gap-4">
            <label className="block"><span className="mb-2 block text-xs text-muted-foreground">Role</span><input value={project.role || ""} onChange={(event) => updateProject("role", event.target.value)} className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm" /></label>
            <label className="block"><span className="mb-2 block text-xs text-muted-foreground">Technologies (comma separated)</span><input value={(project.technologies || []).join(", ")} onChange={(event) => updateProject("technologies", event.target.value.split(",").map((item) => item.trim()).filter(Boolean))} className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm" /></label>
          </div>
          <div className="mt-4 grid sm:grid-cols-2 gap-4">
            <label className="block"><span className="mb-2 block text-xs text-muted-foreground">Live URL</span><input value={project.liveUrl || ""} onChange={(event) => updateProject("liveUrl", event.target.value)} className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm" /></label>
            <label className="block"><span className="mb-2 block text-xs text-muted-foreground">Source URL</span><input value={project.sourceUrl || ""} onChange={(event) => updateProject("sourceUrl", event.target.value)} className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm" /></label>
          </div>
          <div className="mt-5 rounded-xl border border-white/10 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium">Project image</p>
                <p className="mt-1 text-xs text-muted-foreground">JPEG, PNG, WebP or AVIF · 5 MB maximum</p>
              </div>
              <label className="cursor-pointer rounded-xl border border-white/10 px-4 py-2 text-sm text-muted-foreground hover:text-primary">
                {uploading ? "Uploading..." : "Choose image"}
                <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={uploadImage} disabled={uploading} className="hidden" />
              </label>
            </div>
            {project.imageUrl ? <img src={project.imageUrl} alt="" className="mt-4 max-h-52 w-full rounded-xl object-cover" /> : null}
          </div>
          <label className="mt-5 flex items-center gap-3 text-sm text-muted-foreground">
            <input type="checkbox" checked={project.published !== false} onChange={(event) => updateProject("published", event.target.checked)} />
            Publish this project
          </label>
          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={save} className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Save projects</button>
            <button onClick={removeProject} className="rounded-xl border border-red-400/30 px-5 py-3 text-sm text-red-300">Remove project</button>
          </div>
        </div>
      ) : <p className="rounded-2xl border border-white/10 p-5 text-sm text-muted-foreground">Add a project to begin.</p>}
    </div>
  );
}

function ContentView({ csrf }) {
  const [content, setContent] = useState(null);
  const [tab, setTab] = useState("profile");
  const [editor, setEditor] = useState("");
  const [status, setStatus] = useState("");
  const [loadError, setLoadError] = useState("");
  useEffect(() => {
    api("/api/admin/content")
      .then((data) => {
        setContent(data.content);
        setEditor(JSON.stringify(data.content.profile, null, 2));
      })
      .catch((caught) => setLoadError(caught.message));
  }, []);
  const selectTab = (key) => {
    setTab(key);
    setEditor(JSON.stringify(content[key], null, 2));
  };
  const save = async () => {
    setStatus("");
    try {
      const parsed = JSON.parse(editor);
      const next = { ...content, [tab]: parsed };
      await api("/api/admin/content", { method: "PATCH", headers: { "content-type": "application/json", "x-csrf-token": csrf }, body: JSON.stringify(next) });
      setContent(next);
      setStatus("Website content updated.");
    } catch (caught) { setStatus(caught.message); }
  };
  if (loadError) return <p role="alert" className="text-sm text-red-300">{loadError}</p>;
  if (!content) return <p className="text-sm text-muted-foreground">Loading website content...</p>;
  return (
    <section>
      <h1 className="text-3xl font-bold">Website content</h1>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">Edit structured content stored in D1. Changes appear on the public website after saving.</p>
      <div className="mt-6 flex flex-wrap gap-2">{contentTabs.map(([key, label]) => <button key={key} onClick={() => selectTab(key)} className={`rounded-full px-4 py-2 text-xs ${tab === key ? "bg-primary text-primary-foreground" : "border border-white/10 text-muted-foreground"}`}>{label}</button>)}</div>
      {tab === "projects" ? (
        <ProjectsEditor content={content} setContent={setContent} csrf={csrf} setStatus={setStatus} />
      ) : (
        <div className="mt-5 max-w-4xl">
          <textarea value={editor} onChange={(event) => setEditor(event.target.value)} rows="22" spellCheck="false" className="w-full resize-y rounded-2xl border border-white/10 bg-black/20 p-5 font-mono text-xs leading-6 outline-none focus:border-primary/60" />
          <div className="mt-4 flex items-center gap-4"><button onClick={save} className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Save section</button></div>
        </div>
      )}
      {status ? <p role="status" className="mt-4 text-sm text-primary">{status}</p> : null}
    </section>
  );
}

function SettingsView({ administrator, csrf }) {
  const [name, setName] = useState(administrator.name);
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [status, setStatus] = useState("");
  const save = async (event) => {
    event.preventDefault();
    setStatus("");
    try {
      await api("/api/admin/settings", { method: "PATCH", headers: { "content-type": "application/json", "x-csrf-token": csrf }, body: JSON.stringify({ name, email: ADMIN_EMAIL, currentPassword, password, passwordConfirmation: confirmation }) });
      setCurrentPassword("");
      setPassword("");
      setConfirmation("");
      setStatus("Account settings updated.");
    } catch (caught) { setStatus(caught.message); }
  };
  return (
    <section>
      <h1 className="text-3xl font-bold">Account & security</h1>
      <form onSubmit={save} className="mt-6 max-w-xl space-y-4 rounded-2xl border border-white/10 p-5">
        <label className="block"><span className="mb-2 block text-xs text-muted-foreground">Name</span><input value={name} onChange={(event) => setName(event.target.value)} required className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm outline-none focus:border-primary/60" /></label>
        <label className="block"><span className="mb-2 block text-xs text-muted-foreground">Administrator email</span><input value={ADMIN_EMAIL} readOnly className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-muted-foreground" /></label>
        <label className="block"><span className="mb-2 block text-xs text-muted-foreground">Current password (required for password change)</span><input value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} type="password" autoComplete="current-password" className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm outline-none focus:border-primary/60" /></label>
        <label className="block"><span className="mb-2 block text-xs text-muted-foreground">New password</span><input value={password} onChange={(event) => setPassword(event.target.value)} type="password" minLength="12" autoComplete="new-password" className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm outline-none focus:border-primary/60" /></label>
        <label className="block"><span className="mb-2 block text-xs text-muted-foreground">Confirm new password</span><input value={confirmation} onChange={(event) => setConfirmation(event.target.value)} type="password" minLength="12" autoComplete="new-password" className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm outline-none focus:border-primary/60" /></label>
        {status ? <p role="status" className="text-sm text-primary">{status}</p> : null}
        <button type="submit" className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Save account</button>
      </form>
    </section>
  );
}
