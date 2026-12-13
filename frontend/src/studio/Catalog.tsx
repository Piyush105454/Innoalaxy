import { platforms } from "./platforms";
import { useEffect, useState } from "react";
import { ArrowUpRight, ChevronRight, RefreshCw, Blocks } from "lucide-react";
import { Link } from "react-router-dom";
import { request } from "../lib/api";
import { recipes, apps, type AppName } from "./recipes";
import { NumberField, SearchBox, valid } from "./shared";
import models from "./models.json";
import nodes from "./nodes.json";

type Feed<T> = { checked: string; items: T[]; stale?: boolean };
const sources = {
  nodes:
    "https://github.com/n8n-io/n8n/blob/master/packages/nodes-base/package.json",
  models:
    "https://github.com/BerriAI/litellm/blob/main/model_prices_and_context_window.json",
};
function useFeed<T>(source: keyof typeof sources, seed: Feed<T>) {
  const [data, setData] = useState(seed);
  const [state, setState] = useState("Checking for updates");
  const [counter, refresh] = useState(0);
  useEffect(() => {
    let current = true;
    const sync = async () => {
      setState("Checking for updates");
      try {
        const feed = await request<Feed<T>>("/catalog/" + source);
        if (!Array.isArray(feed.items) || !feed.items.length || !feed.checked)
          throw new Error();
        if (current) {
          setData(feed);
          setState(feed.stale ? "Last successful refresh" : "Daily feed");
        }
      } catch {
        if (current)
          setState(data === seed ? "Offline selection" : "Cached results");
      }
    };
    sync();
    const id = window.setInterval(() => refresh((n) => n + 1), 60 * 60 * 1000);
    return () => {
      current = false;
      window.clearInterval(id);
    };
  }, [source, counter]);
  return {
    items: data.items,
    info: (
      <div className="st-feed">
        <a href={sources[source]} target="_blank" rel="noreferrer">
          {source === "nodes" ? "n8n" : "LiteLLM"} <ArrowUpRight size={13} />
        </a>{" "}
        · {state} · {data.checked} UTC
        <button
          title="Check for updates"
          aria-label="Check for updates"
          disabled={state.startsWith("Checking")}
          onClick={() => refresh((n) => n + 1)}
        >
          <RefreshCw size={14} />
        </button>
      </div>
    ),
  };
}

const normal = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
function appMatch(id: string) {
  return (Object.keys(apps) as AppName[]).find(
    (name) => normal(name) === normal(id.replace(/Trigger$/, "")),
  );
}
function nodeName(s: string) {
  return s
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/ Crm\b/g, " CRM")
    .replace("Whats App", "WhatsApp");
}
export function Connections() {
  const { items, info } = useFeed("nodes", nodes);
  const [query, setQuery] = useState("");
  const [source, setSource] = useState("All");
  const [limit, setLimit] = useState(24);
  const list = items
    .filter(
      (item) =>
        normal(item.id).includes(normal(query)) &&
        (source === "All" ||
          (source === "Triggers" && item.trigger) ||
          (source === "In library" && appMatch(item.id))),
    )
    .sort((a, b) => Number(!!appMatch(b.id)) - Number(!!appMatch(a.id)));
  return (
    <>
      <h1>Connections</h1>
      <p className="st-lede">
        Choose where to build. Open a platform’s directory to check credentials,
        costs and app support. Accounts are connected in the platform you
        choose.
      </p>
      <div className="platforms">
        {platforms.map(([name, desc, url, img]) => (
          <a key={name} href={url} target="_blank" rel="noreferrer">
            {img ? <img src={"/studio/" + img + ".svg"} alt="" /> : <Blocks />}
            <div>
              <strong>{name}</strong>
              <p>{desc}</p>
            </div>
            <ArrowUpRight size={16} />
          </a>
        ))}
      </div>
      <div className="st-between">
        <h2>n8n node directory</h2>
        {info}
      </div>
      <p className="st-note">
        Built-in nodes from the n8n repository, including triggers and
        utilities. Your installed version may differ.{" "}
        <a className="st-text" href="/#tools">
          Browse free tools
        </a>
      </p>
      <div className="st-between">
        <div className="st-chips">
          {["All", "Triggers", "In library"].map((v) => (
            <button
              key={v}
              aria-pressed={v === source}
              onClick={() => {
                setSource(v);
                setLimit(24);
              }}
            >
              {v}
            </button>
          ))}
        </div>
        <SearchBox
          query={query}
          change={(v) => {
            setQuery(v);
            setLimit(24);
          }}
          hint="Search nodes"
        />
      </div>
      <p className="st-note" role="status">
        {list.length} matching nodes
      </p>
      <div className="node-grid">
        {list.slice(0, limit).map((item) => {
          const app = appMatch(item.id);
          const matches = recipes.filter(
            (r) =>
              app &&
              (r.sources.includes(app) ||
                (!item.trigger && r.destinations.includes(app))),
          );
          return (
            <details key={item.path}>
              <summary>
                {app ? (
                  <img width="19" alt="" src={apps[app]} />
                ) : (
                  <Blocks size={17} />
                )}
                <span>{nodeName(item.id)}</span>
                <ChevronRight size={15} />
              </summary>
              <p>
                {item.trigger ? "Trigger" : "Built-in node"} ·{" "}
                <a
                  href={
                    "https://github.com/n8n-io/n8n/blob/master/packages/nodes-base/" +
                    item.path
                  }
                  className="st-text"
                  target="_blank"
                  rel="noreferrer"
                >
                  View source <ArrowUpRight size={13} />
                </a>
              </p>
              {matches.map((r) => (
                <Link
                  className="st-text"
                  key={r.id}
                  to={"/studio/agent/" + r.id}
                  state={{ app, trigger: item.trigger }}
                >
                  {r.name} →
                </Link>
              ))}
            </details>
          );
        })}
      </div>
      {list.length > limit && (
        <button onClick={() => setLimit(limit + 24)} className="st-btn">
          Show more nodes
        </button>
      )}
    </>
  );
}

