import { type ReactNode } from "react";
import {
  ArrowUpRight,
  Search,
  Inbox,
  type LucideIcon,
  Wrench,
  Zap,
  Wind,
  Sparkles,
  Hammer,
  Refrigerator,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
export const serviceIcons: Record<string, LucideIcon> = {
  Plumbing: Wrench,
  Electrical: Zap,
  "AC Repair": Wind,
  Cleaning: Sparkles,
  Carpentry: Hammer,
  "Appliance Repair": Refrigerator,
};
export function ServiceIcon({ category, large = false }: { category: string; large?: boolean }) {
  const Icon = serviceIcons[category] ?? Wrench;
  return (
    <span
      className={`service-icon tone-${["Plumbing", "Electrical", "AC Repair", "Cleaning", "Carpentry", "Appliance Repair"].indexOf(category)} ${large ? "large" : ""}`}
    >
      <Icon size={large ? 26 : 19} strokeWidth={1.8} />
    </span>
  );
}
export function Badge({ children }: { children: ReactNode }) {
  const text = String(children);
  const tone = [
    "Available",
    "Verified",
    "Accepted",
    "Resolved",
    "Information Matched",
    "Active",
  ].includes(text)
    ? "success"
    : [
          "Reserved",
          "Pending",
          "Under Review",
          "Manual Review Required",
          "Appealed",
          "Variable Price",
          "Offer Sent",
        ].includes(text)
      ? "warning"
      : ["Rejected", "Issued", "Possible Mismatch", "Low Image Quality"].includes(text)
        ? "danger"
        : ["Assigned", "New Requests", "Fixed Price"].includes(text)
          ? "primary"
          : "neutral";
  return (
    <span className={`badge badge-${tone}`}>
      <span className="badge-dot" />
      {children}
    </span>
  );
}
export function Avatar({
  name,
  initials,
  image = "",
  small = false,
}: {
  name: string;
  initials?: string;
  image?: string;
  small?: boolean;
}) {
  return (
    <span className={`avatar ${small ? "avatar-small" : ""}`}>
      {image ? (
        <img src={image} alt={name} />
      ) : (
        (initials ??
        name
          .split(" ")
          .map((s) => s[0])
          .slice(0, 2)
          .join(""))
      )}
    </span>
  );
}
export function Panel({
  title,
  subtitle,
  action,
  children,
  className = "",
}: {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`panel ${className}`}>
      {title && (
        <div className="panel-heading">
          <div>
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
export function PageHeading({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      <div className="actions">{children}</div>
    </div>
  );
}
export function Stat({
  label,
  value,
  icon: Icon,
  detail,
  trend,
  tone = "primary",
}: {
  label: string;
  value: number | string;
  icon: LucideIcon;
  detail: string;
  trend?: string;
  tone?: string;
}) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span className={`stat-icon ${tone}`}>
          <Icon size={18} strokeWidth={1.8} />
        </span>
        {trend && (
          <span className="stat-trend">
            <ArrowUpRight size={12} />
            {trend}
          </span>
        )}
      </div>
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
      <span className="stat-detail">{detail}</span>
    </div>
  );
}
export function Modal({
  title,
  description = "",
  open,
  close,
  children,
}: {
  title: string;
  description?: string;
  open: boolean;
  close: () => void;
  children: ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && close()}>
      <DialogContent className="prototype-dialog">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {description || "ProntoGo provider workspace · demonstration data"}
          </DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}
export function Empty({
  title = "Nothing here yet",
  text = "Try a different filter or come back after your next activity.",
}: {
  title?: string;
  text?: string;
}) {
  return (
    <div className="empty">
      <Inbox size={32} />
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}
export function FilterBar({
  query,
  onQuery,
  children,
  placeholder = "Search…",
}: {
  query: string;
  onQuery: (value: string) => void;
  children?: ReactNode;
  placeholder?: string;
}) {
  return (
    <div className="filter-bar">
      <label className="search-field">
        <Search size={17} />
        <input
          aria-label={placeholder}
          placeholder={placeholder}
          value={query}
          onChange={(e) => onQuery(e.target.value)}
        />
      </label>
      {children}
    </div>
  );
}
export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <div className="field">
      <label className="field">
        <span>{label}</span>
        {children}
      </label>
      {hint && <small>{hint}</small>}
    </div>
  );
}
export function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={checked}
      className={`toggle ${checked ? "on" : ""}`}
      onClick={onChange}
    >
      <span />
    </button>
  );
}
