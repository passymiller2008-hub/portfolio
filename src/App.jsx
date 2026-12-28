import { useEffect, useState } from 'react';
import Navbar from '@/layout/Navbar';
import Hero from  '@/sections/Hero';
import About from '@/sections/About';
import Projects from '@/sections/Projects';
import Contact from '@/sections/Contact';
import Expertise from '@/sections/Expertise';
import Journey from '@/sections/Journey';
import AdminApp from '@/admin/AdminApp';
import { siteConfig as staticSiteConfig, focusAreas as staticFocusAreas, skills as staticSkills, projects as staticProjects, services as staticServices, experience as staticExperience } from '@/config/site';

function App() {
  const [content, setContent] = useState({
    siteConfig: staticSiteConfig,
    focusAreas: staticFocusAreas,
    skills: staticSkills,
    projects: staticProjects,
    services: staticServices,
    experience: staticExperience,
  });

  useEffect(() => {
    if (window.location.pathname.startsWith("/admin")) return;
    fetch("/api/content", { credentials: "same-origin" })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => {
        if (!data?.content) return;
        const remote = data.content;
        const profile = remote.profile && typeof remote.profile === "object" && !Array.isArray(remote.profile)
          ? remote.profile
          : {};
        setContent({
          siteConfig: {
            ...staticSiteConfig,
            ...profile,
            roles: Array.isArray(profile.roles) && profile.roles.length
              ? profile.roles
              : staticSiteConfig.roles,
            socials: Array.isArray(profile.socials)
              ? profile.socials
              : staticSiteConfig.socials,
          },
          focusAreas: Array.isArray(remote.focusAreas) ? remote.focusAreas : staticFocusAreas,
          skills: Array.isArray(remote.skills) ? remote.skills : staticSkills,
          projects: Array.isArray(remote.projects) ? remote.projects : staticProjects,
          services: Array.isArray(remote.services) ? remote.services : staticServices,
          experience: Array.isArray(remote.experience) ? remote.experience : staticExperience,
        });
      })
      .catch((error) => {
        console.error("Unable to load remote portfolio content; using local fallback.", error);
      });
  }, []);

  if (window.location.pathname.startsWith("/admin")) {
    return <AdminApp />;
  }

  return (
    <div className="min-h-screen overflow-x-hidden">
      <Navbar shortName={content.siteConfig.shortName} />
      <main>
        <Hero config={content.siteConfig} />
        <About config={content.siteConfig} focusAreas={content.focusAreas} />
        <Expertise skills={content.skills} services={content.services} />
        <Journey experience={content.experience} />
        <Projects projects={content.projects} />
        <Contact config={content.siteConfig} />
      </main>
    </div>
  );
}

export default App;