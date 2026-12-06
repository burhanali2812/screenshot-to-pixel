import { useState } from "react";
import { Plus, Pencil, TrendingUp, Info, ImagePlus, AlertTriangle, BarChart3 } from "lucide-react";
import { useProvider } from "./store";
import { useFilters } from "./shell";
import {
  Panel,
  PageHeading,
  FilterBar,
  Badge,
  ServiceIcon,
  Modal,
  Field,
  Toggle,
  Empty,
} from "./ui";
import { categories, money, type Service } from "@/lib/provider-state";
const blankService = (): Service => ({
  id: "",
  name: "",
  category: "Plumbing",
  subcategory: "",
  description: "",
  included: "",
  excluded: "",
  requirements: "",
  price: 0,
  pricing: "Fixed Price",
  active: true,
  days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  hours: "09:00 – 18:00",
  demand: 0,
  image: "",
});
export function ServicesPage() {
  const { state, dispatch } = useProvider();
  const filters = useFilters();
  const [editing, setEditing] = useState<Service | null>(null);
  const [detail, setDetail] = useState<Service | null>(null);
  const [deactivate, setDeactivate] = useState<Service | null>(null);
  const [saved, setSaved] = useState("");
  const rows = state.services
    .filter(
      (s) =>
        `${s.name} ${s.description}`.toLowerCase().includes((filters.q ?? "").toLowerCase()) &&
        (!filters.category || s.category === filters.category) &&
        (!filters.status ||
          filters.status === "add" ||
          (filters.status === "Active" ? s.active : !s.active)) &&
        (!filters.pricing || s.pricing === filters.pricing),
    )
    .sort((a, b) =>
      filters.sort === "demand" ? b.demand - a.demand : a.name.localeCompare(b.name),
    );
  const closeEdit = () => {
    setEditing(null);
    if (filters.status === "add") filters.setFilter("status", "");
  };
  return (
    <>
      <PageHeading
        title="Service Catalog"
        subtitle="Your expertise, organized. Manage what you offer and when you offer it."
      >
        <button className="btn btn-primary" onClick={() => setEditing(blankService())}>
          <Plus size={16} />
          Add New Service
        </button>
      </PageHeading>
      <div className="info-box">
        <Info size={18} />
        <p>
          Keep your services and availability up to date to receive the right customer requests. All
          listings below are demonstration data.
        </p>
      </div>
      <FilterBar
        query={filters.q ?? ""}
        onQuery={(v) => filters.setFilter("q", v)}
        placeholder="Search services..."
      >
        <select
          aria-label="Filter services by category"
          value={filters.category ?? ""}
          onChange={(e) => filters.setFilter("category", e.target.value)}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select
          aria-label="Service availability"
          value={filters.status === "add" ? "" : (filters.status ?? "")}
          onChange={(e) => filters.setFilter("status", e.target.value)}
        >
          <option value="">All availability</option>
          <option>Active</option>
          <option>Inactive</option>
        </select>
        <select
          aria-label="Pricing type"
          value={filters.pricing ?? ""}
          onChange={(e) => filters.setFilter("pricing", e.target.value)}
        >
          <option value="">All pricing</option>
          <option>Fixed Price</option>
          <option>Variable Price</option>
        </select>
        <select
          aria-label="Sort services"
          value={filters.sort ?? "name"}
          onChange={(e) => filters.setFilter("sort", e.target.value)}
        >
          <option value="name">Name A–Z</option>
          <option value="demand">Most requested</option>
        </select>
      </FilterBar>
      {saved && (
        <p className="success-text" role="status">
          {saved}
        </p>
      )}
      <div className="cards-grid">
        {rows.map((s) => (
          <Panel key={s.id} className="service-card">
            <div className="service-card-top">
              {s.image ? (
                <img className="service-icon large" src={s.image} alt={s.name} />
              ) : (
                <ServiceIcon category={s.category} large />
              )}
              <div className="actions">
                <Badge>{s.active ? "Active" : "Inactive"}</Badge>
                <Toggle
                  label={`Availability of ${s.name}`}
                  checked={s.active}
                  onChange={() =>
                    s.active
                      ? setDeactivate(s)
                      : dispatch({ type: "service", service: { ...s, active: true } })
                  }
                />
              </div>
            </div>
            <h3>{s.name}</h3>
            <span className="service-category">
              {s.category} <span> / </span> {s.subcategory}
            </span>
            <p>{s.description}</p>
            <div className="service-price">
              <div>
                <strong>{money(s.price)}</strong>
                <small>
                  {s.pricing === "Variable Price"
                    ? "Starting / estimated price"
                    : "Fixed service price"}
                </small>
              </div>
              <Badge>{s.pricing}</Badge>
            </div>
            <div className="service-demand">
              <TrendingUp size={13} />
              {s.demand} requests this month
            </div>
            <div className="card-actions">
              <button className="btn btn-outline" onClick={() => setEditing({ ...s })}>
                <Pencil size={13} />
                Edit Service
              </button>
              <button className="btn btn-outline" onClick={() => setDetail(s)}>
                View Details
              </button>
            </div>
          </Panel>
        ))}
        {rows.length === 0 && (
          <Empty title="No services found" text="Adjust your filters or add your first service." />
        )}
      </div>
      <Panel
        title="Pricing consistency"
        subtitle="Compare your listings. Pricing decisions are always yours."
      >
        <div className="panel-body">
          <p style={{ fontSize: 11 }}>
            Review related services and keep scope and pricing clear. ProntoGo never changes your
            prices automatically.
          </p>
        </div>
        {state.services.map((s) => (
          <div className="comparison-row" key={s.id}>
            <div>
              <strong>{s.name}</strong>
              <p>
                {s.category} · {s.pricing}
              </p>
            </div>
            <span>{money(s.price)}</span>
            <button className="btn btn-outline btn-small" onClick={() => setEditing(s)}>
              Review price
            </button>
          </div>
        ))}
      </Panel>
      {(editing || filters.status === "add") && (
        <ServiceForm
          service={editing ?? blankService()}
          close={closeEdit}
          save={(s) => {
            const service = {
              ...s,
              id: s.id || `S-${String(state.services.length + 1).padStart(3, "0")}`,
            };
            dispatch({ type: "service", service });
            setSaved(`${s.name} saved successfully.`);
            closeEdit();
          }}
        />
      )}
      <Modal title="Deactivate this service?" open={!!deactivate} close={() => setDeactivate(null)}>
        <div className="info-box warning">
          <AlertTriangle size={20} />
          <p>
            Deactivating {deactivate?.name} stops new matching requests for this listing. Existing
            offers and assignments remain unchanged.
          </p>
        </div>
        <div className="form-footer">
          <button className="btn btn-outline" onClick={() => setDeactivate(null)}>
            Cancel
          </button>
          <button
            className="btn btn-danger"
            onClick={() => {
              if (deactivate)
                dispatch({ type: "service", service: { ...deactivate, active: false } });
              setDeactivate(null);
            }}
          >
            Deactivate Service
          </button>
        </div>
      </Modal>
      <Modal
        title={detail?.name ?? "Service details"}
        open={!!detail}
        close={() => setDetail(null)}
      >
        {detail && (
          <>
            <Badge>{detail.active ? "Active" : "Inactive"}</Badge>
            <p>{detail.description}</p>
            <dl className="detail-list">
              <div>
                <dt>Category / subcategory</dt>
                <dd>
                  {detail.category} / {detail.subcategory}
                </dd>
              </div>
              <div>
                <dt>Pricing</dt>
                <dd>
                  {money(detail.price)} · {detail.pricing}
                </dd>
              </div>
              <div>
                <dt>Included work</dt>
                <dd>{detail.included}</dd>
              </div>
              <div>
                <dt>Excluded work</dt>
                <dd>{detail.excluded}</dd>
              </div>
              <div>
                <dt>Requirements</dt>
                <dd>{detail.requirements}</dd>
              </div>
              <div>
                <dt>Availability</dt>
                <dd>
                  {detail.days.join(", ")}
                  <br />
                  {detail.hours}
                </dd>
              </div>
            </dl>
            {detail.pricing === "Variable Price" && (
              <div className="info-box">
                <Info size={18} />
                <p>The customer and worker agree the final price before work begins.</p>
              </div>
            )}
            <div className="info-box">
              <BarChart3 size={20} />
              <p>
                Sample demand insights: {detail.demand} requests, {Math.round(detail.demand * 0.8)}{" "}
                accepted, and {Math.round(detail.demand * 0.7)} completed this month.
              </p>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
function ServiceForm({
  service,
  close,
  save,
}: {
  service: Service;
  close: () => void;
  save: (s: Service) => void;
}) {
  const [draft, setDraft] = useState(service);
  const [error, setError] = useState("");
  const update = <K extends keyof Service>(key: K, value: Service[K]) =>
    setDraft((s) => ({ ...s, [key]: value }));
  return (
    <Modal
      title={service.id ? "Edit Service" : "Add New Service"}
      description="Define your service, scope, pricing, and availability."
      open
      close={close}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!draft.days.length) {
            setError("Select at least one available day.");
            return;
          }
          save(draft);
        }}
      >
        <div className="form-grid">
          <Field label="Service name">
            <input
              required
              value={draft.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="e.g. Kitchen Pipe Repair"
            />
          </Field>
          <Field label="Category">
            <select value={draft.category} onChange={(e) => update("category", e.target.value)}>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Subcategory">
            <input
              required
              value={draft.subcategory}
              onChange={(e) => update("subcategory", e.target.value)}
              placeholder="e.g. Pipe Repair"
            />
          </Field>
          <Field label="Service image (optional)">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                if (file.size > 5 * 1024 * 1024) {
                  setError("Use an image smaller than 5 MB.");
                  return;
                }
                const reader = new FileReader();
                reader.onload = () => {
                  if (typeof reader.result === "string") update("image", reader.result);
                };
                reader.readAsDataURL(file);
              }}
            />
          </Field>
          <div className="span-two">
            <Field label="Service description">
              <textarea
                required
                value={draft.description}
                onChange={(e) => update("description", e.target.value)}
              />
            </Field>
          </div>
          <Field label="Work included">
            <textarea
              required
              value={draft.included}
              onChange={(e) => update("included", e.target.value)}
            />
          </Field>
          <Field label="Work excluded">
            <textarea value={draft.excluded} onChange={(e) => update("excluded", e.target.value)} />
          </Field>
          <div className="span-two">
            <Field label="Service requirements">
              <input
                value={draft.requirements}
                onChange={(e) => update("requirements", e.target.value)}
              />
            </Field>
          </div>
          <Field label="Pricing model">
            <select
              value={draft.pricing}
              onChange={(e) => update("pricing", e.target.value as Service["pricing"])}
            >
              <option>Fixed Price</option>
              <option>Variable Price</option>
            </select>
          </Field>
          <Field
            label={
              draft.pricing === "Fixed Price"
                ? "Fixed price (PKR)"
                : "Starting / estimated price (PKR)"
            }
          >
            <input
              type="number"
              min="0"
              required
              value={draft.price}
              onChange={(e) => update("price", Number(e.target.value))}
            />
          </Field>
          {draft.pricing === "Variable Price" && (
            <div className="span-two info-box">
              <Info size={18} />
              <p>
                The final service price will be agreed between the customer and worker before work
                starts.
              </p>
            </div>
          )}
          <div className="span-two form-section">
            <h3>Availability</h3>
            <div className="switch-row">
              <span>Available for requests</span>
              <Toggle
                label="Service available"
                checked={draft.active}
                onChange={() => update("active", !draft.active)}
              />
            </div>
            <div className="day-picker">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                <button
                  type="button"
                  key={day}
                  aria-pressed={draft.days.includes(day)}
                  className={draft.days.includes(day) ? "selected" : ""}
                  onClick={() =>
                    update(
                      "days",
                      draft.days.includes(day)
                        ? draft.days.filter((d) => d !== day)
                        : [...draft.days, day],
                    )
                  }
                >
                  {day}
                </button>
              ))}
            </div>
          </div>
          <div className="span-two">
            <Field label="Available time slots">
              <input
                required
                value={draft.hours}
                onChange={(e) => update("hours", e.target.value)}
              />
            </Field>
          </div>
        </div>
        {error && (
          <p role="alert" className="error-text">
            {error}
          </p>
        )}
        <div className="form-footer">
          <button type="button" className="btn btn-outline" onClick={close}>
            Cancel
          </button>
          <button className="btn btn-primary" type="submit">
            Save Service
          </button>
        </div>
      </form>
    </Modal>
  );
}
