import { platforms, setupSteps, type Platform } from "./platforms";
import { useState, type ReactNode } from "react";
import { useAuth } from "@clerk/clerk-react";
import { Link, Route, Routes, useParams, useLocation } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  ChevronLeft,
  Download,
  GitFork,
  Play,
  ScanSearch,
  Workflow,
  Check,
  ClipboardCheck,
} from "lucide-react";
import { DashboardLayout } from "../components/layout/DashboardLayout";
import { useAuditStore } from "../store/auditStore";
import {
  agentPrompt,
  defaultPlan,
  download,
  n8nFile,
  processBrief,
  testPlan,
  type Plan,
} from "./engine";
import { recipes, type Recipe, type AppName } from "./recipes";
import { AppIcon, NumberField, SearchBox, CopyText, valid } from "./shared";
import { Research } from "./Research";
import { Toolbox } from "./Toolbox";
import { Pilot } from "./Pilot";
import { Connections, Models } from "./Catalog";
import "./studio.css";

type Saved = Partial<Record<string, Plan>>;
type LibraryProps = { saved: Saved; save: (r: Recipe, plan?: Plan) => void };
function readSaved(key: string): Saved {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "{}");
    const saved: Saved = {};
    for (const r of recipes) {
      const p = data?.[r.id];
      if (
        p &&
        r.sources.includes(p.source) &&
        r.destinations.includes(p.destination) &&
        valid(p.value, p.threshold)
      )
        saved[r.id] = {
          source: p.source,
          destination: p.destination,
          value: p.value,
          threshold: p.threshold,
          platform: platforms.some(([name]) => name === p.platform)
            ? p.platform
            : "n8n",
        };
    }
    return saved;
  } catch {
    return {};
  }
}