const marks: Record<string, string> = {
  Google: "google-gemini-icon",
  Anthropic: "claude-icon",
  OpenAI: "openai-icon",
};
const known = (m: (typeof models.items)[number]) => m.input > 0 && m.output > 0;
const price = (n: number) =>
  "$" + n.toLocaleString("en-US", { maximumFractionDigits: 6 });
export function Models() {
  const { items, info } = useFeed("models", models);
  const [query, setQuery] = useState("");
  const [provider, setProvider] = useState("");
  const [capability, setCapability] = useState("Any");
  const [runs, setRuns] = useState(1000);
  const [input, setInput] = useState(1500);
  const [output, setOutput] = useState(300);
  const [limit, setLimit] = useState(30);
  const [compare, setCompare] = useState<string[]>([]);
  const [only, setOnly] = useState(false);
  const ready = valid(input, output, runs);
  const cost = (m: (typeof items)[number]) =>
    ((m.input * input + m.output * output) * runs) / 1e6;
  const list = items
    .filter((m) =>
      only
        ? compare.includes(m.id)
        : (!provider || provider === m.provider) &&
          (capability === "Any" ||
            (capability === "Vision" ? m.vision : m.tools)) &&
          (m.id + " " + m.provider)
            .toLowerCase()
            .includes(query.trim().toLowerCase()),
    )
    .sort(
      (a, b) =>
        Number(known(b)) - Number(known(a)) ||
        cost(a) - cost(b) ||
        a.id.localeCompare(b.id),
    );
  return (
    <>
      <div className="st-between">
        <h1>AI models</h1>
        {info}
      </div>
      <p className="st-lede">
        Compare chat models against the same workload. A run is one model call.
        Check pricing and availability with the provider before buying.
      </p>
      <div className="st-panel st-cost">
        <NumberField title="Runs per month" value={runs} change={setRuns} />
        <NumberField
          title="Input tokens per run"
          value={input}
          change={setInput}
        />
        <NumberField
          title="Output tokens per run"
          value={output}
          change={setOutput}
        />
      </div>
      {!ready && <p role="alert">Use values between 0 and 1 billion.</p>}
      <p className="st-note">
        Base rates in USD per million tokens. Excludes long-context tiers,
        hosting, taxes, tools and cache discounts. Catalog entries may include
        aliases and previews. Zero rates are shown as unverified.
      </p>
      <div className="st-line">
        {!only && (
          <>
            <SearchBox query={query} change={setQuery} hint="Find a model" />
            <select
              aria-label="Provider"
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
            >
              <option value="">All providers</option>
              {[...new Set(items.map((m) => m.provider))].sort().map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
            <select
              aria-label="Capability"
              value={capability}
              onChange={(e) => setCapability(e.target.value)}
            >
              <option value="Any">Any capability</option>
              <option>Vision</option>
              <option>Tool calling</option>
            </select>
          </>
        )}
        <button
          className="st-btn dark"
          disabled={!only && !compare.length}
          onClick={() => setOnly(!only)}
        >
          {only ? "Show all models" : "Compare (" + compare.length + ")"}
        </button>
      </div>
      <p className="st-note" aria-live="polite">
        {list.length} models · Select up to four to compare.
      </p>
      <div className="st-table">
        <table>
          <thead>
            <tr>
              <th>Model</th>
              <th>Input</th>
              <th>Output</th>
              <th>Capabilities</th>
              <th>Est. / month</th>
            </tr>
          </thead>
          <tbody>
            {list.slice(0, limit).map((m) => (
              <tr key={m.id}>
                <td>
                  <label>
                    <input
                      type="checkbox"
                      checked={compare.includes(m.id)}
                      disabled={!compare.includes(m.id) && compare.length >= 4}
                      onChange={(e) => {
                        const next = e.target.checked
                          ? [...compare, m.id]
                          : compare.filter((id) => id !== m.id);
                        setCompare(next);
                        if (!next.length) setOnly(false);
                      }}
                    />
                    {marks[m.provider] ? (
                      <img
                        width="19"
                        alt=""
                        src={"/studio/" + marks[m.provider] + ".svg"}
                      />
                    ) : (
                      <span className="st-initial">{m.provider[0]}</span>
                    )}
                    <span>
                      {m.id}
                      <small>{m.provider}</small>
                    </span>
                  </label>
                </td>
                <td>{m.input ? price(m.input) : "—"}</td>
                <td>{m.output ? price(m.output) : "—"}</td>
                <td>
                  {[m.vision ? "Vision" : "", m.tools ? "Tools" : ""]
                    .filter(Boolean)
                    .join(" · ") || "—"}
                </td>
                <td>
                  <strong>
                    {!known(m) ? "Unverified" : ready ? price(cost(m)) : "—"}
                  </strong>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {list.length > limit && (
        <button onClick={() => setLimit(limit + 30)} className="st-btn">
          Show more models
        </button>
      )}
    </>
  );
}
