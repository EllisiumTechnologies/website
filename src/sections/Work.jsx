import img1 from "../assets/project1img1.png";
import img2 from "../assets/project2img1.png";
import img3 from "../assets/project-amanfx.png";
import img4 from "../assets/project-dottodesign.png";
import img5 from "../assets/project-chetrikarayz.png";
import img6 from "../assets/project-vachi.png";
import img7 from "../assets/project3img1.png";
import img8 from "../assets/project-harah.png";

const PROJECTS = [
  {
    number: "01",
    name: "One Earth Properties",
    category: "Real Estate & Land Development",
    description:
      "A Pune-based real estate developer specializing in nature-integrated farmhouse plots and second-home developments including Breezy Heights and Wondertown.",
    image: img1,
    url: "https://oneearthproperties.co.in/",
  },
  {
    number: "02",
    name: "Aurémont Developers",
    category: "Luxury Real Estate",
    description:
      "A design-driven luxury real estate brand focused on architectural restraint, timeless craftsmanship, and curated residential developments.",
    image: img2,
    url: "https://www.auremontdevelopers.com/",
  },
  {
    number: "03",
    name: "AmanFX Media",
    category: "SaaS & Digital Commerce",
    description:
      "An independent post-production store offering After Effects plugins, motion graphics presets, and high-resolution sound effect libraries built for working editors.",
    image: img3,
    url: "https://www.amanfxmedia.com/",
  },
  {
    number: "04",
    name: "DotToDesign",
    category: "Creative & Brand Studio",
    description:
      "A global brand studio delivering strategy, engineered visual identities, web experiences, and scalable design systems for startups and brands.",
    image: img4,
    url: "https://www.dot-todesign.com/",
  },
  {
    number: "05",
    name: "Chetrika Rayz",
    category: "IoT & Power Grid Engineering",
    description:
      "Indigenous hardware and cloud software for power utilities featuring automated phase swapping, real-time transformer telemetry, and predictive grid analytics.",
    image: img5,
    url: "https://www.chetrikarayz.in/",
  },
  {
    number: "06",
    name: "Vachi",
    category: "AI & Speech-to-Text",
    description:
      "A railway communication transcription platform built for Ajmer Division Railways to record, transcribe, and review loco pilot calls through role-based station dashboards.",
    image: img6,
    url: "https://vachi.ethirealtechnologies.in/",
  },
  {
    number: "07",
    name: "LearnKins",
    category: "Interactive Learning Platform",
    description:
      "A gamified educational platform combining subjects, flashcards, games, and quizzes into an engaging learning experience for young students.",
    image: img7,
    url: "https://learnkins.com/",
  },
  {
    number: "08",
    name: "Harah",
    category: "Fashion & E-Commerce",
    description:
      "An independent Rajasthan-based unisex streetwear label focused on polyester-free cotton and linen apparel with an editorial storefront and order tracking.",
    image: img8,
    url: "https://harah.in/",
  },
];

function ProjectCard({ project, featured = false }) {
  return (
    <article
      className={`overflow-hidden rounded-2xl border border-[#1a0a14]/10 bg-white ${
        featured ? "lg:col-span-2 lg:grid lg:grid-cols-[1.25fr_0.75fr]" : ""
      }`}
    >
      <div
        className={`relative overflow-hidden bg-[#eee8e8] ${
          featured
            ? "aspect-[4/3] lg:aspect-auto lg:min-h-[450px]"
            : "aspect-[16/10]"
        }`}
      >
        <img
          src={project.image}
          alt={`${project.name} website preview`}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-[#1a0a14]">
          Project {project.number}
        </span>
      </div>

      <div
        className={`flex flex-col justify-between p-5 md:p-7 ${
          featured ? "lg:min-h-[450px] lg:p-10" : ""
        }`}
      >
        <div>
          <p className="mb-3 text-[10px] uppercase tracking-[0.22em] text-[#d4607a]">
            {project.category}
          </p>
          <h3
            className={`mb-3 leading-[0.95] text-[#1a0a14] ${
              featured
                ? "text-4xl md:text-5xl lg:text-6xl"
                : "text-3xl md:text-4xl"
            }`}
            style={{ fontFamily: "Compacta" }}
          >
            {project.name}
          </h3>
          <p className="max-w-lg text-sm leading-6 text-[#1a0a14]/65">
            {project.description}
          </p>
        </div>

        {project.url ? (
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex w-fit items-center gap-3 border-b border-[#1a0a14]/30 pb-2 text-xs uppercase tracking-[0.16em] text-[#1a0a14] transition-colors hover:border-[#d4607a] hover:text-[#d4607a]"
          >
            Visit project
            <span aria-hidden="true">↗</span>
          </a>
        ) : null}
      </div>
    </article>
  );
}

export default function Work() {
  return (
    <section
      id="work"
      className="w-full bg-[#f7f4f2] px-5 py-20 text-[#1a0a14] md:px-12 md:py-28"
    >
      <div className="mx-auto max-w-7xl">
        <header className="mb-10 flex flex-col gap-6 border-b border-[#1a0a14]/15 pb-8 md:mb-14 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-4 text-[10px] uppercase tracking-[0.24em] text-[#d4607a]">
              Selected projects &amp; initiatives
            </p>
            <h2
              className="text-6xl leading-[0.82] md:text-8xl"
              style={{ fontFamily: "Compacta" }}
            >
              MADE WITH
              <br />
              <span className="text-[#d4607a]">INTENTION.</span>
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-6 text-[#1a0a14]/65">
            A selection of client solutions and proprietary initiatives—spanning AI
            transcription, commerce platforms, IoT kits and hardware services.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {PROJECTS.map((project, index) => (
            <ProjectCard
              key={project.number}
              project={project}
              featured={index === 0}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
