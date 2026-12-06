import { useEffect, useRef, useState, type ReactNode } from "react";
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
  Menu,
  X,
  ArrowLeft,
} from "lucide-react";
import { useProvider } from "./store";
import { Avatar, Modal } from "./ui";
const navigation = [
  {
    title: "Dashboard",
    to: "/",
    icon: LayoutDashboard,
    group: "Daily work",
    description: "Overview and quick actions",
  },
  {
    title: "Services",
    to: "/services",
    icon: Layers3,
    group: "Business",
    description: "Manage services and pricing",
  },
  {
    title: "Requests",
    to: "/requests",
    icon: Inbox,
    group: "Daily work",
    description: "Review customer requests",
  },
  {
    title: "Workers",
    to: "/workers",
    icon: UsersRound,
    group: "Daily work",
    description: "Find and manage your team",
  },
  {
    title: "Offers & Jobs",
    to: "/offers",
    icon: ClipboardCheck,
    group: "Daily work",
    description: "Track offers and assigned jobs",
  },
  {
    title: "Documents",
    to: "/verification",
    icon: ShieldCheck,
    group: "Business",
    description: "Upload and review verification",
  },
  {
    title: "Penalties",
    to: "/penalties",
    icon: TriangleAlert,
    group: "Business",
    description: "Review penalties and appeals",
  },
  {
    title: "Notifications",
    to: "/notifications",
    icon: Bell,
    group: "Account",
    description: "Read workspace updates",
  },
  {
    title: "My Profile",
    to: "/profile",
    icon: UserRound,
    group: "Account",
    description: "Your business contact details",
  },
  {
    title: "Settings",
    to: "/settings",
    icon: Settings2,
    group: "Account",
    description: "Workspace preferences",
  },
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
  const [searchOpen, setSearchOpen] = useState(false);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((open) => !open);
      }
      if (event.key === "Escape") {
        setMobile(false);
        setProfileMenu(false);
        if (mobile) menuTrigger.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobile]);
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
      <a href="#workspace-main" className="skip-link">
        Skip to content
      </a>
      <aside id="workspace-navigation" className={`sidebar ${mobile ? "mobile-open" : ""}`}>
        <button
          className="icon-button drawer-close"
          aria-label="Close navigation"
          onClick={() => {
            setMobile(false);
            menuTrigger.current?.focus();
          }}
        >
          <X size={20} />
        </button>
        <Link to="/" className="brand">
          <span className="logo-box">PG</span>
          <span className="brand-copy">
            Pronto<span>Go</span>
            <small>PROVIDER WORKSPACE</small>
          </span>
        </Link>
        <nav aria-label="Main navigation">
          {["Daily work", "Business", "Account"].map((group) => (
            <div className="nav-group" key={group}>
              <div className="sidebar-label">{group}</div>
              {navigation
                .filter((item) => item.group === group)
                .map((item) => {
                  const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      search={{}}
                      className={`nav-item ${active ? "active" : ""}`}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMobile(false)}
                      title={item.title}
                    >
                      <item.icon size={20} strokeWidth={1.8} />
                      <span>{item.title}</span>
                      {item.to === "/requests" && newRequests > 0 && (
                        <b className="nav-count">{newRequests}</b>
                      )}
                      {item.to === "/notifications" && unread > 0 && (
                        <span className="nav-unread" />
                      )}
                    </Link>
                  );
                })}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card">
            <span className="help-icon">
              <CircleHelp size={22} />
            </span>
            <h3>Need a hand?</h3>
            <p>Get to know your provider workspace.</p>
            <button onClick={() => setHelp(true)}>
              How it works <ArrowUpRight size={14} />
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
              ref={menuTrigger}
              aria-label="Open navigation"
              aria-expanded={mobile}
              aria-controls="workspace-navigation"
              onClick={() => setMobile(!mobile)}
            >
              <Menu size={22} />
            </button>
            <div className="breadcrumb">
              <Link to="/">Home</Link>
              <ChevronRight size={13} />
              {pathname.split("/").filter(Boolean).length > 1 ? (
                <>
                  <Link to={current.to}>{current.title}</Link>
                  <ChevronRight size={13} />
                  <strong>Details</strong>
                </>
              ) : (
                <strong>{current.title}</strong>
              )}
            </div>
          </div>
          <div className="header-end">
            <button
              className="workspace-search-button"
              onClick={() => setSearchOpen(true)}
              aria-label="Find a page"
            >
              <Search size={18} />
              <span>Find a page...</span>
              <kbd>⌘ K</kbd>
            </button>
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
        <main id="workspace-main" tabIndex={-1} className="workspace-content">
          {pathname.split("/").filter(Boolean).length > 1 && (
            <Link className="back-link" to={current.to}>
              <ArrowLeft size={16} />
              Back to {current.title.toLowerCase()}
            </Link>
          )}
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
      <nav className="mobile-bottom-nav" aria-label="Quick navigation">
        {navigation
          .filter((n) => ["/", "/requests", "/workers", "/offers"].includes(n.to))
          .map((item) => {
            const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? "page" : undefined}
                className={active ? "active" : ""}
                onClick={() => setMobile(false)}
              >
                <item.icon size={21} />
                <span>
                  {item.to === "/" ? "Home" : item.to === "/offers" ? "Jobs" : item.title}
                </span>
              </Link>
            );
          })}
        <button
          onClick={() => setMobile(!mobile)}
          aria-label="More pages"
          aria-expanded={mobile}
          aria-controls="workspace-navigation"
        >
          <Menu size={21} />
          <span>More</span>
        </button>
      </nav>
      <Modal
        title="Where would you like to go?"
        description="Find a page in your workspace."
        open={searchOpen}
        close={() => setSearchOpen(false)}
      >
        <label className="search-field page-finder-input">
          <Search size={20} />
          <input
            autoFocus
            aria-label="Search pages"
            placeholder="Search requests, workers, services..."
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
          />
        </label>
        <div className="page-finder-results">
          {navigation
            .filter((item) =>
              `${item.title} ${item.description}`
                .toLowerCase()
                .includes(globalSearch.toLowerCase()),
            )
            .map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => {
                  setSearchOpen(false);
                  setGlobalSearch("");
                  setMobile(false);
                }}
              >
                <item.icon size={21} />
                <div>
                  <strong>{item.title}</strong>
                  <small>{item.description}</small>
                </div>
                <ChevronRight size={17} />
              </Link>
            ))}
          {!navigation.some((item) =>
            `${item.title} ${item.description}`.toLowerCase().includes(globalSearch.toLowerCase()),
          ) && <p className="finder-empty">No pages found. Try “requests” or “workers”.</p>}
        </div>
      </Modal>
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
