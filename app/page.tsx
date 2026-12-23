import { Fragment } from "react";
import Image from "next/image";
import ContactForm from "./components/ContactForm";
import DegreeNote from "./components/DegreeNote";
import EyelidReveal from "./components/EyelidReveal";
import Nav from "./components/Nav";
import SkillsIris from "./components/SkillsIris";
import StoresDemo from "./components/StoresDemo";
import Eyes from "./components/eyes/Eyes";
import {
  experience,
  profile,
  projects,
  storesDashboard,
  summary,
} from "./content";

const words = summary.split(" ");

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <header className="hero" id="home">
          <Eyes />
          <div className="hero-text">
            <h1>
              {profile.name.split(" ").map((word, i) => (
                <Fragment key={word}>
                  {i > 0 && " "}
                  <span>{word}</span>
                </Fragment>
              ))}
            </h1>
            <div className="hero-side">
              <p>
                Front-end developer in Cairo. I build interfaces that look back,
                with React.js and Next.js.
              </p>
              <div className="actions">
                <a className="button" href="#work">
                  See the work
                </a>
                <a className="link" href={profile.resume} target="_blank" rel="noopener">
                  Read my resume
                </a>
              </div>
            </div>
          </div>
        </header>

        <section className="paper experience" id="experience">
          <div className="wrap">
            <h2>
              I make a heavy ERP system feel light for the people who use it all
              day.
            </h2>
            <div className="split">
              <div className="role">
                <h3>{experience.company}</h3>
                <p>{experience.title}</p>
                <p>{experience.period}</p>
              </div>
              <div className="prose">
                <ul className="points">
                  {experience.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                <div>
                  <h4>Practical experience gained</h4>
                  <ul className="points">
                    {experience.gained.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="work" id="work">
          <div className="wrap">
            <h2>Freelance projects</h2>
            <article className="project">
              <StoresDemo />
              <div className="project-text">
                <h3>{storesDashboard.name}</h3>
                <p className="kind">{storesDashboard.kind}</p>
                <ul className="points">
                  {storesDashboard.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                <p className="kind">{storesDashboard.technologies}</p>
                <p className="kind">
                  The panel is a small sketch of the language switch, not the
                  client&rsquo;s own screens. Try it.
                </p>
              </div>
            </article>
            {projects.map((project) => (
              <article className="project" key={project.name}>
                <a
                  className="project-image"
                  href={project.url}
                  target="_blank"
                  rel="noopener"
                  aria-label={`Visit ${project.domain}`}
                >
                  <EyelidReveal>
                    <Image
                      src={project.image}
                      alt={`Home page of ${project.domain}`}
                      sizes="(max-width: 900px) 100vw, 62vw"
                      placeholder="blur"
                    />
                  </EyelidReveal>
                </a>
                <div className="project-text">
                  <h3>{project.name}</h3>
                  <p className="kind">{project.kind}</p>
                  <ul className="points">
                    {project.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                  <a className="link" href={project.url} target="_blank" rel="noopener">
                    {project.domain}
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="paper" id="skills">
          <div className="wrap">
            <h2>What I work with</h2>
            <SkillsIris />
          </div>
        </section>

        <section className="about" id="about">
          <div className="wrap">
            <h2>I studied accounting. It shows in the details.</h2>
            <p className="statement">
              {words.map((word, i) => (
                <span
                  key={i}
                  style={{ "--at": i / words.length } as React.CSSProperties}
                >
                  {word}{" "}
                </span>
              ))}
            </p>
            <div className="about-facts">
              <DegreeNote />
              <ul className="languages">
                <li>
                  <span lang="ar" dir="rtl">
                    العربية
                  </span>
                  <p>Arabic, native</p>
                </li>
                <li>
                  <span>English</span>
                  <p>Proficient in speaking and writing</p>
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section className="contact" id="contact">
          <div className="wrap contact-grid">
            <div>
              <h2>Let&rsquo;s talk.</h2>
              <ul className="contact-links">
                <li>
                  <a href={`mailto:${profile.email}`}>
                    <strong>Email</strong>
                    <span>{profile.email}</span>
                  </a>
                </li>
                <li>
                  <a href={profile.linkedin} target="_blank" rel="noopener">
                    <strong>LinkedIn</strong>
                    <span>ahmed-ali-254813240</span>
                  </a>
                </li>
                <li>
                  <a href={profile.github} target="_blank" rel="noopener">
                    <strong>GitHub</strong>
                    <span>ahmedalix134</span>
                  </a>
                </li>
              </ul>
            </div>
            <ContactForm />
          </div>
        </section>
      </main>
    </>
  );
}
