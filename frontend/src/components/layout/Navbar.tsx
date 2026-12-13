import { useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import {
  SignedIn,
  SignedOut,
  SignInButton,
  SignUpButton,
  UserButton,
} from "@clerk/clerk-react";
import { Link } from "react-router-dom";
import "./brand.css";

export function Brand() {
  return (
    <Link to="/" className="brand">
      <img width="39" height="39" src="/favicon.svg" alt="" />
      Innoalaxy
    </Link>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <header
      className="site-header"
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <div className="wrap">
        <Brand />
        <nav id="navigation" className={open ? "expanded" : ""}>
          <Link to="/studio" className="text-primary font-bold" onClick={() => setOpen(false)}>Agent library</Link>
          {Object.entries({
            solutions: "Examples",
            tools: "Free tools",
            "past-work": "Our work",
            contact: "Contact",
          }).map(([id, name]) => (
            <a key={id} href={"/#" + id} onClick={() => setOpen(false)}>
              {name}
            </a>
          ))}
          <SignedOut>
            <span className="mobile-auth">
              <SignInButton mode="modal" forceRedirectUrl="/dashboard" />
              <SignUpButton mode="modal" forceRedirectUrl="/dashboard" />
            </span>
          </SignedOut>
        </nav>
        <div className="actions">
          <SignedOut>
            <span className="desktop-auth">
              <SignInButton mode="modal" forceRedirectUrl="/dashboard">
                <button>Log in</button>
              </SignInButton>
              <SignUpButton mode="modal" forceRedirectUrl="/dashboard">
                <button>Sign up</button>
              </SignUpButton>
            </span>
          </SignedOut>
          <SignedIn>
            <Link to="/dashboard">Dashboard</Link>
            <UserButton />
          </SignedIn>
          <Link className="cta" to="/audit" onClick={() => setOpen(false)}>
            Free audit <ArrowUpRight size={17} />
          </Link>
          <button
            className="toggle"
            aria-expanded={open}
            aria-controls="navigation"
            aria-label="Toggle menu"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
