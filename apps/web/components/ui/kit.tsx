import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
export function Action({
  href,
  children,
  secondary = false,
}: {
  href: string;
  children: ReactNode;
  secondary?: boolean;
}) {
  return (
    <Link className={"action " + (secondary ? "secondary" : "")} href={href}>
      {children}
      <ArrowRight aria-hidden size={18} />
    </Link>
  );
}
export function Badge({ children }: { children: ReactNode }) {
  return <span className="badge">{children}</span>;
}
export function Alert({ children }: { children: ReactNode }) {
  return (
    <p className="alert" role="note">
      {children}
    </p>
  );
}
export function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="card text-center" role="status">
      {children}
    </div>
  );
}
export function Accordion({ items }: { items: string[][] }) {
  return (
    <div className="accordion">
      {items.map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}
export function Select({
  label,
  values,
  value,
  update,
  placeholder = "Choose an option",
  required = false,
}: {
  label: string;
  values: string[];
  value: string;
  update: (v: string) => void;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <label>
      {label}
      <select
        required={required}
        value={value}
        onChange={(e) => update(e.target.value)}
      >
        <option value="">{placeholder}</option>
        {values.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    </label>
  );
}
