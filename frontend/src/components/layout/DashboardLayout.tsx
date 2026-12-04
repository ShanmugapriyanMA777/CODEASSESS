import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from '../common/Navbar';
import { Sidebar } from '../common/Sidebar';
import { GlobalAiAssistant } from '../ai/GlobalAiAssistant';
import { useAiContext } from '../../contexts/AiContext';

export const DashboardLayout: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { setPageContext } = useAiContext();

  // Automatically close mobile menu when route changes & reset context outside study routes
  useEffect(() => {
    setIsMobileMenuOpen(false);
    if (
      !location.pathname.includes('/aptitude/') &&
      !location.pathname.includes('/practice') &&
      !location.pathname.includes('/placement-prep') &&
      !location.pathname.includes('/placement-training')
    ) {
      setPageContext(null);
    }
  }, [location.pathname, setPageContext]);

  const hideFloatingOnTutorPage = location.pathname.startsWith('/student/ai-tutor');

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0f7ff] via-[#e8f3fe] to-[#f5f9ff] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-200 max-w-full overflow-x-hidden">
      <Navbar
        onToggleMobileMenu={() => setIsMobileMenuOpen((prev) => !prev)}
        isMobileMenuOpen={isMobileMenuOpen}
      />
      <div className="flex-1 flex overflow-hidden relative">
        <Sidebar
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
        />
        <main className="flex-1 p-3.5 sm:p-6 lg:p-8 overflow-y-auto max-h-[calc(100vh-4rem)] w-full max-w-full overflow-x-hidden">
          <div key={location.pathname} className="animate-inside-out">
            <Outlet />
          </div>
        </main>
      </div>
      {!hideFloatingOnTutorPage && <GlobalAiAssistant />}
    </div>
  );
};

