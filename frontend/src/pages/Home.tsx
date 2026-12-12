import { WorkflowLab, Toolkit } from "../components/WorkflowLab";
import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  GraduationCap,
  Activity,
  Video,
  SlidersHorizontal,
  ScanSearch,
  Workflow,
  Rocket,
  Check,
} from "lucide-react";
import { Brand, Navbar } from "../components/layout/Navbar";
import { AutomationGraphic, tools } from "../components/AutomationGraphic";
const pastWork = [
  {
    icon: Code2,
    title: "Resurrect AI Agent",
    desc: "Autonomous AI agent integrated into dev teams. It monitors git pushes and summarizes daily code updates so every member knows exactly what was built and changed.",
    link: "https://resurrect-code.vercel.app/",
    video: "https://youtu.be/0xny8WORHz4?si=5HwB-PNbRMMNG-LU",
  },
  {
    icon: GraduationCap,
    title: "School AI Platform",
    desc: "AI-powered facial recognition attendance. Provides personalized feedback, attendance scores, and data-driven guidance to help students grow and improve.",
    link: "https://school-management-six-iota.vercel.app",
  },
  {
    icon: Activity,
    title: "Medicine Shop AI",
    desc: "Intelligent medical stock management. Predicts stock expiry, analyzes monthly profit/loss, and guides owners on exactly what inventory needs restocking.",
    link: "https://pharmacy-pro-rho.vercel.app/",
  },
  {
    icon: Video,
    title: "ScoutEdge AI",
    desc: "Sports player video analysis AI. Built for a startup to analyze player form and technique directly from video, providing personalized sports guidance and coaching.",
    link: "https://scoutedge.vercel.app/",
  },
];

const steps = [
  {
    icon: ScanSearch,
    title: "Describe your process",
    desc: "Tell us what your team does each week and which tools they use. The free AI audit identifies repetitive steps.",
  },
  {
    icon: Workflow,
    title: "Pick a starting point",
    desc: "Review the proposed workflow and estimated time savings. Choose one task to pilot with our team.",
  },
  {
    icon: Rocket,
    title: "Test and launch",
    desc: "We build the integration and test it with your team. Compare time spent and errors against your original process.",
  },
];
function AuditLink() {
  return (
    <a href="/audit" className="cta orange">
      Get a free audit <ArrowRight size={19} />
    </a>
  );
}

export function Home() {
  return (
    <div className="landing">
      <Navbar />
      <main>
        <section className="hero">
          <div className="wrap">
            <div className="pitch">
              <div className="eyebrow">
                <span /> AI automation for Indian SMEs
              </div>
              <h1>
                Automate the
                <br />
                <em>busywork.</em>
              </h1>
              <p>
                Find out which tasks to automate first. Get a free AI workflow
                audit with estimated hours saved and a step-by-step plan for
                your business.
              </p>
              <div className="buttons">
                <AuditLink />
                <a href="#solutions" className="cta secondary">
                  <SlidersHorizontal size={19} />
                  Try an example
                </a>
              </div>
              <small>
                <Check size={15} /> About 5 minutes <b>·</b> No credit card
                needed
              </small>
            </div>
            <div className="visual">
              <AutomationGraphic />
            </div>
          </div>
        </section>
        <div className="integrations">
          <div className="wrap">
            <p>
              Tools we can
              <br /> connect
            </p>
            {tools.map((name) => (
              <div key={name}>
                <img src={`/tools/${name}.svg`} width="28" height="28" alt="" />
                {name === "Sheets" ? "Google Sheets" : name}
              </div>
            ))}
          </div>
        </div>
        <WorkflowLab />
        <section id="how" className="block-section">
          <div className="wrap">
            <div className="eyebrow">How it works</div>
            <h2>From audit to automation</h2>
            <div className="cards">
              {steps.map(({ icon: Icon, title, desc }, i) => (
                <article key={title}>
                  <Icon />
                  <span>0{i + 1}</span>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </article>
              ))}
            </div>
            <AuditLink />
          </div>
        </section>
        <Toolkit />
        <section id="past-work" className="wrap block-section">
          <div className="eyebrow">Our work</div>
          <h2>Built by Innoalaxy</h2>
          <div className="cards">
            {pastWork.map(({ icon: Icon, title, desc, link, video }) => (
              <article key={title}>
                <Icon />
                <h3>{title}</h3>
                <p>{desc}</p>
                <a href={link} target="_blank" rel="noreferrer">
                  View project <ArrowUpRight size={17} />
                </a>
                {video && (
                  <a href={video}>
                    Watch demo <SlidersHorizontal size={17} />
                  </a>
                )}
              </article>
            ))}
          </div>
        </section>
      </main>
      <footer id="contact">
        <div className="wrap">
          <h2>What’s slowing your team down?</h2>
          <AuditLink />
          <div>
            <Brand />
            <a href="mailto:piyush.tamoli@innoalaxy.in">
              piyush.tamoli@innoalaxy.in
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
