import { Brand } from "./Navbar";
import { ReactNode, useState, useEffect } from "react";
import {
  UserButton,
  useUser,
  SignInButton,
  SignUpButton,
} from "@clerk/clerk-react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  PanelLeft,
  BookMarked,
  Blocks,
  Bot,
  Orbit,
  Wrench,
  ScanSearch,
  ClipboardList,
  ShieldCheck,
  Plus,
  ArrowUpRight,
  BriefcaseBusiness,
  X,
} from "lucide-react";
import { useAuditStore } from "../../store/auditStore";
import "./workspace.css";

const groups = [
  {
    name: "Discover",
    items: [
      ["/studio", "Agent library", Bot],
      ["/studio/research", "Customer research", ScanSearch],
      ["/studio/connections", "Connections", Blocks],
      ["/studio/models", "AI models", Orbit],
      ["/studio/tools", "Toolbox", Wrench],
    ],
  },
  {
    name: "My workspace",
    items: [
      ["/studio/saved", "Saved plans", BookMarked],
      ["/dashboard", "My audits", ClipboardList],
      ["/studio/pilot", "Plan a pilot", BriefcaseBusiness],
    ],
  },
] as const;

export function DashboardLayout({
  children,
  activePath,
}: {
  children: ReactNode;
  activePath?: string;
}) {
  const { user, isLoaded } = useUser();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const reset = useAuditStore((s) => s.reset);
  const admin =
    user?.primaryEmailAddress?.emailAddress === "piyush.tamoli@innoalaxy.in";
  const current = groups
    .flatMap((g) => [...g.items])
    .find(([path]) => path === pathname);
  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <div
      className="workspace ws"
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      {open && (
        <button
          aria-label="Dismiss navigation"
          className="ws-overlay"
          onClick={() => setOpen(false)}
        />
      )}
      <aside
        className={"ws-rail " + (open ? "is-open" : "")}
        id="workspace-links"
      >
        <div className="ws-logo">
          <Brand />
          <button
            className="ws-mobile"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          >
            <X size={18} />
          </button>
        </div>
        <nav aria-label="Workspace">
          {groups.map((group) => (
            <div key={group.name}>
              <span>{group.name}</span>
              {group.items.map(([path, label, Icon]) => (
                <NavLink
                  key={path}
                  to={path}
                  end
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    isActive ||
                    (path === "/studio" &&
                      pathname.startsWith("/studio/agent/"))
                      ? "current"
                      : ""
                  }
                >
                  <Icon size={18} />
                  {label}
                </NavLink>
              ))}
            </div>
          ))}
          {admin && (
            <NavLink
              to="/admin"
              className={activePath === "/admin" ? "current" : ""}
            >
              <ShieldCheck size={18} />
              Admin controls
            </NavLink>
          )}
        </nav>
        <div className="ws-bottom">
          <a href="/#contact">
            Talk to the team <ArrowUpRight size={15} />
          </a>
          <div className="ws-account">
            {user ? (
              <>
                <UserButton />
                <strong>{user.firstName || "My account"}</strong>
              </>
            ) : isLoaded ? (
              <>
                <SignInButton mode="modal">
                  <button>Log in</button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <button>Sign up</button>
                </SignUpButton>
              </>
            ) : (
              <span>Guest workspace</span>
            )}
          </div>
        </div>
      </aside>
      <div className="ws-body">
        <header className="ws-bar">
          <button
            className="ws-mobile"
            aria-label="Workspace menu"
            aria-controls="workspace-links"
            aria-expanded={open}
            onClick={() => setOpen(true)}
          >
            <PanelLeft size={21} />
          </button>
          <Link to="/studio" className="ws-root">
            Workspace
          </Link>
          <span className="ws-divide">/</span>
          <strong>
            {current?.[1] ||
              (activePath === "/audit"
                ? "Workflow audit"
                : activePath === "/admin"
                  ? "Admin controls"
                  : "Agent library")}
          </strong>
          <Link className="ws-new" to="/audit" onClick={reset}>
            <Plus size={16} />
            New audit
          </Link>
        </header>
        <main>{children}</main>
      </div>
    </div>
  );
}
