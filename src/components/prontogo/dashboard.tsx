import { Link } from "@tanstack/react-router";
import {
  Plus,
  ArrowRight,
  Layers3,
  CircleCheck,
  Inbox,
  Send,
  BriefcaseBusiness,
  UsersRound,
  CalendarDays,
  ChevronRight,
  MapPin,
  Clock3,
  ShieldCheck,
  ArrowUpRight,
  TrendingUp,
  Wrench,
} from "lucide-react";
import { useProvider } from "./store";
import { Panel, Stat, Avatar, Badge, ServiceIcon } from "./ui";
export function Dashboard() {
  const { state } = useProvider();
  const available = state.workers.filter((w) => w.status === "Available");
  const requests = state.requests.slice(0, 4);
  return (
    <>
      <div className="dashboard-heading">
        <div>
          <div className="eyebrow">YOUR WORKSPACE AT A GLANCE</div>
          <h1>Dashboard</h1>
          <p>Your requests, team, and jobs — all in one place.</p>
        </div>
        <span className="date-chip">
          <CalendarDays size={15} />
          Sunday, December 6, 2026
        </span>
      </div>
      <section className="welcome-banner">
        <div className="welcome-copy">
          <span className="welcome-label">
            <span />
            YOUR DAY, SIMPLIFIED
          </span>
          <h2>
            Welcome back, {state.profile.name.split(" ")[0]}
            <span className="welcome-comma">.</span>
          </h2>
          <p>
            You have {state.requests.filter((r) => r.status === "New Requests").length} new requests
            to review.
            <br className="desktop-break" /> Start with a request, choose a worker, then send your
            offer.
          </p>
          <div className="actions">
            <Link className="btn btn-primary" to="/requests">
              <Inbox size={18} /> Review Requests <ArrowRight size={16} />
            </Link>
            <Link className="btn btn-white" to="/services" search={{ status: "add" }}>
              <Plus size={17} /> Add New Service
            </Link>
          </div>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <div className="art-ring ring-one" />
          <div className="art-ring ring-two" />
          <div className="art-icon">
            <Wrench size={44} strokeWidth={1.5} />
          </div>
          <div className="art-small art-check">
            <CircleCheck size={24} />
          </div>
          <div className="art-small art-users">
            <UsersRound size={24} />
          </div>
          <div className="art-note">
            <span className="art-note-icon">
              <ShieldCheck size={21} />
            </span>
            <div>
              <strong>Great service. Every time.</strong>
              <small>Your skills, their peace of mind.</small>
            </div>
          </div>
        </div>
      </section>
      <section className="quick-actions-section" aria-label="Quick actions">
        <div className="section-label">
          <h2>What would you like to do?</h2>
          <span>Your everyday shortcuts</span>
        </div>
        <div className="quick-actions-grid">
          <Link to="/requests" className="quick-action">
            <span className="quick-action-icon primary">
              <Inbox size={22} />
            </span>
            <div>
              <strong>Review requests</strong>
              <small>See what customers need</small>
            </div>
            <ArrowUpRight size={18} />
          </Link>
          <Link to="/workers" className="quick-action">
            <span className="quick-action-icon teal">
              <UsersRound size={22} />
            </span>
            <div>
              <strong>Manage workers</strong>
              <small>Check team availability</small>
            </div>
            <ArrowUpRight size={18} />
          </Link>
          <Link to="/offers" className="quick-action">
            <span className="quick-action-icon violet">
              <BriefcaseBusiness size={22} />
            </span>
            <div>
              <strong>Track offers & jobs</strong>
              <small>Follow every assignment</small>
            </div>
            <ArrowUpRight size={18} />
          </Link>
          <Link to="/services" className="quick-action">
            <span className="quick-action-icon warning">
              <Layers3 size={22} />
            </span>
            <div>
              <strong>Manage services</strong>
              <small>Update your service catalog</small>
            </div>
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>
      <div className="stats-grid six">
        <Stat
          label="Total Services"
          value={state.services.length}
          icon={Layers3}
          detail={`Across ${new Set(state.services.map((s) => s.category)).size} categories`}
          trend="2"
        />
        <Stat
          label="Active Services"
          value={state.services.filter((s) => s.active).length}
          icon={CircleCheck}
          detail="Ready for requests"
          tone="success"
        />
        <Stat
          label="Incoming Requests"
          value={state.requests.filter((r) => r.status === "New Requests").length}
          icon={Inbox}
          detail="Waiting for your review"
          tone="primary"
        />
        <Stat
          label="Active Offers"
          value={state.offers.filter((o) => o.status === "Pending").length}
          icon={Send}
          detail="Awaiting confirmation"
          tone="warning"
        />
        <Stat
          label="Assigned Jobs"
          value={state.workers.filter((w) => w.status === "Assigned").length}
          icon={BriefcaseBusiness}
          detail="Currently in progress"
          tone="teal"
        />
        <Stat
          label="Available Workers"
          value={available.length}
          icon={UsersRound}
          detail="Ready to get started"
          tone="violet"
        />
      </div>
      <div className="dashboard-main-grid">
        <Panel
          title="Incoming requests"
          subtitle="Your next opportunity to make a difference."
          action={
            <Link className="text-link" to="/requests">
              View all
              <ArrowUpRight size={15} />
            </Link>
          }
        >
          <div className="table-wrap">
            <table className="requests-preview">
              <thead>
                <tr>
                  <th>CUSTOMER & REQUEST</th>
                  <th>SERVICE</th>
                  <th>STATUS</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <div className="person-row">
                        <Avatar name={r.customer} initials={r.initials} small />
                        <div>
                          <strong>{r.customer}</strong>
                          <small>
                            {r.id} <span>· {r.time}</span>
                          </small>
                        </div>
                      </div>
                      <p className="request-snippet">{r.problem}</p>
                    </td>
                    <td>
                      <div className="mini-service">
                        <ServiceIcon category={r.category} />
                        <span>{r.category}</span>
                      </div>
                      <small className="location-line">
                        <MapPin size={11} />
                        {r.address.split(",").slice(-2).join(",").trim()}
                      </small>
                    </td>
                    <td>
                      <Badge>{r.status === "New Requests" ? "New Requests" : r.status}</Badge>
                    </td>
                    <td>
                      <Link
                        className="row-arrow"
                        to="/requests/$requestId"
                        params={{ requestId: r.id }}
                        aria-label={`View request ${r.id}`}
                      >
                        <span>View</span>
                        <ArrowUpRight size={17} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="panel-foot">
            <span>
              <span className="live-dot" />
              Matched to your services and area
            </span>
            <Link to="/requests">
              Manage requests
              <ArrowRight size={13} />
            </Link>
          </div>
        </Panel>
        <Panel
          title="Your team, ready to help"
          subtitle={`${available.length} workers available right now`}
          action={<span className="live-dot" />}
        >
          <div className="worker-preview-list">
            {state.workers.slice(0, 4).map((w) => (
              <Link
                to="/workers/$workerId"
                params={{ workerId: w.id }}
                key={w.id}
                className="worker-preview"
              >
                <Avatar name={w.name} initials={w.initials} />
                <div>
                  <strong>{w.name}</strong>
                  <small>
                    {w.category} <span>· {w.experience} yrs</span>
                  </small>
                  <Badge>{w.status}</Badge>
                </div>
                <ChevronRight size={16} />
              </Link>
            ))}
          </div>
          <div className="panel-foot">
            <Link to="/workers">
              Manage Workers
              <ArrowRight size={14} />
            </Link>
          </div>
        </Panel>
      </div>
      <div className="dashboard-secondary-grid">
        <Panel
          title="Service demand"
          subtitle="A snapshot of what your customers need most."
          action={
            <span className="period-label">
              This month
              <ChevronDownIcon />
            </span>
          }
        >
          <div className="chart-summary">
            <strong>
              {state.services.reduce((sum, s) => sum + s.demand, 0)}
              <span>total requests</span>
            </strong>
            <span className="positive">
              <TrendingUp size={14} />
              12.8% <small>vs. last month</small>
            </span>
          </div>
          <div className="bar-chart">
            {state.services.map((s) => (
              <div className="bar-column" key={s.id}>
                <span className="bar-value">{s.demand}</span>
                <div className="bar-track">
                  <div
                    className={`bar-fill tone-${state.services.indexOf(s)}`}
                    style={{ height: `${s.demand}%` }}
                  />
                </div>
                <small>{s.category === "Appliance Repair" ? "Appliance" : s.category}</small>
              </div>
            ))}
          </div>
          <div className="chart-legend">
            <span className="legend-square" />
            Requests by service category<span className="chart-demo">Sample insights</span>
          </div>
        </Panel>
        <Panel
          title="Recent activity"
          subtitle="The latest in your workspace."
          action={
            <Link className="text-link" to="/notifications">
              View all
              <ArrowUpRight size={15} />
            </Link>
          }
        >
          <div className="activity-list">
            {state.notices.slice(0, 4).map((n) => (
              <div className="activity-item" key={n.id}>
                <span className={`activity-icon ${n.type}`}>
                  {n.type === "request" ? (
                    <Inbox size={16} />
                  ) : n.type === "verification" ? (
                    <ShieldCheck size={16} />
                  ) : (
                    <Send size={16} />
                  )}
                </span>
                <div>
                  <strong>{n.text}</strong>
                  <p>{n.detail}</p>
                  <small>
                    <Clock3 size={11} />
                    {n.time}
                  </small>
                </div>
                {!n.read && <i className="nav-unread" />}
              </div>
            ))}
          </div>
        </Panel>
      </div>
      <div className="dashboard-bottom">
        <div className="verification-nudge">
          <span className="nudge-icon">
            <ShieldCheck size={26} />
          </span>
          <div>
            <strong>A verified business builds more trust.</strong>
            <p>Complete your business registration to finish your provider verification.</p>
          </div>
          <Link to="/verification" className="btn btn-outline">
            Review Documents
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </>
  );
}
function ChevronDownIcon() {
  return <ChevronRight size={13} style={{ transform: "rotate(90deg)" }} />;
}
