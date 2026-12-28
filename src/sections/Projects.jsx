
import { ArrowUpRight, ExternalLink } from "lucide-react";

export const Projects = ({ projects }) => {
  const visibleProjects = projects.filter((project) => project.published !== false);

  return (
    <section
      id="projects"
      className="relative py-20 md:py-28 overflow-hidden"
    >
      <div className="container mx-auto px-6 relative z-10">

        {/* Section heading */}
        <div className="flex items-center gap-3 mb-12 md:mb-16">
          <span className="w-8 h-px bg-primary" />

          <span className="text-xs md:text-sm uppercase tracking-[0.25em] font-medium text-primary">
            Selected Work
          </span>

          <span className="text-xs text-muted-foreground ml-2">
            / 04
          </span>
        </div>

        {/* Introduction */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-secondary-foreground">
              Ideas brought
              <span className="block font-serif italic font-normal text-primary">
                to life.
              </span>
            </h2>

            <p className="mt-5 text-sm md:text-base text-muted-foreground leading-relaxed max-w-xl">
              A collection of things I've imagined, designed and built.
              Each project represents an opportunity to explore ideas,
              solve problems and create meaningful digital experiences.
            </p>
          </div>

          <span className="text-xs text-muted-foreground tracking-wider uppercase">
            {visibleProjects.length} Projects
          </span>
        </div>

        {/* Projects grid */}
        <div className="grid md:grid-cols-2 gap-5 md:gap-6">

          {visibleProjects.map((project, index) => (
            <article
              key={project.title}
              className={`group flex min-h-full flex-col rounded-2xl overflow-hidden border border-white/10 bg-white/[0.02] hover:border-primary/40 transition-all duration-500 ${index === 0 ? "md:col-span-2" : ""}`}
            >
              <div className={`relative overflow-hidden ${index === 0 ? "aspect-[16/8] md:aspect-[16/7]" : "aspect-[16/10]"}`} style={{ background: index === 0 ? "radial-gradient(circle at 75% 30%, rgba(32,178,166,.22), transparent 28%), linear-gradient(135deg, #172125, #0d1215)" : index === 1 ? "linear-gradient(145deg, #20272b 0%, #10171a 70%)" : "radial-gradient(circle at 30% 70%, rgba(245,166,35,.16), transparent 30%), linear-gradient(145deg, #171f22, #0f1418)" }}>
                {project.imageUrl ? (
                  <img src={project.imageUrl} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                ) : (
                  <div className="absolute inset-0 opacity-25" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.08) 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
                )}
                <div className="absolute inset-x-5 bottom-[-12%] top-[18%] rounded-t-[1.5rem] border border-white/10 bg-black/30 p-5 md:p-8 transition-transform duration-700 group-hover:-translate-y-2">
                  <p className="text-[10px] uppercase tracking-[0.28em] text-primary">{project.category}</p>
                  <p className={`mt-4 max-w-xl font-serif font-normal leading-[.9] text-secondary-foreground ${index === 0 ? "text-5xl md:text-7xl" : "text-4xl"}`}>{project.title}</p>
                  <div className="mt-5 h-px w-16 bg-primary" />
                </div>
                <span className="absolute right-5 top-5 text-xs tracking-[0.2em] text-white/50">{String(index + 1).padStart(2, "0")}</span>
              </div>

              {/* Project details */}
              <div className="flex flex-1 flex-col p-5 space-y-4">

                <div className="flex items-center justify-between gap-3">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-primary font-semibold">
                    {project.category}
                  </span>

                  <ExternalLink
                    size={15}
                    className="text-muted-foreground group-hover:text-primary transition-colors"
                  />
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-secondary-foreground group-hover:text-primary transition-colors">
                    {project.title}
                  </h3>

                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                    {project.description}
                  </p>
                  <p className="mt-3 text-xs text-primary/80">
                    Role · {project.role}
                  </p>
                </div>

                {/* Technologies */}
                <div className="flex flex-wrap gap-2 pt-2">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="text-[10px] px-2.5 py-1 rounded-full border border-white/10 text-muted-foreground"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                  {project.liveUrl ? (
                    <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-xs font-medium text-secondary-foreground hover:text-primary">
                      View live project <ArrowUpRight size={16} />
                    </a>
                  ) : (
                    <span className="text-xs text-muted-foreground">Live link to be added</span>
                  )}
                  {project.sourceUrl ? (
                    <a href={project.sourceUrl} target="_blank" rel="noopener noreferrer" aria-label={`View ${project.title} source code`} className="text-muted-foreground hover:text-primary">
                      <ExternalLink size={16} />
                    </a>
                  ) : null}
                </div>

              </div>
            </article>
          ))}

        </div>
      </div>
    </section>
  );
};

export default Projects;
