import { useEffect, useMemo, useState } from "react";
import { DashboardLayout } from "../components/layout/DashboardLayout";
import { Search } from "lucide-react";
import { readUserAudit, listUserSubmissions } from "../lib/api";
import type { SubmissionSummary } from "../lib/types";
import { useAuth, SignInButton } from "@clerk/clerk-react";
import { useAuditStore } from "../store/auditStore";
import { Button } from "../components/ui/Button";
import { Link, useNavigate } from "react-router-dom";

export function DashboardPage() {
  const { isLoaded, isSignedIn, userId } = useAuth();
  return (
    <DashboardLayout activePath="/dashboard">
      {isLoaded && isSignedIn ? (
        <AuditHistory key={userId} />
      ) : (
        <div className="max-w-xl mx-auto my-16 rounded-2xl bg-white border p-8">
          <h1 className="text-3xl font-bold">My audits</h1>
          <p className="my-5 text-stone-600">
            {isLoaded
              ? "Sign in to see your private audit history."
              : "Waiting for Clerk to connect. You can explore the agent library while you wait."}
          </p>
          {isLoaded && (
            <SignInButton mode="modal">
              <Button>Log in</Button>
            </SignInButton>
          )}
          <Link to="/studio" className="ml-3 text-primary font-bold">
            Agent library →
          </Link>
        </div>
      )}
    </DashboardLayout>
  );
}

function AuditHistory() {
  const { getToken } = useAuth();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [opening, setOpening] = useState(false);
  const navigate = useNavigate();
  const [rows, setRows] = useState<SubmissionSummary[]>([]);
  const [query, setQuery] = useState("");
  const store = useAuditStore();

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const token = await getToken();
        if (!token) throw new Error();
        const data = await listUserSubmissions(token);
        if (active) setRows(data);
      } catch {
        if (active)
          setError("Could not load your audit history. Refresh to try again.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [getToken]);

  const filtered = useMemo(() => {
    if (!query) return rows;
    const q = query.toLowerCase();
    return rows.filter(
      (r) =>
        r.business_name.toLowerCase().includes(q) ||
        r.industry.toLowerCase().includes(q),
    );
  }, [rows, query]);

  const avgScore = useMemo(() => {
    const withScore = rows.filter((r) => r.automation_score != null);
    if (withScore.length === 0) return 0;
    return Math.round(
      withScore.reduce((a, b) => a + (b.automation_score || 0), 0) /
        withScore.length,
    );
  }, [rows]);

  const totalHours = useMemo(() => {
    return rows.reduce((a, b) => a + (b.hours_wasted_weekly || 0), 0);
  }, [rows]);

  const handleRowClick = async (id: string) => {
    setOpening(true);
    setError("");
    try {
      const token = await getToken();
      if (!token) throw new Error();
      const detail = await readUserAudit(id, token);
      if (!detail.audit_result) throw new Error();
      store.reset();

      store.setAuditResult(detail.audit_result);

      if (detail.agent_runs && detail.agent_runs.length > 0) {
        store.setAgentOutput(detail.agent_runs[0].output);
        store.setAgentLogs(detail.agent_runs[0].logs);
        store.setAgentRunId(detail.agent_runs[0].run_id);
        store.setStep(4);
      } else {
        store.setAgentOutput("");
        store.setAgentLogs([]);
        store.setAgentRunId(null);
        store.setStep(2);
      }

      localStorage.setItem("audit_business_name", detail.business_name);
      navigate("/audit");
    } catch {
      setError("Could not open this audit. Please try again.");
    } finally {
      setOpening(false);
    }
  };

  return (
    <section className="p-5 md:p-10">
      <h1 className="text-3xl font-bold tracking-tight">My audits</h1>
      <p className="mt-2 text-stone-600">
        Revisit your results or{" "}
        <Link className="font-bold text-primary" to="/studio">
          explore agent workflows
        </Link>
        .
      </p>
      {error && (
        <p role="alert" className="mt-5 text-primary">
          {error}
        </p>
      )}
      {loading ? (
        <p className="mt-5">Loading audits…</p>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <Metric label="Audits" value={String(rows.length)} />
          <Metric label="Avg score" value={`${avgScore}%`} />
          <Metric
            label="Weekly hours identified"
            value={`${Math.round(totalHours)}`}
          />
        </div>
      )}

      <div className="mt-6 rounded-lg border border-line bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b border-line p-4">
          <Search size={17} className="text-slate-400" />
          <input
            className="w-full outline-none"
            placeholder="Search business or industry"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="overflow-x-auto">
          {loading || (error && !rows.length) ? null : rows.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              <p>No audits found yet.</p>
              <a
                href="/audit"
                className="mt-4 inline-block font-semibold text-primary hover:underline"
              >
                Run your first audit
              </a>
            </div>
          ) : filtered.length === 0 ? (
            <p className="p-6">No matches.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="p-4 font-semibold">Business</th>
                  <th className="p-4 font-semibold">Industry</th>
                  <th className="p-4 font-semibold">AI Score</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => (
                  <tr
                    key={row.id}
                    className="border-t border-line hover:bg-stone-50"
                  >
                    <td className="p-4 font-bold text-ink">
                      <button
                        disabled={opening}
                        onClick={() => handleRowClick(row.id)}
                        className="hover:underline"
                      >
                        {row.business_name} →
                      </button>
                    </td>
                    <td className="p-4 text-slate-600">{row.industry}</td>
                    <td className="p-4 font-semibold text-primary">
                      {row.automation_score ?? "-"}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line bg-white p-5 shadow-sm">
      <p className="text-sm font-bold text-slate-500 uppercase tracking-wide">
        {label}
      </p>
      <p className="mt-2 font-['DM_Sans'] text-3xl font-extrabold text-ink">
        {value}
      </p>
    </div>
  );
}