export default function Studio() {
  const { userId } = useAuth();
  const id = "studio-plans-v1:" + (userId || "guest");
  return (
    <DashboardLayout>
      <Workspace key={id} storageKey={id} />
    </DashboardLayout>
  );
}
function Workspace({ storageKey }: { storageKey: string }) {
  const [saved, setSaved] = useState(() => readSaved(storageKey));
  const [error, setError] = useState("");
  function save(r: Recipe, plan?: Plan) {
    const next = { ...saved, [r.id]: plan };
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setError("");
      setSaved(next);
    } catch {
      setError(
        "This browser blocked local storage. Download your plan instead.",
      );
    }
  }
  return (
    <div className="studio">
      {error && <p role="alert">{error}</p>}
      <Routes>
        <Route index element={<Library saved={saved} save={save} />} />
        <Route
          path="agent/:recipe"
          element={<Detail saved={saved} save={save} />}
        />
        <Route path="research" element={<Research />} />
        <Route path="connections" element={<Connections />} />
        <Route path="tools" element={<Toolbox />} />
        <Route path="models" element={<Models />} />
        <Route
          path="saved"
          element={<Library key="saved" saved={saved} save={save} savedOnly />}
        />
        <Route path="pilot" element={<Pilot />} />
        <Route
          path="*"
          element={<Link to="/studio">Return to agent library</Link>}
        />
      </Routes>
    </div>
  );
}
function Library({
  saved,
  save,
  savedOnly,
}: LibraryProps & { savedOnly?: boolean }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const filtered = recipes.filter(
    (r) =>
      (!savedOnly || saved[r.id]) &&
      (category === "All" || category === r.category) &&
      [r.name, r.description, ...r.terms, ...r.sources, ...r.destinations]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <>
      {!savedOnly && (
        <div className="st-feature">
          <div>
            <div className="st-kicker">
              <ScanSearch size={15} />
              Customer research
            </div>
            <h2>
              What should you <em>automate?</em>
            </h2>
            <p>
              Find patterns in customer feedback and turn them into a workflow
              you can test.
            </p>
            <Link className="st-btn dark" to="/studio/research">
              Analyse feedback <ArrowRight size={16} />
            </Link>
          </div>
          <div className="st-art" aria-hidden="true">
            <div className="orbit-ring" />
            <div className="orbit-ring small" />
            <div className="art-card top">
              <i />
              <span />
              <b />
            </div>
            <div className="art-card lower">
              <i />
              <span />
              <b />
            </div>
            <div className="art-glass">
              <span />
              <span />
              <span />
            </div>
            <div className="art-check">
              <Check size={20} strokeWidth={3} />
            </div>
          </div>
        </div>
      )}
      <div className="st-between st-library-title">
        <h1>
          {savedOnly ? "Saved plans" : "Agent library"}{" "}
          <sup>{filtered.length}</sup>
        </h1>
        <SearchBox
          query={query}
          change={setQuery}
          hint="Search agents or apps"
        />
      </div>
      {savedOnly && (
        <p className="st-note">
          Stored in this browser for the current account or guest session.
          Review saved settings before sharing this device.
        </p>
      )}
      <div className="st-chips">
        {["All", "Sales", "Finance", "Operations", "Support"].map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            aria-pressed={category === c}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="st-grid">
        {filtered.map((r) => {
          const Icon = r.icon;
          const plan = saved[r.id] || defaultPlan(r);
          const logo = platforms.find(([name]) => name === plan.platform)?.[3];
          return (
            <article className="recipe" key={r.id}>
              <div className="st-between">
                <span className={"recipe-icon " + r.color}>
                  <Icon size={24} />
                </span>
                <button
                  className="bookmark"
                  aria-pressed={!!saved[r.id]}
                  aria-label={(saved[r.id] ? "Remove " : "Save ") + r.name}
                  onClick={() => save(r, saved[r.id] ? undefined : plan)}
                >
                  <Bookmark
                    size={19}
                    fill={saved[r.id] ? "currentColor" : "none"}
                  />
                </button>
              </div>
              <h3>
                <Link to={"/studio/agent/" + r.id}>{r.name}</Link>
              </h3>
              <p>{r.description}</p>
              <div className="st-between recipe-foot">
                <div className="st-logos">
                  <AppIcon name={plan.source} />
                  <ArrowRight size={13} />
                  {logo ? (
                    <img
                      src={"/studio/" + logo + ".svg"}
                      width="22"
                      alt={plan.platform}
                    />
                  ) : (
                    <span className="text-xs">{plan.platform}</span>
                  )}
                  <ArrowRight size={13} />
                  <AppIcon name={plan.destination} />
                </div>
                <ArrowUpRight size={18} />
              </div>
            </article>
          );
        })}
      </div>
      {!filtered.length && (
        <div className="st-panel">
          <h3>
            {query || category !== "All"
              ? "No matching plans"
              : "Save your first workflow"}
          </h3>
          {query || category !== "All" ? (
            <button
              className="st-text"
              onClick={() => {
                setQuery("");
                setCategory("All");
              }}
            >
              Clear filters
            </button>
          ) : (
            <Link className="st-text" to="/studio">
              Open the library <ArrowRight size={16} />
            </Link>
          )}
        </div>
      )}
    </>
  );
}

function Detail(props: LibraryProps) {
  const { recipe } = useParams();
  const r = recipes.find((r) => r.id === recipe);
  if (!r) return <Link to="/studio">Return to agent library</Link>;
  return <Builder key={r.id} r={r} {...props} />;
}
function Stage({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <span>{label}</span>
      {children}
    </div>
  );
}
function Builder({ r, saved, save }: LibraryProps & { r: Recipe }) {
  const { state } = useLocation();
  const [p, setPlan] = useState<Plan>(() => {
    const plan = saved[r.id] || defaultPlan(r);
    if (r.sources.includes(state?.app)) return { ...plan, source: state.app };
    if (r.destinations.includes(state?.app))
      return { ...plan, destination: state.app };
    return plan;
  });
  const { platform } = p;
  const instructions = setupSteps(platform, p.source, p.destination, r.measure);
  const [ran, setRan] = useState(false);
  const [batch, setBatch] = useState("");
  function update(diff: Partial<Plan>) {
    setPlan({ ...p, ...diff });
    setRan(false);
  }
  const nums = batch.trim()
    ? batch
        .trim()
        .split(/[,\n]/)
        .map((v) => (v.trim() ? Number(v) : NaN))
    : [p.value];
  const ready = valid(p.threshold, p.value, ...nums) && nums.length <= 200;
  const results = ran
    ? nums.map((value) => ({ value, ...testPlan(r, { ...p, value }) }))
    : [];
  const same =
    !!saved[r.id] &&
    Object.entries(p).every(
      ([key, value]) => saved[r.id]?.[key as keyof Plan] === value,
    );
  const reset = useAuditStore((s) => s.reset);
  const brief = processBrief(r, p);
  function selector(field: "source" | "destination", list: AppName[]) {
    return (
      <div className="st-inline">
        <AppIcon name={p[field]} />
        <select
          aria-label={field}
          value={p[field]}
          onChange={(e) => update({ [field]: e.target.value })}
        >
          {list.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </div>
    );
  }
  return (
    <>
      <Link className="st-back" to="/studio">
        <ChevronLeft size={15} />
        All agents
      </Link>
      <div className="st-between">
        <h1>{r.name}</h1>
        <button
          className="st-btn"
          disabled={!ready}
          onClick={() => save(r, same ? undefined : p)}
        >
          <Bookmark size={16} fill={same ? "currentColor" : "none"} />
          {same
            ? "Remove saved plan"
            : saved[r.id]
              ? "Update plan"
              : "Save plan"}
        </button>
      </div>
      <p className="st-lede">
        {r.description} Test routing locally before connecting accounts.
      </p>
      <div className="st-pipeline">
        <Stage label="01 · Input">{selector("source", r.sources)}</Stage>
        <ArrowRight />
        <Stage label="02 · Rule">
          <div className="st-inline">
            <GitFork size={18} />
            Review {r.direction} {valid(p.threshold) ? p.threshold : "…"}
          </div>
        </Stage>
        <ArrowRight />
        <Stage label="03 · Output">
          {selector("destination", r.destinations)}
        </Stage>
      </div>
      <div className="st-split">
        <div className="st-panel">
          <h2>Test the rule</h2>
          <p>{r.measure}</p>
          <div className="st-pair">
            <NumberField
              title="Sample value"
              value={p.value}
              change={(value) => update({ value })}
            />
            <NumberField
              title={"Review " + r.direction}
              value={p.threshold}
              change={(threshold) => update({ threshold })}
            />
          </div>
          <details>
            <summary>Test multiple records</summary>
            <p>
              Replace the sample with up to 200 numbers, separated by commas or
              new lines. No currency symbols or thousands separators.
            </p>
            <textarea
              className="st-batch"
              aria-label="Batch values"
              maxLength={3000}
              placeholder="10, 25, 30, 95"
              value={batch}
              onChange={(e) => {
                setBatch(e.target.value);
                setRan(false);
              }}
            />
          </details>
          {!ready && (
            <p role="alert">Enter up to 200 numbers between 0 and 1 billion.</p>
          )}
          <div className="st-line">
            <button
              className="st-btn primary"
              disabled={!ready}
              onClick={() => setRan(true)}
            >
              <Play size={15} />
              Run test
            </button>
            <button
              className="st-text"
              onClick={() => {
                setBatch("");
                update(defaultPlan(r));
              }}
            >
              Reset
            </button>
          </div>
          {ran && (
            <div className="run-result" role="status">
              <h3>
                {results.filter((item) => item.review).length} of{" "}
                {results.length} for review
              </h3>
              <div className="run-list">
                {results.map((result, i) => (
                  <p key={i}>
                    <b>{result.value}</b> · {result.action}
                  </p>
                ))}
              </div>
              <span>Rule test only. No external actions taken.</span>
              <button
                className="st-text mt-3"
                onClick={() =>
                  download(
                    r.id + "-results.json",
                    JSON.stringify(
                      {
                        workflow: r.name,
                        measure: r.measure,
                        threshold: p.threshold,
                        direction: r.direction,
                        results,
                      },
                      null,
                      2,
                    ),
                  )
                }
              >
                Download results <Download size={14} />
              </button>
            </div>
          )}
        </div>
        <div className="st-panel">
          <div className="st-between">
            <h2>Build in {platform}</h2>
          </div>
          <select
            aria-label="Automation platform"
            value={platform}
            onChange={(e) =>
              setPlan({ ...p, platform: e.target.value as Platform })
            }
          >
            {platforms.map(([name]) => (
              <option key={name}>{name}</option>
            ))}
          </select>
          <p>
            {platform === "n8n"
              ? "Export a manual test with your sample value, threshold and both outcomes. Batch values stay here."
              : "Download a setup guide. Check connector availability and pricing on the platform before starting."}
          </p>
          <ol className="steps-list">
            {instructions.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ol>
          <button
            disabled={!ready}
            className="st-btn dark"
            onClick={() =>
              platform === "n8n"
                ? download(
                    r.id + "-n8n.json",
                    JSON.stringify(n8nFile(r, p), null, 2),
                  )
                : download(
                    r.id + "-" + platform + ".txt",
                    [
                      `${r.name} · ${platform}`,
                      brief,
                      ...instructions,
                      `Review when ${r.measure} is ${r.direction} ${p.threshold}. Otherwise: ${r.routine}`,
                      agentPrompt(r),
                    ].join("\n\n"),
                  )
            }
          >
            <Download size={16} />
            {platform === "n8n" ? "Download n8n JSON" : "Download setup guide"}
          </button>
          <Link className="st-text" to="/studio/connections">
            Explore platforms <ArrowRight size={14} />
          </Link>
        </div>
      </div>
      <div className="st-panel">
        <h2>AI handoff</h2>
        <p>
          Optional prompt for the review branch. Pair it with one redacted
          record in your chosen model. Running the rule here makes no AI calls.
        </p>
        <blockquote>{agentPrompt(r)}</blockquote>
        <div className="st-line">
          <CopyText text={agentPrompt(r)} />
          <Link to="/studio/models" className="st-text">
            Compare AI costs <ArrowRight size={15} />
          </Link>
        </div>
      </div>
      {ready && (
        <div className="st-panel st-between">
          <div>
            <h2>Measure the impact</h2>
            <p>{r.metric}</p>
          </div>
          <div className="st-line">
            <Link
              to="/audit"
              state={{ brief }}
              onClick={reset}
              className="st-btn"
            >
              <ClipboardCheck size={16} />
              Start an audit
            </Link>
            <Link
              to={"/studio/pilot?agent=" + r.id}
              state={{ brief, threshold: p.threshold }}
              className="st-btn primary"
            >
              <Workflow size={16} />
              Plan a pilot
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
