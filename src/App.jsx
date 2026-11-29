import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import DocumentMeta from "./components/DocumentMeta";
import Navbar from "./components/Navbar";
import LanguageSuggestion from "./components/LanguageSuggestion";
import ChatWidget from "./components/ChatWidget";
import { LocalizedNavigate } from "./components/LocalizedLink";
import Home from "./components/Home";
import ProjectsPage from "./pages/ProjectsPage";
import ExperiencePage from "./pages/ExperiencePage";
import SkillsPage from "./pages/SkillsPage";
import ContactPage from "./pages/ContactPage";
import NotFoundPage from "./pages/NotFoundPage";
import LangLayout from "./routing/LangLayout";

const basename = import.meta.env.BASE_URL.replace(/\/$/, "") || "";

/** Same pages for every language; LangLayout picks the language from the URL prefix. */
const pageRoutes = (
  <>
    <Route index element={<Home />} />
    <Route path="experience" element={<ExperiencePage />} />
    <Route path="skills" element={<SkillsPage />} />
    <Route path="projects" element={<ProjectsPage />} />
    <Route path="contact" element={<ContactPage />} />
    <Route path="work" element={<LocalizedNavigate to="/projects" replace />} />
    <Route path="about" element={<LocalizedNavigate to="/" replace />} />
    <Route path="*" element={<NotFoundPage />} />
  </>
);

export const AppShell = () => (
  <div className="min-h-screen w-full bg-surface">
    <DocumentMeta />
    <LanguageSuggestion />
    <Navbar />
    <Routes>
      <Route path="/es" element={<LangLayout lang="es" />}>
        {pageRoutes}
      </Route>
      <Route path="/" element={<LangLayout lang="en" />}>
        {pageRoutes}
      </Route>
    </Routes>
    <ChatWidget />
  </div>
);

const App = () => (
  <Router basename={basename}>
    <AppShell />
  </Router>
);

export default App;
