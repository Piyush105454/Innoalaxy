import { useState } from "react";
import { useAuth, SignInButton } from "@clerk/clerk-react";
import { Link } from "react-router-dom";
import { ArrowRight, Download, ScanSearch, Sparkles } from "lucide-react";
import { researchNotes, type Hypothesis } from "../lib/api";
import { rankFeedback } from "./recipes";
import { download } from "./engine";

const example = `We copy every WhatsApp enquiry into a spreadsheet by hand.
The customer waited two days for a quote.
Our warehouse often runs out of stock.
Nobody followed up on a lead while our rep was away.
We mark an invoice as paid in two different systems.`;

export function Research() {
  const { getToken, isLoaded, isSignedIn } = useAuth();
  const [notes, setNotes] = useState("");
  const [report, setReport] = useState<ReturnType<typeof rankFeedback>>();
  const [ai, setAI] = useState<Hypothesis>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  function edit(value: string) {
    setNotes(value);
    setReport(undefined);
    setAI(undefined);
    setError("");
  }
  async function interpret() {
    setBusy(true);
    setError("");
    try {
      const token = await getToken();
      if (!token) throw new Error("Sign in to request AI analysis.");
      setAI(await researchNotes(notes, token));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Analysis unavailable.");
    } finally {
      setBusy(false);
    }
  }
  const lines = Array.from(
    new Set(
      notes
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean),
    ),
  );
  function exportBrief() {
    if (!report) return;
    const sections = report.ranks.map(({ recipe: r, evidence }) =>
      [
        r.name,
        ...evidence.map((line) => "• " + line),
        r.question,
        "Measure " + r.metric,
      ].join("\n"),
    );
    if (ai)
      sections.push(
        [
          ai.need,
          ...ai.evidence.map((i) => lines[i - 1]),
          ai.question,
          ai.experiment,
        ].join("\n"),
      );
    download(
      "customer-research.txt",
      [
        "Innoalaxy customer research",
        ...sections,
        "Unmatched notes",
        ...report.unmatched,
      ].join("\n\n"),
    );
  }
  return (
    <>
      <h1>Customer research</h1>
      <p className="st-lede">
        Turn interviews, reviews and support requests into a shortlist of
        workflows to test.
      </p>
      <div className="st-split">
        <div className="st-panel">
          <div className="st-between">
            <h2>Customer notes</h2>
            <button
              className="st-text"
              disabled={busy}
              onClick={() => edit(notes ? "" : example)}
            >
              {notes ? "Clear notes" : "Try sample notes"}
            </button>
          </div>
          <textarea
            disabled={busy}
            aria-label="Customer notes"
            placeholder="One comment per line. For example, “It takes two days to get a quote.”"
            value={notes}
            onChange={(e) => edit(e.target.value)}
            maxLength={8000}
          />
          <p className="st-note">
            Remove names and personal details. Matching runs locally using
            English keywords. Notes are not saved to your workspace.
          </p>
          <button
            disabled={!notes.trim() || busy}
            className="st-btn primary"
            onClick={() => setReport(rankFeedback(notes))}
          >
            <ScanSearch size={17} />
            Find opportunities
          </button>
        </div>
        <div className="st-panel st-tint">
          <h2>AI research agent</h2>
          <p>
            Explore the underlying need, ask a follow-up question and design a
            small experiment. Check the cited comments before acting.
          </p>
          {ai ? (
            <>
              <strong>{ai.need}</strong>
              {ai.evidence.map((i, j) => (
                <blockquote key={j}>{lines[i - 1]}</blockquote>
              ))}
              <p>{ai.question}</p>
              <p>{ai.experiment}</p>
            </>
          ) : (
            <>
              <p className="st-note">
                Optional. Only request analysis if you have permission to send
                the redacted notes to the configured AI service (Groq or
                Gemini).
              </p>
              {!isLoaded ? (
                <p>
                  AI analysis requires a Clerk session. Local matching is
                  available.
                </p>
              ) : !isSignedIn ? (
                <SignInButton mode="modal">
                  <button className="st-btn">
                    <Sparkles size={16} />
                    Sign in for AI
                  </button>
                </SignInButton>
              ) : (
                <button
                  className="st-btn"
                  disabled={!report || busy}
                  onClick={interpret}
                >
                  <Sparkles size={16} />
                  {busy ? "Analysing…" : "Send notes for AI analysis"}
                </button>
              )}
              {error && <p role="alert">{error}</p>}
            </>
          )}
        </div>
      </div>
      {report && (
        <div className="st-results">
          <div className="st-between">
            <h2 aria-live="polite">
              {report.ranks.length} themes in {report.total} distinct notes
            </h2>
            <button className="st-btn" onClick={exportBrief}>
              <Download size={16} />
              Download brief
            </button>
          </div>
          <p className="st-note">
            One note can match several themes. Mention counts are a starting
            point for interviews, not a measure of demand.
          </p>
          {report.ranks.map(({ recipe: r, evidence }) => (
            <div className="st-panel" key={r.id}>
              <div className="st-between">
                <h3>
                  {r.name} · {evidence.length} of {report.total}
                </h3>
                <Link className="st-text" to={"/studio/agent/" + r.id}>
                  Test workflow <ArrowRight size={15} />
                </Link>
              </div>
              <div className="rank-track">
                <div
                  style={{
                    width: (evidence.length / report.total) * 100 + "%",
                  }}
                />
              </div>
              <blockquote>{evidence[0]}</blockquote>
              {evidence.length > 1 && (
                <details>
                  <summary>View {evidence.length - 1} more</summary>
                  {evidence.slice(1).map((line) => (
                    <blockquote key={line}>{line}</blockquote>
                  ))}
                </details>
              )}
              <p>
                <b>Ask next</b> · {r.question}
              </p>
              <p>
                <b>Measure</b> · {r.metric}
              </p>
            </div>
          ))}
          {report.unmatched.length > 0 && (
            <details className="st-panel" open={!report.ranks.length}>
              <summary>{report.unmatched.length} unmatched notes</summary>
              <p>Review these separately for needs outside the library.</p>
              {report.unmatched.map((l) => (
                <blockquote key={l}>{l}</blockquote>
              ))}
            </details>
          )}
        </div>
      )}
    </>
  );
}
