import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  MapPin,
  Clock3,
  ArrowRight,
  ArrowLeft,
  Check,
  Info,
  ShieldCheck,
  Star,
  Phone,
  ClipboardList,
  UsersRound,
  Send,
  Timer,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { useProvider } from "./store";
import { useFilters } from "./shell";
import {
  PageHeading,
  Panel,
  FilterBar,
  Badge,
  Avatar,
  ServiceIcon,
  Empty,
  Modal,
  Field,
  Stat,
} from "./ui";
import {
  categories,
  eligibleWorkers,
  matchedRequests,
  money,
  type Worker,
  type Request,
  type Offer,
} from "@/lib/provider-state";
const requestStatuses = [
  "All Requests",
  "New Requests",
  "Under Review",
  "Offer Sent",
  "Accepted",
  "Rejected",
  "Expired",
];
export function RequestsPage() {
  const { state } = useProvider();
  const f = useFilters();
  const matched = matchedRequests(state);
  const rows = matched.filter(
    (r) =>
      `${r.id} ${r.customer} ${r.problem}`.toLowerCase().includes((f.q ?? "").toLowerCase()) &&
      (!f.category || r.category === f.category) &&
      (!f.status || f.status === "All Requests" || r.status === f.status) &&
      (!f.location || r.address.includes(f.location)) &&
      (!f.date || f.date === "2026-12-06"),
  );
  return (
    <>
      <PageHeading
        title="Incoming Requests"
        subtitle="Review customer needs and connect them with the right people."
      />
      <div className="tabs" role="tablist" aria-label="Request status">
        {requestStatuses.map((s) => (
          <button
            role="tab"
            aria-selected={(f.status ?? "All Requests") === s}
            key={s}
            className={(f.status ?? "All Requests") === s ? "active" : ""}
            onClick={() => f.setFilter("status", s)}
          >
            {s}
            <span>
              {s === "All Requests" ? matched.length : matched.filter((r) => r.status === s).length}
            </span>
          </button>
        ))}
      </div>
      <FilterBar
        query={f.q ?? ""}
        onQuery={(v) => f.setFilter("q", v)}
        placeholder="Search request ID, customer, or problem..."
      >
        <select
          aria-label="Request category"
          value={f.category ?? ""}
          onChange={(e) => f.setFilter("category", e.target.value)}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select
          aria-label="Request location"
          value={f.location ?? ""}
          onChange={(e) => f.setFilter("location", e.target.value)}
        >
          <option value="">All Islamabad areas</option>
          {["F-10", "G-9", "F-11", "I-8", "G-11"].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <input
          aria-label="Request date"
          type="date"
          value={f.date ?? ""}
          onChange={(e) => f.setFilter("date", e.target.value)}
          className="date-chip"
        />
      </FilterBar>
      <div className="request-grid">
        {rows.map((r) => (
          <Panel className="request-card" key={r.id}>
            <div className="request-card-header">
              <div className="person-row">
                <Avatar name={r.customer} initials={r.initials} />
                <div>
                  <strong>{r.customer}</strong>
                  <small>{r.id}</small>
                </div>
              </div>
              <Badge>{r.status}</Badge>
            </div>
            <h3>
              <ServiceIcon category={r.category} />
              {r.category}
              <small> / {r.subcategory}</small>
            </h3>
            <p>{r.problem}</p>
            <small className="location-line">
              <MapPin size={13} />
              {r.address}
            </small>
            <div className="request-card-bottom">
              <span>
                <Clock3 size={13} />
                {r.time}
              </span>
              <Link
                className="btn btn-outline btn-small"
                to="/requests/$requestId"
                params={{ requestId: r.id }}
              >
                View Details
                <ArrowRight size={13} />
              </Link>
            </div>
          </Panel>
        ))}
        {!rows.length && (
          <Empty
            title="No matching requests"
            text="Requests are matched to your catalog, category, and Islamabad service area."
          />
        )}
      </div>
    </>
  );
}
export function RequestDetail({ id }: { id: string }) {
  const { state, dispatch } = useProvider();
  const [selection, setSelection] = useState(false);
  const [worker, setWorker] = useState<Worker | null>(null);
  const [reservationError, setReservationError] = useState("");
  const request = matchedRequests(state).find((r) => r.id === id);
  if (!request)
    return (
      <Empty title="Request not found" text="This request is not in your provider workspace." />
    );
  const service = state.services.find((s) => s.id === request.serviceId);
  const active = state.offers.find(
    (o) =>
      o.requestId === id &&
      (o.status === "Reserved" || o.status === "Pending" || o.status === "Accepted"),
  );
  return (
    <>
      <Link to="/requests" className="back-link">
        <ArrowLeft size={14} />
        Back to incoming requests
      </Link>
      <PageHeading
        title={`Request ${request.id}`}
        subtitle={`${request.category} · ${request.subcategory}`}
      >
        <Badge>{request.status}</Badge>
      </PageHeading>
      <div className="detail-grid">
        <Panel
          title="Customer & service details"
          subtitle="Review the scope before selecting a worker."
        >
          <div className="detail-section">
            <div className="person-row">
              <Avatar name={request.customer} initials={request.initials} />
              <div>
                <strong style={{ fontSize: 14 }}>{request.customer}</strong>
                <small>Customer contact is shared after confirmation.</small>
              </div>
            </div>
          </div>
          <div className="detail-section">
            <h3>Problem description</h3>
            <p>{request.problem}</p>
            <dl className="detail-list">
              <div>
                <dt>Category</dt>
                <dd>{request.category}</dd>
              </div>
              <div>
                <dt>Subcategory</dt>
                <dd>{request.subcategory}</dd>
              </div>
            </dl>
          </div>
          <div className="detail-section">
            <h3>Service requirements</h3>
            <p>{request.requirements}</p>
            <h3 style={{ marginTop: 20 }}>Additional instructions</h3>
            <p>{request.instructions}</p>
          </div>
          {request.symptoms && (
            <div className="detail-section">
              <h3>Customer diagnosis · sample information</h3>
              <p>{request.symptoms}</p>
              <small>
                No live AI diagnosis is connected. No customer images were attached to this sample
                request.
              </small>
            </div>
          )}
          <div className="detail-section">
            <h3>Customer location</h3>
            <p className="person-row">
              <MapPin size={17} />
              {request.address}
            </p>
            <div className="info-box">
              <MapPin size={19} />
              <p>
                Service area: Islamabad. Map coordinates and distance are not supplied in this
                demonstration.
              </p>
            </div>
          </div>
        </Panel>
        <div>
          <Panel title="Request overview">
            <div className="panel-body">
              <dl className="detail-list">
                <div>
                  <dt>Request ID</dt>
                  <dd>{request.id}</dd>
                </div>
                <div>
                  <dt>Received</dt>
                  <dd>{request.time}</dd>
                </div>
                <div>
                  <dt>Service price</dt>
                  <dd>{money(service?.price ?? 0)}</dd>
                </div>
                <div>
                  <dt>Pricing type</dt>
                  <dd>{service?.pricing}</dd>
                </div>
              </dl>
              {service?.pricing === "Variable Price" && (
                <div className="info-box">
                  <Info size={17} />
                  <p>
                    Final pricing is agreed between the customer and worker before task execution.
                  </p>
                </div>
              )}
              {active ? (
                <Link
                  to="/offers/$offerId"
                  params={{ offerId: active.id }}
                  className="btn btn-primary"
                >
                  {active.status === "Accepted" ? "View Assignment" : "Continue Offer"}
                  <ArrowRight size={15} />
                </Link>
              ) : (
                <button
                  disabled={!service?.active}
                  className="btn btn-primary"
                  onClick={() => {
                    dispatch({ type: "review", requestId: id });
                    setSelection(true);
                  }}
                >
                  Proceed to Worker Selection
                  <ArrowRight size={15} />
                </button>
              )}
              {!service?.active && (
                <p className="error-text">
                  This service is inactive. Activate it before sending a new offer.
                </p>
              )}
            </div>
          </Panel>
          <div className="info-box">
            <ShieldCheck size={20} />
            <p>
              Workers are selected manually by you. A reservation is temporary; only customer
              confirmation finalizes the assignment.
            </p>
          </div>
          {active && (
            <Panel title="Workflow status">
              <div className="panel-body">
                <OfferTimeline offer={active} />
              </div>
            </Panel>
          )}
        </div>
      </div>
      <Modal
        title="Select an available worker"
        description={`${request.category} · ${request.id}. No automated recommendations or ranking.`}
        open={selection}
        close={() => setSelection(false)}
      >
        <div className="info-box">
          <UsersRound size={18} />
          <p>
            Only available workers with matching service skills are shown. Reserved, assigned, busy,
            and offline workers cannot be selected.
          </p>
        </div>
        {eligibleWorkers(state, request).map((w) => (
          <div className="offer-worker" key={w.id}>
            <Avatar name={w.name} initials={w.initials} />
            <div>
              <strong>{w.name}</strong>
              <small>{w.skills}</small>
              <small>
                {w.experience} years experience · {w.rating} rating
              </small>
            </div>
            <button className="btn btn-primary btn-small" onClick={() => setWorker(w)}>
              Select Worker
            </button>
          </div>
        ))}
        {eligibleWorkers(state, request).length === 0 && (
          <Empty
            title="No suitable workers available"
            text="Please try again when a worker with these skills becomes available."
          />
        )}
      </Modal>
      <Modal
        title="Confirm worker reservation"
        description="Your 30-second offer submission window starts when you confirm."
        open={!!worker}
        close={() => setWorker(null)}
      >
        {worker && (
          <>
            <div className="offer-worker">
              <Avatar name={worker.name} initials={worker.initials} />
              <div>
                <strong>{worker.name}</strong>
                <small>
                  {worker.category} · {worker.experience} years experience
                </small>
              </div>
              <Badge>{worker.status}</Badge>
            </div>
            <dl className="detail-list">
              <div>
                <dt>Customer</dt>
                <dd>{request.customer}</dd>
              </div>
              <div>
                <dt>Request</dt>
                <dd>{request.id}</dd>
              </div>
            </dl>
            <div className="info-box warning">
              <Timer size={20} />
              <p>
                Send the customer an offer within 30 seconds. Otherwise the reservation expires and
                the worker is released.
              </p>
            </div>
            {reservationError && <p className="error-text">{reservationError}</p>}
            <div className="form-footer">
              <button className="btn btn-outline" onClick={() => setWorker(null)}>
                Cancel
              </button>
              <ReserveButton request={request} worker={worker} onError={setReservationError} />
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
function ReserveButton({
  request,
  worker,
  onError,
}: {
  request: Request;
  worker: Worker;
  onError: (s: string) => void;
}) {
  const { state, dispatch } = useProvider();
  const navigate = useFiltersNavigate();
  return (
    <button
      className="btn btn-primary"
      onClick={() => {
        if (!eligibleWorkers(state, request).some((w) => w.id === worker.id)) {
          onError("This worker is no longer available. Select another worker.");
          return;
        }
        const id = `OFF-${2001 + state.offers.length}`;
        dispatch({ type: "reserve", requestId: request.id, workerId: worker.id, now: Date.now() });
        navigate({ to: "/offers/$offerId", params: { offerId: id } });
      }}
    >
      Confirm Reservation
      <Check size={15} />
    </button>
  );
}
import { useNavigate } from "@tanstack/react-router";
function useFiltersNavigate() {
  return useNavigate();
}
export function WorkerCard({ worker: w }: { worker: Worker }) {
  const { state } = useProvider();
  const offer = state.offers.find(
    (o) => o.workerId === w.id && ["Reserved", "Pending", "Accepted"].includes(o.status),
  );
  return (
    <Panel className="worker-card">
      <div className="worker-card-header">
        <Avatar name={w.name} initials={w.initials} />
        <div>
          <h3>{w.name}</h3>
          <p>{w.category}</p>
        </div>
        <Badge>{w.status}</Badge>
      </div>
      <div className="worker-card-info">
        <span>
          <ClipboardList size={13} />
          {w.skills}
        </span>
        <span>
          <MapPin size={13} />
          {w.area}
        </span>
        <span>
          <Phone size={13} />
          {w.phone}
        </span>
      </div>
      <div className="worker-metrics">
        <div>
          <strong>{w.experience} years</strong>
          <small>Experience</small>
        </div>
        <div>
          <strong className="person-row">
            <Star size={12} />
            {w.rating}
          </strong>
          <small>Rating</small>
        </div>
        <div>
          <strong>{w.jobs}</strong>
          <small>Completed jobs</small>
        </div>
      </div>
      <small>
        {offer
          ? `${offer.status === "Accepted" ? "Assignment" : "Reservation"}: ${offer.requestId}`
          : w.status === "Assigned"
            ? "Existing assignment: JOB-0876"
            : `No active reservation${w.status === "Busy" ? " · On another task" : ""}`}
      </small>
      <div className="card-actions">
        <Link className="btn btn-outline" to="/workers/$workerId" params={{ workerId: w.id }}>
          View Worker Details
          <ArrowRight size={14} />
        </Link>
      </div>
    </Panel>
  );
}
export function WorkersPage() {
  const { state } = useProvider();
  const f = useFilters();
  const rows = state.workers.filter(
    (w) =>
      `${w.name} ${w.skills}`.toLowerCase().includes((f.q ?? "").toLowerCase()) &&
      (!f.category || w.category === f.category) &&
      (!f.status || w.status === f.status),
  );
  return (
    <>
      <PageHeading
        title="Worker Management"
        subtitle="Know your team. Keep track of their skills and availability."
      />
      <div className="stats-grid">
        <Stat
          label="Total workers"
          value={state.workers.length}
          icon={UsersRound}
          detail="Your associated team"
        />
        <Stat
          label="Available"
          value={state.workers.filter((w) => w.status === "Available").length}
          icon={CheckCircle2}
          detail="Ready for a request"
          tone="success"
        />
        <Stat
          label="Reserved"
          value={state.workers.filter((w) => w.status === "Reserved").length}
          icon={Timer}
          detail="Temporarily held"
          tone="warning"
        />
        <Stat
          label="Assigned"
          value={state.workers.filter((w) => w.status === "Assigned").length}
          icon={ClipboardList}
          detail="Customer confirmed"
          tone="teal"
        />
      </div>
      <FilterBar
        query={f.q ?? ""}
        onQuery={(v) => f.setFilter("q", v)}
        placeholder="Search workers or skills..."
      >
        <select
          aria-label="Worker skills"
          value={f.category ?? ""}
          onChange={(e) => f.setFilter("category", e.target.value)}
        >
          <option value="">All skills</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select
          aria-label="Worker availability and assignment status"
          value={f.status ?? ""}
          onChange={(e) => f.setFilter("status", e.target.value)}
        >
          <option value="">All statuses</option>
          {["Available", "Reserved", "Assigned", "Busy", "Offline"].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </FilterBar>
      <div className="cards-grid">
        {rows.map((w) => (
          <WorkerCard key={w.id} worker={w} />
        ))}
        {!rows.length && <Empty title="No matching workers" />}
      </div>
    </>
  );
}
export function WorkerDetail({ id }: { id: string }) {
  const { state } = useProvider();
  const worker = state.workers.find((w) => w.id === id);
  if (!worker) return <Empty title="Worker not found" />;
  const offers = state.offers.filter((o) => o.workerId === id);
  return (
    <>
      <Link to="/workers" className="back-link">
        <ArrowLeft size={14} />
        Back to worker management
      </Link>
      <PageHeading title={worker.name} subtitle={`${worker.category} · ${worker.id}`}>
        <Badge>{worker.status}</Badge>
      </PageHeading>
      <div className="detail-grid">
        <WorkerCard worker={worker} />
        <Panel title="Availability & assignment history">
          <div className="panel-body">
            <p>
              Current availability: <Badge>{worker.status}</Badge>
            </p>
            {offers.map((o) => (
              <div className="comparison-row" key={o.id}>
                <div>
                  <Link to="/offers/$offerId" params={{ offerId: o.id }} className="text-link">
                    {o.id} · {o.requestId}
                  </Link>
                  <p>{o.status === "Accepted" ? "Assignment finalized" : "Reservation record"}</p>
                </div>
                <Badge>{o.status}</Badge>
              </div>
            ))}
            {!offers.length && (
              <Empty
                title="No new reservation history"
                text={
                  worker.status === "Assigned"
                    ? "Sample active job JOB-0876 · Home cleaning · I-8, Islamabad."
                    : "New reservations and confirmed assignments will appear here."
                }
              />
            )}
          </div>
        </Panel>
      </div>
    </>
  );
}
export function OffersPage() {
  const { state, now } = useProvider();
  const f = useFilters();
  const statuses = ["All Offers", "Pending", "Accepted", "Rejected", "Expired"];
  const rows = state.offers.filter(
    (o) =>
      (!f.status ||
        f.status === "All Offers" ||
        o.status === f.status ||
        (f.status === "Pending" && o.status === "Reserved")) &&
      `${o.id} ${o.requestId} ${state.requests.find((r) => r.id === o.requestId)?.customer}`
        .toLowerCase()
        .includes((f.q ?? "").toLowerCase()),
  );
  return (
    <>
      <PageHeading
        title="Offers & Assignments"
        subtitle="From a temporary reservation to a confirmed assignment."
      />
      <div className="tabs" role="tablist" aria-label="Offer status">
        {statuses.map((s) => (
          <button
            key={s}
            role="tab"
            aria-selected={(f.status ?? "All Offers") === s}
            className={(f.status ?? "All Offers") === s ? "active" : ""}
            onClick={() => f.setFilter("status", s)}
          >
            {s}
            <span>
              {s === "All Offers"
                ? state.offers.length
                : state.offers.filter(
                    (o) => o.status === s || (s === "Pending" && o.status === "Reserved"),
                  ).length}
            </span>
          </button>
        ))}
      </div>
      <FilterBar
        query={f.q ?? ""}
        onQuery={(v) => f.setFilter("q", v)}
        placeholder="Search offer, request, or customer..."
      />
      <Panel>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>OFFER / REQUEST</th>
                <th>CUSTOMER</th>
                <th>WORKER</th>
                <th>PRICE</th>
                <th>STATUS</th>
                <th>SUBMITTED</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((o) => (
                <tr key={o.id}>
                  <td>
                    <strong>{o.id}</strong>
                    <small style={{ display: "block", marginTop: 5 }}>{o.requestId}</small>
                  </td>
                  <td>{state.requests.find((r) => r.id === o.requestId)?.customer}</td>
                  <td>{state.workers.find((w) => w.id === o.workerId)?.name}</td>
                  <td>{money(o.price)}</td>
                  <td>
                    <Badge>{o.status}</Badge>
                  </td>
                  <td>
                    {o.sentAt
                      ? new Date(o.sentAt).toLocaleTimeString("en-PK", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "Not sent"}
                  </td>
                  <td>
                    <Link
                      className="btn btn-outline btn-small"
                      to="/offers/$offerId"
                      params={{ offerId: o.id }}
                    >
                      View Details
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!rows.length && (
          <Empty
            title="No offers yet"
            text="Open an incoming request, reserve an available worker, and send your first offer."
          />
        )}
      </Panel>
      <Panel
        title="Worker reservations"
        subtitle="Temporary holds only. Customer acceptance is required to finalize assignment."
        className="section-gap"
      >
        {state.offers
          .filter((o) => o.status === "Reserved" || o.status === "Pending")
          .map((o) => (
            <div className="comparison-row" key={o.id}>
              <div>
                <strong>{state.workers.find((w) => w.id === o.workerId)?.name}</strong>
                <p>
                  {o.requestId} · Started {new Date(o.reservedAt).toLocaleTimeString("en-PK")}
                </p>
              </div>
              <span>{Math.max(0, Math.ceil((o.deadline - now) / 1000))}s remaining</span>
              <Badge>Reserved</Badge>
            </div>
          ))}
        {!state.offers.some((o) => o.status === "Reserved" || o.status === "Pending") && (
          <Empty
            title="No active reservations"
            text="Available workers are ready for your next request."
          />
        )}
      </Panel>
    </>
  );
}
export function OfferTimeline({ offer }: { offer: Offer }) {
  return (
    <div className="timeline">
      {offer.history.map((h, i) => (
        <p key={i}>{h}</p>
      ))}
    </div>
  );
}
export function OfferDetail({ id }: { id: string }) {
  const { state, dispatch, now } = useProvider();
  const offer = state.offers.find((o) => o.id === id);
  const [notes, setNotes] = useState("");
  const [price, setPrice] = useState<number | null>(null);
  const [error, setError] = useState("");
  if (!offer)
    return (
      <Empty
        title="Offer not found"
        text="The worker may no longer be available. Return to requests to try again."
      />
    );
  const worker = state.workers.find((w) => w.id === offer.workerId);
  const request = state.requests.find((r) => r.id === offer.requestId);
  const service = state.services.find((s) => s.id === request?.serviceId);
  const remaining = Math.max(0, Math.ceil((offer.deadline - now) / 1000));
  return (
    <>
      <Link to="/offers" className="back-link">
        <ArrowLeft size={14} />
        Back to offers & assignments
      </Link>
      <PageHeading
        title={offer.status === "Accepted" ? "Assignment Confirmed" : `Offer ${offer.id}`}
        subtitle={`${request?.customer} · ${offer.requestId}`}
      >
        <Badge>{offer.status}</Badge>
      </PageHeading>
      <div className="detail-grid">
        <Panel title={offer.status === "Reserved" ? "Prepare your service offer" : "Offer details"}>
          <div className="panel-body">
            {(offer.status === "Reserved" || offer.status === "Pending") && (
              <div className="countdown">
                <div>
                  <h3>
                    {offer.status === "Reserved"
                      ? "Send your offer within 30 seconds"
                      : "Waiting for Customer Confirmation"}
                  </h3>
                  <p>
                    {offer.status === "Reserved"
                      ? "The worker will be released if this timer expires."
                      : "Customer has one minute to respond. Assignment is not final yet."}
                  </p>
                </div>
                <strong role="timer" aria-label="Time remaining">
                  {String(Math.floor(remaining / 60)).padStart(2, "0")}:
                  {String(remaining % 60).padStart(2, "0")}
                </strong>
              </div>
            )}
            {worker && (
              <div className="offer-worker">
                <Avatar name={worker.name} initials={worker.initials} />
                <div>
                  <strong>{worker.name}</strong>
                  <small>{worker.skills}</small>
                </div>
                <Badge>{worker.status}</Badge>
              </div>
            )}
            <dl className="detail-list">
              <div>
                <dt>Customer request</dt>
                <dd>{offer.requestId}</dd>
              </div>
              <div>
                <dt>Service</dt>
                <dd>{service?.name}</dd>
              </div>
              <div>
                <dt>Pricing model</dt>
                <dd>{service?.pricing}</dd>
              </div>
              <div>
                <dt>Offered price</dt>
                <dd>{money(offer.price)}</dd>
              </div>
            </dl>
            <p>{request?.problem}</p>
            {offer.status === "Reserved" ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (Date.now() >= offer.deadline) {
                    dispatch({ type: "tick", now: Date.now() });
                    setError("Your reservation expired. Please select a worker again.");
                    return;
                  }
                  dispatch({
                    type: "send",
                    offerId: id,
                    notes,
                    price: price ?? offer.price,
                    now: Date.now(),
                  });
                }}
              >
                <div className="form-section">
                  <Field
                    label={
                      service?.pricing === "Fixed Price"
                        ? "Fixed service price (PKR)"
                        : "Estimated price (PKR)"
                    }
                  >
                    <input
                      type="number"
                      min="0"
                      required
                      readOnly={service?.pricing === "Fixed Price"}
                      value={
                        service?.pricing === "Fixed Price" ? service.price : (price ?? offer.price)
                      }
                      onChange={(e) => setPrice(Number(e.target.value))}
                    />
                  </Field>
                  <div style={{ marginTop: 16 }}>
                    <Field label="Additional offer notes">
                      <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Share any helpful details with the customer..."
                      />
                    </Field>
                  </div>
                </div>
                {service?.pricing === "Variable Price" && (
                  <div className="info-box">
                    <Info size={18} />
                    <p>
                      This is an estimate. The customer and worker agree the final price before work
                      starts.
                    </p>
                  </div>
                )}
                {error && (
                  <p className="error-text" role="alert">
                    {error}
                  </p>
                )}
                <div className="form-footer">
                  <button type="submit" className="btn btn-primary">
                    <Send size={15} />
                    Send Offer to Customer
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div
                  className="detail-section"
                  style={{ paddingLeft: 0, paddingRight: 0, marginTop: 20 }}
                >
                  <h3>Offer notes</h3>
                  <p>{offer.notes || "No additional notes."}</p>
                  <small>
                    Submitted:{" "}
                    {offer.sentAt
                      ? new Date(offer.sentAt).toLocaleString("en-PK")
                      : "Not submitted"}
                  </small>
                </div>
                {service?.pricing === "Variable Price" && (
                  <div className="info-box">
                    <Info size={18} />
                    <p>Final pricing is agreed by the customer and worker before work starts.</p>
                  </div>
                )}
              </>
            )}
          </div>
        </Panel>
        <div>
          <Panel title="Assignment timeline">
            <div className="panel-body">
              <OfferTimeline offer={offer} />
            </div>
          </Panel>
          {offer.status === "Pending" && (
            <div className="demo-simulation">
              <h3>Customer response simulator</h3>
              <p>
                Demonstration only: act as the customer to explore either outcome. No real message
                is sent.
              </p>
              <div className="actions">
                <button
                  className="btn btn-success"
                  onClick={() =>
                    dispatch({ type: "respond", offerId: id, outcome: "Accepted", now: Date.now() })
                  }
                >
                  <Check size={15} />
                  Simulate Customer Accepts
                </button>
                <button
                  className="btn btn-danger"
                  onClick={() =>
                    dispatch({ type: "respond", offerId: id, outcome: "Rejected", now: Date.now() })
                  }
                >
                  Simulate Customer Rejects
                </button>
              </div>
            </div>
          )}
          {offer.status === "Accepted" && (
            <div className="info-box success">
              <CheckCircle2 size={22} />
              <div>
                <h3>Worker assignment finalized</h3>
                <p>
                  {worker?.name} is now Assigned. The customer confirmed this offer and the worker
                  notification was simulated.
                </p>
              </div>
            </div>
          )}
          {(offer.status === "Rejected" || offer.status === "Expired") && (
            <>
              <div className="info-box warning">
                <AlertTriangle size={21} />
                <p>
                  {offer.status === "Rejected"
                    ? "The customer rejected this offer."
                    : "The response or submission window expired."}{" "}
                  The worker reservation has been released.
                </p>
              </div>
              <Link
                className="btn btn-primary"
                to="/requests/$requestId"
                params={{ requestId: offer.requestId }}
              >
                Select Another Worker
                <ArrowRight size={15} />
              </Link>
            </>
          )}
        </div>
      </div>
    </>
  );
}
