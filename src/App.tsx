import { useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { scrollToContactSection } from './components/layout/Header';
import { SiteLayout } from './components/layout/SiteLayout';
import { ContactSection } from './features/contact-form/ContactSection';
import { PrivacyModal } from './features/contact-form/PrivacyModal';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProjectPage } from './pages/ProjectPage';

function ScrollManager() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash === '#contacto') {
      const frame = window.requestAnimationFrame(() => {
        scrollToContactSection();
      });
      return () => window.cancelAnimationFrame(frame);
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    return undefined;
  }, [location.pathname, location.hash]);

  return null;
}

export function App() {
  const [isFooterPrivacyOpen, setIsFooterPrivacyOpen] = useState(false);

  return (
    <SiteLayout onOpenPrivacy={() => setIsFooterPrivacyOpen(true)}>
      <ScrollManager />
      <Routes>
        <Route
          path="/"
          element={<HomePage contactSection={<ContactSection />} />}
        />
        <Route
          path="/vista-alta-i"
          element={<ProjectPage projectId="vista-alta-i" />}
        />
        <Route
          path="/vista-alta-el-peral"
          element={<ProjectPage projectId="vista-alta-el-peral" />}
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <PrivacyModal
        isOpen={isFooterPrivacyOpen}
        onClose={() => setIsFooterPrivacyOpen(false)}
      />
    </SiteLayout>
  );
}

export default App;
