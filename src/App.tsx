import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useLocation } from "react-router-dom";

import FloatingWhatsapp from "./floatingWhatsapp";
import Assistant from "./assistant";
import { SeoOverrides, SiteDataProvider } from "./lib/site";
import { BlogIndex, BlogPost } from "./blog";
import Services from "./services";
import Contact from "./contact";
import Consultation from "./consultation";
import Enroll from "./enroll";
import Academy from "./academy";
import Program from "./program";
import { Navbar, Footer } from "./layout";
import TrackPage from "./trackPage";
import { Privacy, Terms, NotFound } from "./legal";
import HelloGiniPage from "./hellogini";
import HomeV2 from "./v2/home";
import { CapabilitiesIndex, CapabilityPage } from "./v2/capabilities";
import { WorkIndex, CaseStudyPage } from "./v2/work";
import LabPage from "./v2/lab";
import AboutV2 from "./v2/about";

import { MotionConfig } from 'motion/react';

// --- Main App ---

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return null;
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
    <Router>
      <SiteDataProvider>
      <ScrollToTop />
      <SeoOverrides />
      <FloatingWhatsapp />
      <Assistant />  
      <div className="min-h-screen bg-white font-sans">
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<HomeV2 />} />
            <Route path="/capabilities" element={<CapabilitiesIndex />} />
            <Route path="/capabilities/:slug" element={<CapabilityPage />} />
            <Route path="/about" element={<AboutV2 />} />
            <Route path="/services" element={<Services />} />
            <Route path="/work" element={<WorkIndex />} />
            <Route path="/work/:slug" element={<CaseStudyPage />} />
            <Route path="/portfolio" element={<Navigate to="/work" replace />} />
            <Route path="/lab" element={<LabPage />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/industries" element={<TrackPage id="industries" />} />
            <Route path="/corporate" element={<TrackPage id="corporate" />} />
            <Route path="/institute" element={<TrackPage id="institutes" />} />
            <Route path="/internships" element={<TrackPage id="internships" />} />
            <Route path="/school" element={<Navigate to="/institute" replace />} />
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

