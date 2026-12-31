import ReactDOM from "react-dom/client";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  ArrowUp,
  Github,
  Linkedin,
  Mail,
  Menu,
  X,
  Plus,
  Workflow,
  BrainCircuit,
  Search,
  ChartSpline,
  Database,
  Cloud,
  HeartPulse,
  ShieldCheck,
  GraduationCap,
} from "lucide-react";
import "@fontsource-variable/manrope/index.css";
import "@fontsource-variable/space-grotesk/index.css";
import "./styles.css";
import Backdrop from "./Backdrop";
import { jobs, projects, skills } from "./data";

const sections = [
  "Home",
  "About",
  "Skills",
  "Experience",
  "Projects",
  "Education",
];
const email = "rajeevneeli620@gmail.com";
const contacts = [
  ["LinkedIn", "https://www.linkedin.com/in/rajeevrajneeli17/", Linkedin],
  ["GitHub", "https://github.com/Rajeev1720", Github],
  [email, "mailto:" + email, Mail],
];
function Socials({ labels = false }) {
  return (
    <div className="flex flex-wrap items-center gap-6">
      {contacts.map(([label, url, Icon]) => (
        <a
          key={url}
          className="social flex items-center gap-2"
          aria-label={label}
          href={url}
        >
          <Icon size={21} />
          {labels && label}
        </a>
      ))}
    </div>
  );
}

function Header() {
  const [open, toggle] = useState(false);
  const [active, setActive] = useState("Home");
  useEffect(() => {
    const update = () =>
      setActive(
        sections.findLast(
          (s) =>
            document.getElementById(s.toLowerCase()).getBoundingClientRect()
              .top <= 150,
        ),
      );
    update();
    window.addEventListener("scroll", update);
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") toggle(false);
      }}
    >
      <div className="wrap flex items-center justify-between">
        <a
          href="#home"
          className="brand flex items-center gap-2"
          onClick={() => toggle(false)}
        >
          <img
            width="35"
            height="35"
            src={import.meta.env.BASE_URL + "mark.svg"}
            alt=""
          />
          Rajeev Neeli
        </a>
        <nav id="navigation" className={open ? "open" : ""}>
          {sections.map((s) => (
            <a
              key={s}
              aria-current={active === s ? "location" : undefined}
              href={"#" + s.toLowerCase()}
              onClick={() => toggle(false)}
            >
              {s}
            </a>
          ))}
        </nav>
        <a className="talk" href="#contact" onClick={() => toggle(false)}>
          Let's talk <ArrowUpRight size={17} />
        </a>
        <button
          className="menu"
          aria-controls="navigation"
          aria-expanded={open}
          aria-label="Toggle navigation"
          onClick={() => toggle(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}

const stops = ["Policy agents", "Fraud detection", "Demand forecasting"];
function Hero() {
  const [selected, select] = useState(0);
  return (
    <section id="home" className="hero">
      <Backdrop project={selected} />
      <div className="wrap relative">
        <div className="intro">
          <p className="role">Senior Agentic AI Engineer</p>
          <h1>Rajeev Raj Neeli</h1>
          <p className="summary" aria-live="polite">
            {jobs[selected][0]} ·{" "}
            {projects[selected][2].split(", ").slice(0, 2).join(" & ")}
          </p>
          <a className="primary" href={"#project-" + selected}>
            View project <ArrowUpRight size={17} />
          </a>
        </div>
        <div className="timeline" role="group" aria-label="Featured projects">
          {stops.map((title, i) => (
            <button
              key={title}
              aria-pressed={selected === i}
              onClick={() => select(i)}
            >
              {title}
            </button>
          ))}
        </div>
        <a className="explore" href="#about">
          ↓ &nbsp; Scroll to explore
        </a>
      </div>
    </section>
  );
}
function Section({ title, id, children }) {
  return (
    <section id={id} className="block-section">
      <div className="wrap">
        <h2>{title}</h2>
        {children}
      </div>
    </section>
  );
}
function Tags({ items }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.split(", ").map((item) => (
        <span className="tag" key={item}>
          {item}
        </span>
      ))}
    </div>
  );
}
function Skills() {
  return (
    <Section title="Technical skills" id="skills">
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {skills.map(([title, items], i) => {
          const Icon = [
            Workflow,
            BrainCircuit,
            Search,
            ChartSpline,
            Database,
            Cloud,
          ][i];
          return (
            <article key={title}>
              <Icon />
              <h3>{title}</h3>
              <Tags items={items} />
            </article>
          );
        })}
      </div>
    </Section>
  );
}
function Experience() {
  return (
    <Section title="Experience" id="experience">
      {jobs.map(([client, role, dates, location, description]) => (
        <div className="job grid md:grid-cols-[30%_1fr]" key={client}>
          <div className="dates">{dates}</div>
          <div>
            <h3>{role}</h3>
            <div className="client">
              {client} · {location}
            </div>
            <p>{description}</p>
          </div>
        </div>
      ))}
    </Section>
  );
}
function Projects() {
  return (
    <Section title="Selected projects" id="projects">
      <div className="grid lg:grid-cols-3 gap-5 items-start">
        {projects.map(([title, description, tech, detail], i) => {
          const Icon = [HeartPulse, ShieldCheck, ChartSpline][i];
          return (
            <article id={"project-" + i} key={title} className="project">
              <div className="client flex items-center gap-3">
                <Icon />
                {jobs[i][0]}
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
              <Tags items={tech} />
              <details>
                <summary>
                  Technical approach <Plus size={18} />
                </summary>
                <p>{detail}</p>
              </details>
            </article>
          );
        })}
      </div>
    </Section>
  );
}
function App() {
  return (
    <>
      <a className="skip" href="#home">
        Skip to content
      </a>

      <Header />
      <main>
        <Hero />
        <Section title="About me" id="about">
          <div className="grid md:grid-cols-2 gap-6 md:gap-14">
            <p>
              I began my career building hospital software in Python. Over the
              next decade, I worked with factory planners, state agencies, and
              fraud investigators. Each team taught me something about how
              people use data to make decisions under pressure.
            </p>
            <p>
              At TMF Health, I design agents that help reviewers find and
              interpret policy. I focus on making each answer easy to verify,
              from the passages an agent retrieves to the decisions it hands
              back to a person.
            </p>
          </div>
        </Section>
        <Skills />
        <Experience />
        <Projects />
        <Section title="Education" id="education">
          <div className="flex gap-5">
            <GraduationCap size={34} className="shrink-0" />
            <div>
              <h3>Bachelor of Science in Computer Science Engineering</h3>
              <p>SRM Institute of Science and Technology</p>
              <div className="dates">Aug 2010 – May 2014</div>
            </div>
          </div>
        </Section>
        <Section title="Get in touch" id="contact">
          <p className="mb-6">
            Building an AI product or growing your engineering team? I’d love to
            hear what you’re working on.
          </p>
          <Socials labels />
        </Section>
      </main>
      <footer className="wrap flex justify-between">
        <span>© {new Date().getFullYear()} Rajeev Raj Neeli</span>
        <a href="#home" className="flex gap-2">
          Back to top <ArrowUp size={17} />
        </a>
      </footer>
    </>
  );
}
ReactDOM.createRoot(document.getElementById("root")).render(<App />);
