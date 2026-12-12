import { Brand } from "./Navbar";
import { ReactNode } from "react";
import { UserButton, useUser } from "@clerk/clerk-react";
import { Link } from "react-router-dom";
import { useAuditStore } from "../../store/auditStore";

export function DashboardLayout({
  children,
  activePath,
}: {
  children: ReactNode;
  activePath: "/dashboard" | "/audit" | "/admin";
}) {
  const { user } = useUser();
  const isAdmin =
    user?.primaryEmailAddress?.emailAddress === "piyush.tamoli@innoalaxy.in";
  const resetAudit = useAuditStore((s) => s.reset);

  return (
    <div className="workspace flex flex-col md:flex-row min-h-screen bg-[#fcfbf7] text-ink">
      <header className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 text-sm font-semibold md:hidden">
        <Brand />
        <UserButton />
        <nav className="flex w-full gap-5">
          <Link to="/dashboard">My audits</Link>
          <Link to="/audit" onClick={() => resetAudit()}>
            New audit
          </Link>
          {isAdmin && <Link to="/admin">Admin</Link>}
        </nav>
      </header>
      <aside className="hidden w-64 flex-shrink-0 flex-col border-r border-line bg-white p-5 md:flex">
        <Brand />
        <nav className="mt-8 flex-1 space-y-2 text-sm">
          <Link
            className={`block rounded-xl px-4 py-3 ${activePath === "/dashboard" ? "bg-orange-50 text-primary font-semibold" : "text-slate-600 hover:bg-slate-50"}`}
            to="/dashboard"
          >
            My audits
          </Link>
          <Link
            className={`block rounded-xl px-4 py-3 ${activePath === "/audit" ? "bg-orange-50 text-primary font-semibold" : "text-slate-600 hover:bg-slate-50"}`}
            to="/audit"
            onClick={() => resetAudit()}
          >
            New audit
          </Link>
          {isAdmin && (
            <Link
              className={`block rounded-xl px-4 py-3 mt-4 ${activePath === "/admin" ? "bg-rose-50 text-rose-700 font-bold" : "text-slate-600 hover:bg-slate-50"}`}
              to="/admin"
            >
              Admin Controls
            </Link>
          )}
        </nav>
        <div className="mt-auto border-t border-line pt-4 flex items-center gap-3">
          <UserButton />
          <span className="text-sm font-medium text-slate-700">Account</span>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
