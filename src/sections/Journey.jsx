export const Journey = ({ experience }) => (
  <section className="relative py-20 md:py-28" aria-labelledby="journey-heading">
    <div className="container mx-auto px-6">
      <div className="grid lg:grid-cols-[.55fr_1.45fr] gap-10 lg:gap-16">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-primary">The journey</p>
          <h2 id="journey-heading" className="mt-5 text-4xl sm:text-5xl font-bold tracking-tight">
            A practice of
            <span className="block font-serif italic font-normal text-primary">continuous making.</span>
          </h2>
        </div>

        <ol className="grid md:grid-cols-3 border-t border-white/10 md:border-t-0 md:border-l md:border-white/10">
          {experience.map((item, index) => {
            return (
              <li key={item.label} className="relative border-b border-white/10 px-0 py-7 md:border-b-0 md:border-r md:px-7 md:py-0 last:border-r-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{String(index + 1).padStart(2, "0")}</span>
                </div>
                <p className="mt-10 text-[10px] uppercase tracking-[0.22em] text-primary">{item.label}</p>
                <h3 className="mt-3 text-lg font-semibold text-secondary-foreground">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  </section>
);

export default Journey;
