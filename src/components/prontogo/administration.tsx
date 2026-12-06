import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ShieldCheck,
  FileText,
  UploadCloud,
  Check,
  AlertTriangle,
  Clock3,
  X,
  Loader2,
  ScanText,
  Send,
  Bell,
  Inbox,
  Eye,
  ArrowUpRight,
  Pencil,
  Save,
  LogOut,
  Info,
  LockKeyhole,
  MapPin,
  Mail,
  Phone,
} from "lucide-react";
import { useProvider } from "./store";
import { useFilters } from "./shell";
import {
  PageHeading,
  Panel,
  Stat,
  Badge,
  Modal,
  Field,
  Avatar,
  Toggle,
  Empty,
  FilterBar,
} from "./ui";
import {
  money,
  categories,
  type DocumentRecord,
  type Profile,
  type Penalty,
  type Notice,
} from "@/lib/provider-state";
export function VerificationPage() {
  const { state, dispatch } = useProvider();
  const [document, setDocument] = useState<DocumentRecord | null>(null);
  const [detail, setDetail] = useState<DocumentRecord | null>(null);
  return (
    <>
      <PageHeading
        title="Verification & Documents"
        subtitle="Build trust with a verified provider profile."
      >
        <Badge>Manual Review Required</Badge>
      </PageHeading>
      <div className="info-box">
        <ScanText size={21} />
        <p>
          This is a frontend demonstration. OCR extraction and verification results are simulated;
          Google Cloud Vision is not connected. Unclear documents require administrator review.
        </p>
      </div>
      <div className="stats-grid">
        <Stat
          label="Submitted documents"
          value={state.documents.filter((d) => d.files.length).length}
          icon={FileText}
          detail="Your verification record"
        />
        <Stat
          label="Approved"
          value={state.documents.filter((d) => d.status === "Verified").length}
          icon={ShieldCheck}
          detail="Identity matched"
          tone="success"
        />
        <Stat
          label="Pending / review"
          value={
            state.documents.filter((d) => ["Pending", "Manual Review Required"].includes(d.status))
              .length
          }
          icon={Clock3}
          detail="Awaiting a decision"
          tone="warning"
        />
        <Stat
          label="Not submitted"
          value={state.documents.filter((d) => d.status === "Not Submitted").length}
          icon={UploadCloud}
          detail="Complete your documents"
        />
      </div>
      <div className="cards-grid">
        {state.documents.map((d) => (
          <Panel className="doc-card" key={d.id}>
            <div className="doc-top">
              <span className="stat-icon">
                <FileText size={23} />
              </span>
              <Badge>{d.status}</Badge>
            </div>
            <h3>{d.name}</h3>
            <p>{d.reason || "Identity information matched in the sample verification record."}</p>
            <small>Last submission: {d.date}</small>
            <div className="card-actions">
              <button className="btn btn-outline" onClick={() => setDetail(d)}>
                <Eye size={14} />
                View Details
              </button>
              <button className="btn btn-primary" onClick={() => setDocument(d)}>
                <UploadCloud size={14} />
                {d.files.length ? "Resubmit" : "Upload"}
              </button>
            </div>
          </Panel>
        ))}
      </div>
      <Panel
        title="Verification history"
        subtitle="Keep track of your submissions and review outcomes."
      >
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>DOCUMENT</th>
                <th>UPLOAD DATE</th>
                <th>OCR RESULT</th>
                <th>VERIFICATION STATUS</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {state.documents.map((d) => (
                <tr key={d.id}>
                  <td>
                    <strong>{d.name}</strong>
                  </td>
                  <td>{d.date}</td>
                  <td>{d.ocr}</td>
                  <td>
                    <Badge>{d.status}</Badge>
                  </td>
                  <td>
                    <button className="btn btn-outline btn-small" onClick={() => setDetail(d)}>
                      Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      {document && (
        <DocumentUpload
          document={document}
          close={() => setDocument(null)}
          complete={(d) => {
            dispatch({ type: "document", document: d });
            setDocument(null);
            setDetail(d);
          }}
        />
      )}
      <Modal
        title={detail?.name ?? "Document details"}
        open={!!detail}
        close={() => setDetail(null)}
      >
        {detail && (
          <>
            <div className="actions">
              <Badge>{detail.status}</Badge>
              <Badge>{detail.ocr}</Badge>
            </div>
            <h3>Extracted information · simulated</h3>
            <dl className="detail-list">
              <div>
                <dt>Name</dt>
                <dd>{detail.extracted.name || "Not extracted"}</dd>
              </div>
              <div>
                <dt>CNIC number</dt>
                <dd>{detail.extracted.cnic || "Not extracted"}</dd>
              </div>
              <div>
                <dt>Address</dt>
                <dd>{detail.extracted.address || "Not extracted"}</dd>
              </div>
              <div>
                <dt>Document type</dt>
                <dd>{detail.type}</dd>
              </div>
            </dl>
            <h3>Submitted files</h3>
            {detail.files.length ? (
              detail.files.map((f) => (
                <p key={f} style={{ fontSize: 11 }}>
                  {f}
                </p>
              ))
            ) : (
              <p>No documents submitted.</p>
            )}
            {detail.reason && (
              <div className="info-box warning">
                <AlertTriangle size={20} />
                <p>{detail.reason}</p>
              </div>
            )}
            <div className="form-footer">
              <button
                className="btn btn-primary"
                onClick={() => {
                  setDocument(detail);
                  setDetail(null);
                }}
              >
                Upload / Resubmit
              </button>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
type Uploaded = { name: string; url: string; size: number; slot: string; image: boolean };
function DocumentUpload({
  document,
  close,
  complete,
}: {
  document: DocumentRecord;
  close: () => void;
  complete: (d: DocumentRecord) => void;
}) {
  const { state } = useProvider();
  const [files, setFiles] = useState<Uploaded[]>([]);
  const [cnic, setCnic] = useState("61101-1234567-1");
  const [address, setAddress] = useState(state.profile.address);
  const [result, setResult] = useState("Information Matched");
  const [processing, setProcessing] = useState(false);
  const [stage, setStage] = useState(0);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!processing) return;
    let step = 0;
    const id = setInterval(() => {
      step += 1;
      setStage(step);
      if (step >= 4) {
        clearInterval(id);
        const status =
          result === "Information Matched"
            ? "Verified"
            : result === "Missing Information"
              ? "Rejected"
              : "Manual Review Required";
        complete({
          ...document,
          status,
          ocr: result,
          date: "Dec 06, 2026",
          reason:
            status === "Verified"
              ? ""
              : status === "Rejected"
                ? "Required information is missing. Resubmit a complete document."
                : "The sample extraction needs administrator review. No automatic approval was applied.",
          extracted: {
            name: state.profile.owner,
            cnic: document.type === "CNIC" ? cnic : "Not applicable",
            address: result === "Low Image Quality" ? "Partial address — unclear" : address,
          },
          files: files.map((f) => f.name),
        });
      }
    }, 600);
    return () => clearInterval(id);
  }, [processing]);
  const addFile = (file: File | undefined, slot: string) => {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(file.type)) {
      setError("Use a JPG, PNG, WEBP, or PDF document.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Each document must be smaller than 10 MB.");
      return;
    }
    setError("");
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        const url = reader.result;
        setFiles((prev) => [
          ...prev.filter((f) => f.slot !== slot),
          { name: file.name, url, size: file.size, slot, image: file.type.startsWith("image/") },
        ]);
      }
    };
    reader.readAsDataURL(file);
  };
  const slots =
    document.type === "CNIC"
      ? ["CNIC Front", "CNIC Back"]
      : document.type === "Business Registration"
        ? ["Registration Document", "Supporting Document (optional)"]
        : ["Utility Bill"];
  return (
    <Modal
      title={`Submit ${document.name}`}
      description="Uploads stay in this demo session. No files are sent to an external service."
      open
      close={close}
    >
      {processing ? (
        <>
          <div className="ocr-stages">
            {[
              "Document Uploaded",
              "OCR Text Extraction",
              "Information Validation",
              "Verification Result",
            ].map((s, i) => (
              <div
                className={`ocr-stage ${i < stage ? "done" : i === stage ? "processing" : ""}`}
                key={s}
              >
                <span>
                  {i < stage ? (
                    <Check size={16} />
                  ) : i === stage ? (
                    <Loader2 className="spin" size={16} />
                  ) : (
                    i + 1
                  )}
                </span>
                {s}
              </div>
            ))}
          </div>
          <div className="info-box">
            <ScanText size={19} />
            <p>Processing a simulated OCR result. No real document analysis is taking place.</p>
          </div>
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const required = slots.filter((s) => !s.includes("optional"));
            if (required.some((s) => !files.some((f) => f.slot === s))) {
              setError(`Please upload ${required.join(" and ")}.`);
              return;
            }
            if (document.type === "CNIC" && !/^\d{5}-\d{7}-\d$/.test(cnic)) {
              setError("Enter a CNIC number in the format 61101-1234567-1.");
              return;
            }
            setProcessing(true);
          }}
        >
          <div className="upload-slots">
            {slots.map((slot) => (
              <div key={slot}>
                <label
                  className="upload-zone"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    addFile(e.dataTransfer.files[0], slot);
                  }}
                >
                  <UploadCloud size={25} />
                  <strong>{slot}</strong>
                  <small>Drag a file here, or click to upload</small>
                  <small>JPG, PNG, WEBP or PDF · Up to 10 MB</small>
                  <input
                    className="sr-only"
                    type="file"
                    aria-label={`Upload ${slot}`}
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    onChange={(e) => addFile(e.target.files?.[0], slot)}
                  />
                </label>
                {files
                  .filter((f) => f.slot === slot)
                  .map((f) => (
                    <div className="upload-file-row" key={f.slot}>
                      {f.image ? (
                        <img src={f.url} alt={`${slot} preview`} />
                      ) : (
                        <FileText size={24} />
                      )}
                      <div>
                        <strong>{f.name}</strong>
                        <small>{Math.ceil(f.size / 1024)} KB</small>
                      </div>
                      <button
                        type="button"
                        className="icon-button"
                        aria-label={`Remove ${slot}`}
                        onClick={() => setFiles((prev) => prev.filter((x) => x.slot !== slot))}
                      >
                        <X size={15} />
                      </button>
                    </div>
                  ))}
              </div>
            ))}
          </div>
          <div className="form-grid section-gap">
            {document.type === "CNIC" && (
              <Field label="CNIC number">
                <input
                  required
                  value={cnic}
                  onChange={(e) => setCnic(e.target.value)}
                  placeholder="61101-1234567-1"
                />
              </Field>
            )}
            <Field label="Address details">
              <input required value={address} onChange={(e) => setAddress(e.target.value)} />
            </Field>
          </div>
          <div className="section-gap">
            <Field
              label="Simulated OCR outcome"
              hint="Choose an outcome to demonstrate the review workflow. This does not analyze the uploaded file."
            >
              <select value={result} onChange={(e) => setResult(e.target.value)}>
                {[
                  "Information Matched",
                  "Missing Information",
                  "Possible Mismatch",
                  "Low Image Quality",
                  "Manual Review Required",
                ].map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </Field>
          </div>
          {error && (
            <p className="error-text" role="alert">
              {error}
            </p>
          )}
          <div className="form-footer">
            <button type="button" className="btn btn-outline" onClick={close}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              <ScanText size={16} />
              Submit for Verification
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
export function PenaltiesPage() {
  const { state, dispatch } = useProvider();
  const [detail, setDetail] = useState<Penalty | null>(null);
  const [explanation, setExplanation] = useState("");
  const [saved, setSaved] = useState("");
  const [error, setError] = useState("");
  const current = state.penalties.find((p) => p.id === detail?.id);
  return (
    <>
      <PageHeading
        title="Penalties"
        subtitle="Review policy records, understand decisions, and submit an explanation."
      />
      <div className="stats-grid">
        <Stat
          label="Total penalties"
          value={state.penalties.length}
          icon={AlertTriangle}
          detail="Your policy history"
        />
        <Stat
          label="Active penalties"
          value={state.penalties.filter((p) => p.status === "Issued").length}
          icon={FileText}
          detail="Action required"
          tone="warning"
        />
        <Stat
          label="Resolved"
          value={state.penalties.filter((p) => p.status === "Resolved").length}
          icon={ShieldCheck}
          detail="Review completed"
          tone="success"
        />
        <Stat
          label="Pending reviews"
          value={
            state.penalties.filter((p) => ["Appealed", "Under Review"].includes(p.status)).length
          }
          icon={Clock3}
          detail="Awaiting administrator"
          tone="teal"
        />
      </div>
      <div className="info-box">
        <Info size={20} />
        <p>
          You can view records and submit explanations. Only administrators can modify or remove a
          penalty decision. These records are demonstration data.
        </p>
      </div>
      {saved && (
        <p className="success-text" role="status">
          {saved}
        </p>
      )}
      <Panel title="Penalty history">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>PENALTY / VIOLATION</th>
                <th>RELATED REQUEST</th>
                <th>DATE</th>
                <th>AMOUNT</th>
                <th>STATUS</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {state.penalties.map((p) => (
                <tr key={p.id}>
                  <td>
                    <strong>{p.type}</strong>
                    <small style={{ display: "block", marginTop: 5 }}>{p.id}</small>
                  </td>
                  <td>{p.requestId}</td>
                  <td>{p.date}</td>
                  <td>{p.amount ? money(p.amount) : "No charge"}</td>
                  <td>
                    <Badge>{p.status}</Badge>
                  </td>
                  <td>
                    <button
                      className="btn btn-outline btn-small"
                      onClick={() => {
                        setDetail(p);
                        setExplanation(p.explanation);
                        setError("");
                      }}
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <Modal title={`Penalty ${current?.id ?? ""}`} open={!!detail} close={() => setDetail(null)}>
        {current && (
          <>
            <Badge>{current.status}</Badge>
            <h3>{current.type}</h3>
            <p>{current.description}</p>
            <dl className="detail-list">
              <div>
                <dt>Related request</dt>
                <dd>{current.requestId}</dd>
              </div>
              <div>
                <dt>Penalty amount</dt>
                <dd>{current.amount ? money(current.amount) : "No charge"}</dd>
              </div>
              <div>
                <dt>Issued on</dt>
                <dd>{current.date}</dd>
              </div>
            </dl>
            {current.status === "Resolved" ? (
              <div className="info-box success">
                <ShieldCheck size={20} />
                <p>Resolved. {current.explanation}</p>
              </div>
            ) : current.status === "Appealed" ? (
              <div className="info-box">
                <Clock3 size={20} />
                <p>
                  Your explanation: {current.explanation}
                  <br />
                  Awaiting administrator review. No decision has been changed.
                </p>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (explanation.trim().length < 10) {
                    setError("Please provide an explanation of at least 10 characters.");
                    return;
                  }
                  dispatch({ type: "appeal", id: current.id, explanation });
                  setSaved("Your explanation was submitted for administrator review in this demo.");
                  setDetail(null);
                }}
              >
                <Field label="Your explanation or appeal">
                  <textarea
                    required
                    value={explanation}
                    onChange={(e) => setExplanation(e.target.value)}
                    placeholder="Explain the circumstances and include relevant information..."
                  />
                </Field>
                {error && (
                  <p className="error-text" role="alert">
                    {error}
                  </p>
                )}
                <div className="form-footer">
                  <button type="submit" className="btn btn-primary">
                    <Send size={15} />
                    Submit Explanation
                  </button>
                </div>
              </form>
            )}
          </>
        )}
      </Modal>
    </>
  );
}
export function NotificationsPage() {
  const { state, dispatch } = useProvider();
  const f = useFilters();
  const rows = state.notices.filter(
    (n) =>
      (f.status !== "Unread" || !n.read) &&
      `${n.text} ${n.detail}`.toLowerCase().includes((f.q ?? "").toLowerCase()),
  );
  return (
    <>
      <PageHeading
        title="Notifications"
        subtitle={`${state.notices.filter((n) => !n.read).length} unread updates from your workspace.`}
      >
        <button className="btn btn-outline" onClick={() => dispatch({ type: "readAll" })}>
          <Check size={16} />
          Mark All as Read
        </button>
      </PageHeading>
      <div className="tabs" role="tablist" aria-label="Notification status">
        {["All", "Unread"].map((s) => (
          <button
            role="tab"
            aria-selected={(f.status ?? "All") === s}
            key={s}
            className={(f.status ?? "All") === s ? "active" : ""}
            onClick={() => f.setFilter("status", s)}
          >
            {s}
          </button>
        ))}
      </div>
      <FilterBar
        query={f.q ?? ""}
        onQuery={(v) => f.setFilter("q", v)}
        placeholder="Search notifications..."
      />
      <Panel>
        <div className="notice-list">
          {rows.map((n) => (
            <div className={`notice-row ${n.read ? "" : "unread"}`} key={n.id}>
              <span className={`activity-icon ${n.type}`}>
                {n.type === "request" ? (
                  <Inbox size={18} />
                ) : n.type === "verification" ? (
                  <ShieldCheck size={18} />
                ) : n.type === "penalty" ? (
                  <AlertTriangle size={18} />
                ) : (
                  <Bell size={18} />
                )}
              </span>
              <div>
                <strong>{n.text}</strong>
                <p>{n.detail}</p>
                <small>{n.time}</small>
              </div>
              <div className="notice-actions">
                <NoticeLink notice={n} />
                {!n.read && (
                  <button
                    className="btn btn-outline btn-small"
                    onClick={() => dispatch({ type: "read", id: n.id })}
                  >
                    Mark as read
                  </button>
                )}
              </div>
            </div>
          ))}
          {!rows.length && (
            <Empty title="You’re all caught up" text="New workspace updates will appear here." />
          )}
        </div>
      </Panel>
    </>
  );
}
function NoticeLink({ notice: n }: { notice: Notice }) {
  const { dispatch } = useProvider();
  const props = {
    className: "btn btn-outline btn-small",
    onClick: () => dispatch({ type: "read", id: n.id }),
  };
  return n.type === "request" ? (
    <Link {...props} to="/requests/$requestId" params={{ requestId: n.related }}>
      Open
      <ArrowUpRight size={12} />
    </Link>
  ) : n.type === "offer" ? (
    <Link {...props} to="/offers/$offerId" params={{ offerId: n.related }}>
      Open
      <ArrowUpRight size={12} />
    </Link>
  ) : (
    <Link {...props} to={n.type === "verification" ? "/verification" : "/penalties"}>
      Open
      <ArrowUpRight size={12} />
    </Link>
  );
}
export function ProfilePage() {
  const { state } = useProvider();
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState("");
  const p = state.profile;
  return (
    <>
      <PageHeading
        title="Provider Profile"
        subtitle="Let customers know the business behind the great service."
      >
        <button className="btn btn-primary" onClick={() => setEditing(true)}>
          <Pencil size={15} />
          Edit Profile
        </button>
      </PageHeading>
      {saved && (
        <p className="success-text" role="status">
          {saved}
        </p>
      )}
      <div className="detail-grid">
        <Panel>
          <div className="profile-cover" />
          <div className="profile-summary">
            <Avatar name={p.owner} image={p.image} />
            <h2>{p.name}</h2>
            <p>{p.owner} · Service Provider</p>
            <Badge>Manual Review Required</Badge>
            <p style={{ marginTop: 20 }}>{p.description}</p>
          </div>
          <div className="detail-section">
            <h3>Contact information</h3>
            <div className="worker-card-info">
              <span>
                <Mail size={14} />
                {p.email}
              </span>
              <span>
                <Phone size={14} />
                {p.phone}
              </span>
              <span>
                <MapPin size={14} />
                {p.address}
              </span>
            </div>
          </div>
        </Panel>
        <div>
          <Panel title="Business details">
            <div className="panel-body">
              <h3>Service categories</h3>
              <div className="actions" style={{ margin: "15px 0 25px" }}>
                {categories.map((c) => (
                  <Badge key={c}>{c}</Badge>
                ))}
              </div>
              <h3>Operating hours</h3>
              <p style={{ fontSize: 12, marginTop: 10 }}>{p.hours}</p>
              <div className="info-box">
                <ShieldCheck size={19} />
                <p>Identity verified. Address and business registration still require review.</p>
              </div>
              <Link className="text-link" to="/verification">
                View verification documents
                <ArrowUpRight size={14} />
              </Link>
            </div>
          </Panel>
          <Panel title="Account controls" className="section-gap">
            <div className="panel-body">
              <p style={{ fontSize: 11, marginBottom: 16 }}>
                Manage your password, privacy, and notification preferences.
              </p>
              <Link to="/settings" className="btn btn-outline">
                Open Settings
                <ArrowUpRight size={14} />
              </Link>
            </div>
          </Panel>
        </div>
      </div>
      {editing && (
        <ProfileForm
          close={() => setEditing(false)}
          saved={() => {
            setEditing(false);
            setSaved("Your profile changes have been saved for this demo session.");
          }}
        />
      )}
    </>
  );
}
function ProfileForm({ close, saved }: { close: () => void; saved: () => void }) {
  const { state, dispatch } = useProvider();
  const [p, setP] = useState(state.profile);
  const update = <K extends keyof Profile>(key: K, value: Profile[K]) =>
    setP((prev) => ({ ...prev, [key]: value }));
  return (
    <Modal
      title="Edit provider profile"
      description="Changes apply to this demonstration session only."
      open
      close={close}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          dispatch({ type: "profile", profile: p });
          saved();
        }}
      >
        <div className="form-grid">
          <Field label="Business name">
            <input required value={p.name} onChange={(e) => update("name", e.target.value)} />
          </Field>
          <Field label="Owner name">
            <input required value={p.owner} onChange={(e) => update("owner", e.target.value)} />
          </Field>
          <Field label="Email address">
            <input
              required
              type="email"
              value={p.email}
              onChange={(e) => update("email", e.target.value)}
            />
          </Field>
          <Field label="Phone number">
            <input
              required
              type="tel"
              value={p.phone}
              onChange={(e) => update("phone", e.target.value)}
            />
          </Field>
          <div className="span-two">
            <Field label="Business address">
              <input
                required
                value={p.address}
                onChange={(e) => update("address", e.target.value)}
              />
            </Field>
          </div>
          <div className="span-two">
            <Field label="Business description">
              <textarea
                required
                value={p.description}
                onChange={(e) => update("description", e.target.value)}
              />
            </Field>
          </div>
          <div className="span-two">
            <Field label="Operating hours">
              <input required value={p.hours} onChange={(e) => update("hours", e.target.value)} />
            </Field>
          </div>
          <div className="span-two">
            <Field label="Profile image / business logo">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file && file.size < 5 * 1024 * 1024) {
                    const reader = new FileReader();
                    reader.onload = () => {
                      if (typeof reader.result === "string") update("image", reader.result);
                    };
                    reader.readAsDataURL(file);
                  }
                }}
              />
            </Field>
          </div>
        </div>
        <div className="form-footer">
          <button type="button" className="btn btn-outline" onClick={close}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            <Save size={15} />
            Save Profile
          </button>
        </div>
      </form>
    </Modal>
  );
}
export function SettingsPage() {
  const { state, dispatch } = useProvider();
  const [password, setPassword] = useState(false);
  const [logout, setLogout] = useState(false);
  const [profile, setProfile] = useState(false);
  const [saved, setSaved] = useState("");
  return (
    <>
      <PageHeading title="Settings" subtitle="Make your provider workspace work for you." />
      {saved && (
        <p className="success-text" role="status">
          {saved}
        </p>
      )}
      <div className="detail-grid">
        <div>
          <Panel title="Account & business" subtitle="Your information and sign-in preferences.">
            <div className="settings-body">
              <div className="switch-row">
                <div>
                  <strong>{state.profile.name}</strong>
                  <p>{state.profile.email}</p>
                </div>
                <button className="btn btn-outline btn-small" onClick={() => setProfile(true)}>
                  Edit business
                </button>
              </div>
              <div className="switch-row">
                <div>
                  <strong>Password management</strong>
                  <p>Demonstration only. No real password is stored.</p>
                </div>
                <button className="btn btn-outline btn-small" onClick={() => setPassword(true)}>
                  Change Password
                </button>
              </div>
              <div className="switch-row">
                <div>
                  <strong>Provider availability</strong>
                  <p>{state.online ? "You are currently online." : "You are currently offline."}</p>
                </div>
                <Toggle
                  label="Provider online"
                  checked={state.online}
                  onChange={() => dispatch({ type: "online" })}
                />
              </div>
            </div>
          </Panel>
          <Panel title="Privacy" className="section-gap">
            <div className="settings-body">
              <div className="switch-row">
                <div>
                  <strong>Share business phone on public profile</strong>
                  <p>Demo preference; customer contact remains restricted until confirmation.</p>
                </div>
                <Toggle
                  label="Share business phone"
                  checked={state.settings["phoneVisible"] ?? false}
                  onChange={() =>
                    dispatch({
                      type: "setting",
                      key: "phoneVisible",
                      value: !state.settings["phoneVisible"],
                    })
                  }
                />
              </div>
            </div>
          </Panel>
          <Panel title="Demo session" className="section-gap">
            <div className="settings-body">
              <div className="switch-row">
                <div>
                  <strong>Log out</strong>
                  <p>Return to the demo entry screen.</p>
                </div>
                <button className="btn btn-danger btn-small" onClick={() => setLogout(true)}>
                  <LogOut size={13} />
                  Log out
                </button>
              </div>
            </div>
          </Panel>
        </div>
        <Panel title="Notification preferences" subtitle="Choose the updates you want to receive.">
          <div className="settings-body">
            {[
              {
                key: "requests",
                title: "New customer requests",
                description: "New requests matched to your services.",
              },
              {
                key: "offers",
                title: "Offers & assignments",
                description: "Customer decisions and assignment confirmations.",
              },
              {
                key: "documents",
                title: "Verification updates",
                description: "Document results and administrator reviews.",
              },
              {
                key: "email",
                title: "Email summaries",
                description: "A daily overview of provider activity.",
              },
            ].map((n) => (
              <div className="switch-row" key={n.key}>
                <div>
                  <strong>{n.title}</strong>
                  <p>{n.description}</p>
                </div>
                <Toggle
                  label={n.title}
                  checked={state.settings[n.key] ?? false}
                  onChange={() =>
                    dispatch({ type: "setting", key: n.key, value: !state.settings[n.key] })
                  }
                />
              </div>
            ))}
            <div className="info-box">
              <Info size={18} />
              <p>Preferences are simulated. No emails, SMS, or push notifications are sent.</p>
            </div>
          </div>
        </Panel>
      </div>
      {profile && (
        <ProfileForm
          close={() => setProfile(false)}
          saved={() => {
            setProfile(false);
            setSaved("Business information saved in this demo.");
          }}
        />
      )}
      {password && (
        <PasswordDemo
          close={() => setPassword(false)}
          saved={() => {
            setPassword(false);
            setSaved("Password change simulation completed. No real account password was changed.");
          }}
        />
      )}
      <Modal title="Log out of this demo?" open={logout} close={() => setLogout(false)}>
        <p>You can re-enter the provider workspace at any time. This is a simulated session.</p>
        <div className="form-footer">
          <button className="btn btn-outline" onClick={() => setLogout(false)}>
            Cancel
          </button>
          <button
            className="btn btn-primary"
            onClick={() => dispatch({ type: "session", loggedIn: false })}
          >
            Confirm Log Out
          </button>
        </div>
      </Modal>
    </>
  );
}
function PasswordDemo({ close, saved }: { close: () => void; saved: () => void }) {
  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  return (
    <Modal
      title="Simulate password change"
      description="Use made-up values only. This is not a real account password change."
      open
      close={close}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (pw.length < 8) {
            setError("Use at least 8 characters for the demo password.");
            return;
          }
          if (pw !== confirm) {
            setError("The passwords do not match.");
            return;
          }
          setPw("");
          setConfirm("");
          saved();
        }}
      >
        <Field label="New demo password">
          <input
            type="password"
            autoComplete="off"
            required
            value={pw}
            onChange={(e) => setPw(e.target.value)}
          />
        </Field>
        <div className="section-gap">
          <Field label="Confirm demo password">
            <input
              type="password"
              autoComplete="off"
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </Field>
        </div>
        {error && (
          <p className="error-text" role="alert">
            {error}
          </p>
        )}
        <div className="form-footer">
          <button className="btn btn-primary" type="submit">
            Simulate Password Change
          </button>
        </div>
      </form>
    </Modal>
  );
}
