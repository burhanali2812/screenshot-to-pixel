import { useState, type ReactNode } from "react";
import { Link, useRouterState, getRouteApi, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Layers3,
  Inbox,
  UsersRound,
  ClipboardCheck,
  ShieldCheck,
  TriangleAlert,
  Bell,
  UserRound,
  Settings2,
  Search,
  ChevronDown,
  ChevronRight,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  CircleHelp,
  ArrowUpRight,
  Check,
  MapPin,
} from "lucide-react";
import { useProvider } from "./store";
import { Avatar, Modal, Field } from "./ui";
const navigation = [
  { title: "Dashboard", to: "/", icon: LayoutDashboard },
  { title: "Service Catalog", to: "/services", icon: Layers3 },
  { title: "Incoming Requests", to: "/requests", icon: Inbox },
  { title: "Worker Management", to: "/workers", icon: UsersRound },
  { title: "Offers & Assignments", to: "/offers", icon: ClipboardCheck },
  { title: "Verification & Documents", to: "/verification", icon: ShieldCheck },
  { title: "Penalties", to: "/penalties", icon: TriangleAlert },
  { title: "Notifications", to: "/notifications", icon: Bell },
  { title: "Provider Profile", to: "/profile", icon: UserRound },
  { title: "Settings", to: "/settings", icon: Settings2 },
] as const;
export function useFilters() {
  const api = getRouteApi("__root__");
  const search = api.useSearch();
  const navigate = useNavigate();
  return {
    ...search,
    setFilter: (key: string, value: string) =>
      navigate({ to: ".", search: (prev) => ({ ...prev, [key]: value }), replace: true }),
  };
}
export function AppShell({ children }: { children: ReactNode }) {
  const { state, dispatch, ready } = useProvider();
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [profileMenu, setProfileMenu] = useState(false);
  const [help, setHelp] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const current =
    navigation.find((n) => n.to !== "/" && pathname.startsWith(n.to)) ?? navigation[0];
  const unread = state.notices.filter((n) => !n.read).length;
  const newRequests = state.requests.filter((r) => r.status === "New Requests").length;
  if (!state.loggedIn)
    return (
      <div className="demo-login">
        <div className="logo-box">PG</div>
        <h1>Welcome to ProntoGo</h1>
        <p>Service Provider Workspace</p>
        <section className="panel">
          <h2>Explore the provider demo</h2>
          <p>
            Continue as Ahmed Services to manage sample requests and services. This is a simulated
            session, not real account authentication.
          </p>
          <button
            className="btn btn-primary"
            onClick={() => dispatch({ type: "session", loggedIn: true })}
          >
            Enter Demo Workspace <ArrowUpRight size={17} />
          </button>
        </section>
        <small>All information is demonstration data. Changes reset on refresh.</small>
      </div>
    );
  return (
    <div className={`app-shell ${collapsed ? "sidebar-collapsed" : ""}`}>
      {mobile && (
        <button
          className="mobile-overlay"
          aria-label="Close navigation"
          onClick={() => setMobile(false)}
        />
      )}
      <aside className={`sidebar ${mobile ? "mobile-open" : ""}`}>
        <Link to="/" className="brand">
          <span className="logo-box">PG</span>
          <span className="brand-copy">
            Pronto<span>Go</span>
            <small>PROVIDER WORKSPACE</small>
          </span>
        </Link>
        <div className="sidebar-label">WORKSPACE</div>
        <nav aria-label="Main navigation">
          {navigation.map((item, i) => (
            <Link
              key={item.to}
              to={item.to}
              search={{}}
              className={`nav-item ${(item.to === "/" ? pathname === "/" : pathname.startsWith(item.to)) ? "active" : ""} ${i === 7 ? "nav-divider" : ""}`}
              onClick={() => setMobile(false)}
              title={collapsed ? item.title : undefined}
            >
              <item.icon size={19} strokeWidth={1.8} />
              <span>{item.title}</span>
              {item.to === "/requests" && newRequests > 0 && (
                <b className="nav-count">{newRequests}</b>
              )}
              {item.to === "/notifications" && unread > 0 && <span className="nav-unread" />}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card">
            <span className="help-icon">
              <CircleHelp size={22} />
            </span>
            <h3>A little help goes a long way</h3>
            <p>Get to know your provider workspace.</p>
            <button onClick={() => setHelp(true)}>
              View quick guide <ArrowUpRight size={14} />
            </button>
          </div>
          <div className="sidebar-profile">
            <Avatar name={state.profile.owner} image={state.profile.image} />
            <div>
              <strong>{state.profile.name}</strong>
              <small>Service Provider</small>
            </div>
            <Link to="/settings" aria-label="Open provider settings">
              <Settings2 size={18} />
            </Link>
          </div>
        </div>
      </aside>
      <div className="main-column">
        <header className="topbar">
          <div className="header-start">
            <button
              className="icon-button desktop-collapse"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={() => setCollapsed(!collapsed)}
            >
              {collapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}
            </button>
            <button
              className="icon-button mobile-menu"
              aria-label="Open navigation"
              onClick={() => setMobile(!mobile)}
            >
              <PanelLeftOpen size={20} />
            </button>
            <div className="breadcrumb">
              <span>Workspace</span>
              <ChevronRight size={13} />
              <strong>{current.title}</strong>
            </div>
          </div>
          <div className="header-end">
            <form className="header-search" onSubmit={(e) => e.preventDefault()}>
              <Search size={17} />
              <input
                aria-label="Search workspace"
                placeholder="Search anything..."
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
              />
              <kbd>⌘ K</kbd>
              {globalSearch && (
                <div className="search-results">
                  {navigation
                    .filter((n) => n.title.toLowerCase().includes(globalSearch.toLowerCase()))
                    .map((n) => (
                      <Link key={n.to} to={n.to} onClick={() => setGlobalSearch("")}>
                        {n.title}
                        <ChevronRight size={14} />
                      </Link>
                    ))}
                  {!navigation.some((n) =>
                    n.title.toLowerCase().includes(globalSearch.toLowerCase()),
                  ) && <p>No matching pages. Try “requests” or “services”.</p>}
                </div>
              )}
            </form>
            <button
              className={`online-pill ${state.online ? "" : "is-offline"}`}
              onClick={() => dispatch({ type: "online" })}
              aria-label={state.online ? "Go offline" : "Go online"}
            >
              <span />
              {state.online ? "Online" : "Offline"}
            </button>
            <Link
              to="/notifications"
              className="icon-button bell-button"
              aria-label={`Notifications, ${unread} unread`}
            >
              <Bell size={20} />
              {unread > 0 && <i />}
            </Link>
            <div className="profile-dropdown">
              <button
                className="header-avatar"
                onClick={() => setProfileMenu(!profileMenu)}
                aria-label="Open profile menu"
                aria-expanded={profileMenu}
              >
                <Avatar name={state.profile.owner} image={state.profile.image} small />
                <ChevronDown size={14} />
              </button>
              {profileMenu && (
                <div className="dropdown-menu">
                  <strong>{state.profile.name}</strong>
                  <small>{state.profile.email}</small>
                  <Link to="/profile" onClick={() => setProfileMenu(false)}>
                    <UserRound size={16} />
                    My profile
                  </Link>
                  <Link to="/settings" onClick={() => setProfileMenu(false)}>
                    <Settings2 size={16} />
                    Settings
                  </Link>
                  <button
                    onClick={() => {
                      dispatch({ type: "session", loggedIn: false });
                      setProfileMenu(false);
                    }}
                  >
                    <LogOut size={16} />
                    Log out of demo
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="workspace-content">
          {ready && (
            <span data-testid="workspace-ready" className="sr-only">
              Workspace ready
            </span>
          )}
          {children}
          <footer className="workspace-footer">
            <span>© 2026 ProntoGo. Connecting skills with needs.</span>
            <span>
              <span className="demo-dot" />
              Interactive prototype · Demonstration data · Resets on refresh
            </span>
          </footer>
        </main>
      </div>
      <Modal title="Your provider quick guide" open={help} close={() => setHelp(false)}>
        <div className="guide-steps">
          {[
            "Open an incoming request and review the customer’s needs.",
            "Manually select an available worker with matching skills.",
            "Confirm reservation and send your offer within 30 seconds.",
            "Use the customer simulation to accept or reject the offer.",
            "Only an accepted offer finalizes the worker assignment.",
          ].map((s, i) => (
            <p key={s}>
              <span>{i + 1}</span>
              {s}
            </p>
          ))}
        </div>
        <div className="info-box">
          <ShieldCheck size={19} />
          <p>
            OCR, customer responses, and sessions are simulated. No external services are connected.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setHelp(false)}>
          Got it <Check size={16} />
        </button>
      </Modal>
    </div>
  );
}
