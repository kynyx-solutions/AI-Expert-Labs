import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import { useLocation } from "react-router-dom";

import About from "./about";
import FloatingWhatsapp from "./floatingWhatsapp";
import { SeoOverrides, SiteDataProvider } from "./lib/site";
import { BlogIndex, BlogPost } from "./blog";
import Services from "./services";
import Portfolio from "./portfolio";
import Contact from "./contact";
import School from "./school";
import Consultation from "./consultation";
import Enroll from "./enroll";
import Academy from "./academy";
import Program from "./program";
import { ServicesShowcase, AgentDemo, Partners, AcademyTeaser, HelloGiniCard } from "./homeServices";
import { Navbar, Footer } from "./layout";
import { courses, curriculumHours } from "./data/courses";
import TrackPage from "./trackPage";
import { Privacy, Terms, NotFound } from "./legal";
import HelloGiniPage from "./hellogini";
import { CtaBand } from "./ui";

import { ArrowRight, Sparkles } from 'lucide-react';
import { motion, MotionConfig } from 'motion/react';

// --- Components ---

const Hero = () => {

  return (
    <>
      <section className="relative w-full min-h-[85vh] flex items-center justify-center pt-10 sm:pt-10 lg:pt-12 pb-6 overflow-hidden hero-futuristic-bg">

        {/* Background Effects */}
        <div className="absolute top-1/4 left-1/4 w-72 h-72 sm:w-96 sm:h-96 bg-blue-600/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-72 h-72 sm:w-96 sm:h-96 bg-orange-600/10 rounded-full blur-[120px]" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center relative z-10">

          {/* LEFT */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >

            <div className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-[10px] sm:text-xs font-bold uppercase tracking-widest mb-4">
              <Sparkles className="w-4 h-6" /> Leading the AI Revolution
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-white mb-6 leading-tight">
              Engineering <span className="text-orange-500">Intelligence</span> for the Future
            </h1>

            <p className="text-sm sm:text-base md:text-xl text-slate-300 mb-6 max-w-2xl">
              AIxperts Labs is a premier innovation hub specializing in enterprise AI strategy, automation, and workforce transformation.
            </p>

            <div className="flex flex-col sm:flex-row gap-6 sm:gap-6">

              <Link
                to="/services"
                className="bg-orange-600 text-white px-10 py-4 sm:px-10 sm:py-5 rounded-full font-bold text-base sm:text-lg hover:bg-orange-700 transition flex items-center justify-center gap-2"
              >
                Explore Solutions
                <ArrowRight className="w-5 h-5" />
              </Link>

              <Link
                to="/about"
                className="bg-white/5 border border-white/10 text-white px-8 py-4 sm:px-10 sm:py-5 rounded-full font-bold text-base sm:text-lg hover:bg-white/10 transition text-center"
              >
                Our Methodology
              </Link>

            </div>

            {/* STATS: real figures from the course data */}
            <div className="mt-8 flex flex-wrap items-center gap-8 border-t border-white/10 pt-6">

              <div>
                <p className="text-2xl sm:text-3xl font-bold text-white">{courses.length}</p>
                <p className="text-[10px] text-slate-400 uppercase">Programs</p>
              </div>

              <div className="hidden sm:block w-px h-6 bg-white/10"></div>

              <div>
                <p className="text-2xl sm:text-3xl font-bold text-white">{curriculumHours}</p>
                <p className="text-[10px] text-slate-400 uppercase">Curriculum hours</p>
              </div>

              <div className="hidden sm:block w-px h-6 bg-white/10"></div>

              <div>
                <p className="text-2xl sm:text-3xl font-bold text-white">4</p>
                <p className="text-[10px] text-slate-400 uppercase">Learning tracks</p>
              </div>

              <div className="hidden sm:block w-px h-6 bg-white/10"></div>

              <div>
                <p className="text-2xl sm:text-3xl font-bold text-white">1 day</p>
                <p className="text-[10px] text-slate-400 uppercase">Reply time</p>
              </div>

            </div>

          </motion.div>

          {/* RIGHT */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
          >

            <div className="mx-auto w-[90%] sm:w-[100%] lg:w-[90%] h-[550px] sm:h-[550px] lg:h-[650px] overflow-hidden rounded-[30px]">

             <video
  autoPlay
  loop
  muted
  playsInline
  className="w-125 max-h-[650px] object-cover"
>
  <source src="/video/aihero.mp4" type="video/mp4" />
</video>

            </div>

          </motion.div>

        </div>
      </section>

    </>
  );
};

// --- Main App ---

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return null;
};

const HomePage = () => (
  <>
    {/* Spacer under the transparent navbar; same fixed background as the hero, so it reads as one block */}
    <div data-hero className="pt-20 hero-futuristic-bg">
      <Hero />
    </div>
    <ServicesShowcase />
    <AgentDemo />
    <Partners />
    <AcademyTeaser />
    <HelloGiniCard />
    <CtaBand
      title="Tell us what you want to build."
      text="In a free 30-minute call we look at your problem and tell you honestly whether an agent, an integration or plain software is the right fix."
      primary={{ to: "/consultation", label: "Book a free call" }}
      secondary={{ to: "/services", label: "See our services" }}
    />
  </>
);

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
    <Router>
      <SiteDataProvider>
      <ScrollToTop />
      <SeoOverrides />
      <FloatingWhatsapp />  
      <div className="min-h-screen bg-white font-sans">
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/industries" element={<TrackPage id="industries" />} />
            <Route path="/corporate" element={<TrackPage id="corporate" />} />
            <Route path="/institute" element={<TrackPage id="institutes" />} />
            <Route path="/internships" element={<TrackPage id="internships" />} />
            <Route path="/school" element={<School />} />
            <Route path="/hellogini" element={<HelloGiniPage />} />

            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            {/* <Route path="/research" element={<Research />} /> */}
            <Route path="/consultation" element={<Consultation />} />
            <Route path="/enroll" element={<Enroll />} />
            <Route path="/academy" element={<Academy />} />
            <Route path="/academy/:slug" element={<Program />} />
            <Route path="/blog" element={<BlogIndex />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        
        <Footer />
      </div>
      </SiteDataProvider>
    </Router>
    </MotionConfig>
  );
}

