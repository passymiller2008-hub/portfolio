import { Code2, Database, Palette, Wrench, Layers3 } from "lucide-react";

const icons = [Code2, Database, Layers3, Wrench, Palette];

export const Expertise = ({ skills, services }) => (
  <>
    <section id="skills" className="relative py-20 md:py-28">
      <div className="container mx-auto px-6">
        <div className="flex items-center gap-3 mb-12">
          <span className="w-8 h-px bg-primary" />
          <span className="text-xs uppercase tracking-[0.25em] font-medium text-primary">Capabilities</span>
          <span className="text-xs text-muted-foreground">/ 02</span>
        </div>
        <div className="grid lg:grid-cols-[.65fr_1.35fr] gap-10 lg:gap-16">
          <div>
            <h2 className="text-4xl sm:text-5xl font-bold tracking-tight">Tools for building
              <span className="block font-serif italic font-normal text-primary">with purpose.</span>
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10">
            {skills.map((group, index) => {
              const Icon = icons[index % icons.length];
              return (
                <article key={group.category} className="bg-background p-6 md:p-8">
                  <Icon className="mb-5 text-primary" size={20} aria-hidden="true" />
                  <h3 className="text-sm font-semibold text-secondary-foreground">{group.category}</h3>
                  <p className="mt-4 text-sm leading-7 text-muted-foreground">{group.items.join(" · ")}</p>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>

    <section className="relative py-20 md:py-28 border-y border-white/[0.06]">
      <div className="container mx-auto px-6">
        <div className="mb-12 max-w-2xl">
          <p className="text-xs uppercase tracking-[0.25em] text-primary">What I can build</p>
          <h2 className="mt-4 text-4xl sm:text-5xl font-bold tracking-tight">From idea to
            <span className="font-serif italic font-normal text-primary"> useful product.</span>
          </h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {services.map((service, index) => (
            <article key={service.title} className="group min-h-56 rounded-2xl border border-white/10 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40">
              <span className="text-xs text-primary">{String(index + 1).padStart(2, "0")}</span>
              <h3 className="mt-10 text-lg font-semibold text-secondary-foreground">{service.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{service.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  </>
);

export default Expertise;
