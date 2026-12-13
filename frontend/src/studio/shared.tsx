import { Search, Check, Copy } from "lucide-react";
import { useState } from "react";
import { apps, type AppName } from "./recipes";

export function AppIcon({ name }: { name: AppName }) {
  return (
    <img
      className="app-mark"
      width="23"
      height="23"
      alt={name}
      title={name}
      src={apps[name]}
    />
  );
}

export function SearchBox({
  query,
  change,
  hint,
}: {
  query: string;
  change: (v: string) => void;
  hint: string;
}) {
  return (
    <label className="st-search">
      <Search size={17} />
      <input
        type="search"
        aria-label={hint}
        value={query}
        onChange={(e) => change(e.target.value)}
        placeholder={hint}
      />
    </label>
  );
}

export function NumberField({
  title,
  value,
  change,
}: {
  title: string;
  value: number;
  change: (v: number) => void;
}) {
  return (
    <label className="st-field">
      {title}
      <input
        type="number"
        value={Number.isNaN(value) ? "" : value}
        min={0}
        max={1e9}
        required
        step="any"
        onChange={(e) => change(e.target.valueAsNumber)}
      />
    </label>
  );
}
export function valid(...values: number[]) {
  return values.every((v) => Number.isFinite(v) && v >= 0 && v <= 1e9);
}
export function CopyText({ text }: { text: string }) {
  const [msg, setMsg] = useState("");
  return (
    <button
      className="st-btn"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setMsg("Copied");
        } catch {
          setMsg("Select the text to copy");
        }
        window.setTimeout(() => setMsg(""), 2500);
      }}
    >
      {msg === "Copied" ? <Check size={16} /> : <Copy size={16} />}
      {msg || "Copy prompt"}
    </button>
  );
}
