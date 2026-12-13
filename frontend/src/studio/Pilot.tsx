import { useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { Mail, Download } from "lucide-react";
import { recipes, type Recipe } from "./recipes";
import { defaultPlan, processBrief, economics, download } from "./engine";
import { ReplyTime } from "./ReplyTime";
import { NumberField, valid } from "./shared";

const money = (n: number) =>
  n.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  });
export function Pilot() {
  const [params, set] = useSearchParams();
  const r =
    recipes.find((item) => item.id === params.get("agent")) || recipes[0];
  const { state } = useLocation();
  return (
    <>
      <h1>Plan a pilot</h1>
      <p className="st-lede">
        Test one workflow with one team. Estimate its value, then decide whether
        to build it yourself or request a paid implementation.
      </p>
      <label className="st-field">
        Workflow
        <select value={r.id} onChange={(e) => set({ agent: e.target.value })}>
          {recipes.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </label>
      <Estimate
        key={r.id}
        r={r}
        brief={state?.brief || processBrief(r, defaultPlan(r))}
      />
      {r.id === "leads" && (
        <ReplyTime
          initialTarget={
            valid(state?.threshold) ? state.threshold : r.threshold
          }
        />
      )}
    </>
  );
}
function Estimate({ r, brief }: { r: Recipe; brief: string }) {
  const [tasks, setTasks] = useState(200);
  const [minutes, setMinutes] = useState(r.minutes);
  const [rate, setRate] = useState(450);
  const [recurring, setRecurring] = useState(1500);
  const [setup, setSetup] = useState(15000);
  const { hours, monthly, payback } = economics(
    tasks,
    minutes,
    rate,
    recurring,
    setup,
  );
  const validInputs = valid(tasks, minutes, rate, recurring, setup);
  const estimate =
    payback === null
      ? "No payback at these costs"
      : payback === 0
        ? "No setup cost"
        : payback < 0.1
          ? "Less than 0.1 months"
          : payback.toFixed(1) + " months";
  const text = [
    r.name,
    brief,
    "Success measure: " + r.metric,
    "Start with a baseline week. Then test one source, one destination and one review rule for two weeks. Compare the same volume of work and count mistakes.",
    "Planning assumptions only",
    tasks +
      " tasks per month, " +
      minutes +
      " minutes saved each after review, " +
      money(rate) +
      " per hour",
    money(setup) +
      " setup, " +
      money(recurring) +
      " per month for tools and support.",
    "Estimated monthly value after costs: " +
      money(monthly) +
      ". Payback: " +
      estimate +
      ".",
  ].join("\n\n");
  return (
    <>
      <div className="st-split mt-6">
        <div className="st-panel">
          <h2>Business case</h2>
          <p>
            Replace these sample numbers with your own. They are estimates, not
            a quote.
          </p>
          <div className="st-pair">
            <NumberField
              title="Tasks per month"
              value={tasks}
              change={setTasks}
            />
            <NumberField
              title="Minutes saved per task"
              value={minutes}
              change={setMinutes}
            />
            <NumberField
              title="Hourly cost (₹)"
              value={rate}
              change={setRate}
            />
            <NumberField
              title="Tools & support / month (₹)"
              value={recurring}
              change={setRecurring}
            />
            <NumberField
              title="One-time setup (₹)"
              value={setup}
              change={setSetup}
            />
          </div>
        </div>
        <div className="st-panel st-value" aria-live="polite">
          {validInputs ? (
            <>
              <span>Potential monthly value after costs</span>
              <h2>{money(monthly)}</h2>
              <div className="st-between">
                Time freed per month <strong>{hours.toFixed(1)} hours</strong>
              </div>
              <div className="st-between">
                Setup payback <strong>{estimate}</strong>
              </div>
              <p>
                Tasks × minutes saved ÷ 60 × hourly cost, less monthly costs.
                Time freed only creates financial value if the team can use it
                productively.
              </p>
            </>
          ) : (
            <p>Fill in all fields using numbers between 0 and 1 billion.</p>
          )}
        </div>
      </div>
      <div className="st-panel">
        <h2>One workflow, two ways to start</h2>
        <p>{brief}</p>
        <p>
          <strong>Track</strong> · {r.metric}
        </p>
        <p>
          Use the free plan yourself or request a scoped setup with testing,
          handover and optional monthly monitoring. Agree on pricing before any
          work begins.
        </p>
        {validInputs && (
          <div className="st-line">
            <button
              className="st-btn"
              onClick={() => download(r.id + "-pilot.txt", text)}
            >
              <Download size={16} />
              Download pilot brief
            </button>
            <a
              className="st-btn primary"
              href={
                "mailto:piyush.tamoli@innoalaxy.in?subject=" +
                encodeURIComponent("Pilot request · " + r.name) +
                "&body=" +
                encodeURIComponent(
                  "Please quote a pilot for our team.\n\n" + text,
                )
              }
            >
              <Mail size={16} />
              Request a quote
            </a>
          </div>
        )}
        <p className="st-note">
          Opens your email app with the scope and estimates. Review the draft
          before sending to piyush.tamoli@innoalaxy.in.
        </p>
      </div>
    </>
  );
}
