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
  personalProject,
  profile,
  projects,
  slogan,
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
              <p className="slogan">
                {slogan[0]} <span>{slogan[1]}</span>
              </p>
              {/* The face carries the second half: see WORDS in Eyes.tsx. */}
              <p>
                Front-end developer
                <span className="stack">, working with React.js and Next.js</span>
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
              </div>
            </div>
          </div>
        </section>

        <section className="work" id="work">
          <div className="wrap">
            <h2>Freelance projects</h2>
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
                  <p className="tech">{project.technologies}</p>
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
            <article className="project">
              <StoresDemo />
              <div className="project-text">
                <h3>{storesDashboard.name}</h3>
                <p className="kind">{storesDashboard.kind}</p>
                <p className="tech">{storesDashboard.technologies}</p>
                <ul className="points">
                  {storesDashboard.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                <p className="kind">
                  The panel is a small sketch of the language switch, not the
                  client&rsquo;s own screens. Try it.
                </p>
              </div>
            </article>
            <div className="split personal">
              <h2>Personal project</h2>
              <article className="project-text">
                <h3>{personalProject.name}</h3>
                <p className="tech">{personalProject.technologies}</p>
                <ul className="points">
                  {personalProject.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                <a className="link" href={personalProject.url} target="_blank" rel="noopener">
                  Read the code on GitHub
                </a>
              </article>
            </div>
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
                  <a href={`tel:${profile.phone.replaceAll(" ", "")}`}>
                    <strong>Phone</strong>
                    <span>{profile.phone}</span>
                  </a>
                </li>
                <li>
                  <div>
                    <strong>Location</strong>
                    <span>{profile.location}</span>
                  </div>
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
