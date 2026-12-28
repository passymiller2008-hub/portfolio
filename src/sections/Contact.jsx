import { useState } from "react";
import { ArrowUpRight, Mail } from "lucide-react";

export const Contact = ({ config }) => {
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [inquiryMode, setInquiryMode] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setSubmitting(true);
    setStatus("");
    try {
      const response = await fetch(inquiryMode ? "/api/inquiries" : "/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(Object.fromEntries(data.entries())),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Your submission could not be sent.");
      form.reset();
      setStatus("Received. Your submission has been securely recorded.");
    } catch (caught) {
      setStatus(caught.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer id="contact" className="relative py-20 md:py-28 overflow-hidden">
      <div className="container mx-auto px-6">
        <div className="grid lg:grid-cols-[1fr_.8fr] gap-12 lg:gap-20">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-primary">Start a conversation</p>
            <h2 className="mt-5 max-w-xl text-5xl sm:text-6xl font-bold leading-[.95] tracking-tight">
              Have an idea?
              <span className="block font-serif italic font-normal text-primary">Let’s make it real.</span>
            </h2>
            <a href={`mailto:${config.email}`} className="mt-8 inline-flex items-center gap-3 text-lg text-secondary-foreground hover:text-primary">
            <Mail size={18} /> {config.email}
            </a>
          </div>

          <div className="mb-5 flex rounded-xl border border-white/10 p-1" aria-label="Submission type">
            <button type="button" onClick={() => { setInquiryMode(false); setStatus(""); }} className={`flex-1 rounded-lg px-3 py-2 text-xs ${!inquiryMode ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>General message</button>
            <button type="button" onClick={() => { setInquiryMode(true); setStatus(""); }} className={`flex-1 rounded-lg px-3 py-2 text-xs ${inquiryMode ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>Project inquiry</button>
          </div>
          <form className="space-y-5" onSubmit={handleSubmit}>
            <input type="text" name="website" tabIndex="-1" autoComplete="off" aria-hidden="true" className="hidden" />
            <div>
              <label htmlFor="name" className="mb-2 block text-xs text-muted-foreground">Name</label>
              <input id="name" name="name" required autoComplete="name" className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm outline-none transition focus:border-primary/60" />
            </div>
            <div>
              <label htmlFor="email" className="mb-2 block text-xs text-muted-foreground">Email</label>
              <input id="email" name="email" type="email" required autoComplete="email" className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm outline-none transition focus:border-primary/60" />
            </div>
            {!inquiryMode ? (
              <div>
                <label htmlFor="subject" className="mb-2 block text-xs text-muted-foreground">Subject</label>
                <input id="subject" name="subject" className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm outline-none transition focus:border-primary/60" />
              </div>
            ) : (
              <>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="organization" className="mb-2 block text-xs text-muted-foreground">Organization</label>
                    <input id="organization" name="organization" className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm outline-none transition focus:border-primary/60" />
                  </div>
                  <div>
                    <label htmlFor="projectType" className="mb-2 block text-xs text-muted-foreground">Project type</label>
                    <select id="projectType" name="projectType" required className="w-full rounded-xl border border-white/10 bg-card px-4 py-3 text-sm outline-none transition focus:border-primary/60">
                      <option value="">Select type</option>
                      <option>Custom website</option>
                      <option>Frontend engineering</option>
                      <option>Full-stack application</option>
                      <option>Interactive experience</option>
                    </select>
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="budget" className="mb-2 block text-xs text-muted-foreground">Budget</label>
                    <input id="budget" name="budget" className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm outline-none transition focus:border-primary/60" />
                  </div>
                  <div>
                    <label htmlFor="preferredContact" className="mb-2 block text-xs text-muted-foreground">Preferred contact</label>
                    <select id="preferredContact" name="preferredContact" className="w-full rounded-xl border border-white/10 bg-card px-4 py-3 text-sm outline-none transition focus:border-primary/60">
                      <option value="email">Email</option>
                      <option value="phone">Phone</option>
                    </select>
                  </div>
                </div>
              </>
            )}
            <div>
              <label htmlFor="message" className="mb-2 block text-xs text-muted-foreground">{inquiryMode ? "Project description" : "Message"}</label>
              <textarea id="message" name={inquiryMode ? "description" : "message"} required rows="5" className="w-full resize-none rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm outline-none transition focus:border-primary/60" />
            </div>
            <button type="submit" disabled={submitting} className="group inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground transition hover:-translate-y-0.5 disabled:opacity-60">
              {submitting ? "Sending..." : "Send securely"} <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
            </button>
            {status ? <p role="status" className="text-sm text-muted-foreground">{status}</p> : null}
          </form>
        </div>

        <div className="mt-16 flex flex-col gap-6 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} {config.name}</p>
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-5 text-sm text-muted-foreground">
            <a href="#about" className="hover:text-primary">About</a>
            <a href="#skills" className="hover:text-primary">Skills</a>
            <a href="#projects" className="hover:text-primary">Projects</a>
            <a href="#" className="hover:text-primary">Back to top</a>
          </nav>
        </div>
      </div>
    </footer>
  );
};

export default Contact;