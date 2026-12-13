import { useState } from "react";
import { Download } from "lucide-react";
import { download, replyStats } from "./engine";
import { NumberField, valid } from "./shared";

type Stats = NonNullable<ReturnType<typeof replyStats>>;
function summary(s: Stats) {
  return [
    s.timely + " of " + s.total + " on time",
    s.missed + " unanswered",
    s.median === null
      ? "No replies"
      : s.median + " min median for answered enquiries",
  ].join(" · ");
}
function Outcome({ label, stats }: { label: string; stats: Stats }) {
  return (
    <div>
      <div className="st-between">
        <strong>{label}</strong>
        <strong>{stats.percent.toFixed(1)}%</strong>
      </div>
      <div className="rank-track my-2">
        <div style={{ width: stats.percent + "%" }} />
      </div>
      <p>{summary(stats)}</p>
    </div>
  );
}

export function ReplyTime({ initialTarget }: { initialTarget: number }) {
  const [target, setTarget] = useState(initialTarget);
  const [before, setBefore] = useState("");
  const [after, setAfter] = useState("");
  const a = replyStats(before, target);
  const b = replyStats(after, target);
  const change = a && b ? Math.round((b.percent - a.percent) * 10) / 10 : 0;
  const delta = (change > 0 ? "+" : "") + change + " percentage points";
  const hasData = !!(before || after);
  function exportResults() {
    if (!a || !b) return;
    download(
      "lead-response-report.txt",
      [
        "Innoalaxy · Lead follow-up",
        "Share of enquiries answered within " + target + " minutes",
        "Before · " + a.percent.toFixed(1) + "% · " + summary(a),
        "Pilot · " + b.percent.toFixed(1) + "% · " + summary(b),
        "Change · " + delta,
        "Based on entered data. Unanswered enquiries count as late. Compare periods with similar staffing, hours and lead sources.",
      ].join("\n\n"),
    );
  }
  return (
    <section className="st-panel">
      <div className="st-between">
        <h2>Did more leads get a timely reply?</h2>
        <button
          className="st-text"
          onClick={() => {
            setBefore(hasData ? "" : "10, 22, 64, missed, 48");
            setAfter(hasData ? "" : "8, 14, 23, 12, 40");
          }}
        >
          {hasData ? "Clear data" : "Try sample data"}
        </button>
      </div>
      <p>
        Compare two periods with similar hours and lead sources. Paste up to
        1,000 first reply times per period in minutes, separated by commas or
        new lines. Enter <b>missed</b> for each enquiry still unanswered after
        the target. Leave out leads still within their window.
      </p>
      <NumberField
        title="Reply target (minutes)"
        value={target}
        change={setTarget}
      />
      <div className="st-pair">
        <label className="st-field">
          Before the pilot
          <textarea
            className="st-batch"
            maxLength={16000}
            placeholder="10, 22, 64, missed, 48"
            value={before}
            onChange={(e) => setBefore(e.target.value)}
          />
        </label>
        <label className="st-field">
          During the pilot
          <textarea
            className="st-batch"
            maxLength={16000}
            placeholder="8, 14, 23, 12, 40"
            value={after}
            onChange={(e) => setAfter(e.target.value)}
          />
        </label>
      </div>
      <p className="st-note">
        Use anonymous times only. These values stay in this tab and are excluded
        from quote requests.
      </p>
      {!valid(target) ? (
        <p role="alert">Enter a valid reply target.</p>
      ) : (before && !a) || (after && !b) ? (
        <p role="alert">
          Enter up to 1,000 values per period using non-negative numbers or
          “missed”. Remove empty entries.
        </p>
      ) : null}
      {a && b && (
        <>
          <div className="st-pair">
            <Outcome label="Before" stats={a} />
            <Outcome label="Pilot" stats={b} />
          </div>
          <div className="st-between">
            <strong role="status">On-time replies · {delta}</strong>
            <button className="st-btn" onClick={exportResults}>
              <Download size={16} />
              Download comparison
            </button>
          </div>
        </>
      )}
    </section>
  );
}
