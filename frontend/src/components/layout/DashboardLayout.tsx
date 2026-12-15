import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from '../common/Navbar';
import { Sidebar } from '../common/Sidebar';
import { GlobalAiAssistant } from '../ai/GlobalAiAssistant';
import { useAiContext } from '../../contexts/AiContext';

const GUIDE_WORKSPACE_PREFIXES = [
  '/student/aptitude/guide',
  '/student/aptitude/unit-1',
  '/student/aptitude/unit-2',
  '/student/aptitude/unit-3',
  '/student/aptitude/unit-4',
  '/student/aptitude/unit-5',
  '/student/aptitude/logical',
  '/student/aptitude/quantitative',
  '/student/aptitude/data-interpretation',
  '/student/aptitude/puzzles',
  '/student/aptitude/verbal',
  '/student/aptitude/learn',
  '/student/aptitude/explain',
];

export const DashboardLayout: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNavbarHidden, setIsNavbarHidden] = useState(false);
  const location = useLocation();
  const { setPageContext } = useAiContext();
  const lastScrollMapRef = useRef<WeakMap<EventTarget, number>>(new WeakMap());
  const lastToggleAtRef = useRef<number>(0);

  const isGuideWorkspace = GUIDE_WORKSPACE_PREFIXES.some((prefix) =>
    location.pathname.startsWith(prefix)
  );

  // Automatically close mobile menu, reset header visibility when route changes & reset context outside study routes
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsNavbarHidden(false);
    lastScrollMapRef.current = new WeakMap();
    if (
      !location.pathname.includes('/aptitude/') &&
      !location.pathname.includes('/practice') &&
      !location.pathname.includes('/coding-prep') &&
      !location.pathname.includes('/placement-training')
    ) {
      setPageContext(null);
    }
  }, [location.pathname, setPageContext]);

  useEffect(() => {
    if (isMobileMenuOpen) {
      setIsNavbarHidden(false);
    }
  }, [isMobileMenuOpen]);

  // Capture scroll events from both <main> and full-height inner scroll panes (e.g. Study Guide article)
  const handleScrollCapture = useCallback((e: React.UIEvent<HTMLElement>) => {
    const target = e.target as HTMLElement | null;
    if (!target || typeof target.scrollTop !== 'number') return;

    // Ignore horizontal or tiny nested boxes/tables so normal inner scrollers don't hide the navbar
    if (target.clientHeight < 260 || target.scrollHeight - target.clientHeight < 60) {
      return;
    }

    const currentTop = target.scrollTop;
    const prevTop = lastScrollMapRef.current.get(target) ?? 0;
    lastScrollMapRef.current.set(target, currentTop);

    const delta = currentTop - prevTop;
    const now = performance.now();

    if (currentTop <= 18) {
      setIsNavbarHidden((prev) => {
        if (prev) lastToggleAtRef.current = now;
        return false;
      });
      return;
    }

    // Cooldown prevents layout resize feedback when collapsing the 64px header near scroll bounds
    if (now - lastToggleAtRef.current < 360) return;

    if (delta > 8 && currentTop > 44) {
      setIsNavbarHidden((prev) => {
        if (!prev) lastToggleAtRef.current = now;
        return true;
      });
    } else if (delta < -8) {
      setIsNavbarHidden((prev) => {
        if (prev) lastToggleAtRef.current = now;
        return false;
      });
    }
  }, []);

  const hideFloatingOnTutorPage = location.pathname.startsWith('/student/ai-tutor');

  return (
    <div className="h-screen overflow-hidden bg-gradient-to-br from-[#f0f7ff] via-[#e8f3fe] to-[#f5f9ff] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-200 max-w-full overflow-x-hidden">
      <div
        className={`overflow-hidden flex-shrink-0 z-40 transition-[height,opacity] duration-300 ease-out ${
          isNavbarHidden ? 'h-0 opacity-0 pointer-events-none' : 'h-16 opacity-100'
        }`}
      >
        <Navbar
          isHidden={isNavbarHidden}
          onToggleMobileMenu={() => setIsMobileMenuOpen((prev) => !prev)}
          isMobileMenuOpen={isMobileMenuOpen}
        />
      </div>

      <div className="flex-1 min-h-0 flex overflow-hidden relative">
        <Sidebar
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
        />
        <main
          onScrollCapture={handleScrollCapture}
          className={`flex-1 min-h-0 min-w-0 w-full max-w-full overflow-x-hidden ${
            isGuideWorkspace
              ? 'p-0 overflow-hidden flex flex-col'
              : 'p-3.5 sm:p-6 lg:p-8 overflow-y-auto'
          }`}
        >
          <div
            key={location.pathname}
            className={`animate-inside-out w-full min-w-0 ${
              isGuideWorkspace ? 'flex-1 min-h-0 flex flex-col' : ''
            }`}
          >
            <Outlet />
          </div>
        </main>
      </div>
      {!hideFloatingOnTutorPage && <GlobalAiAssistant />}
    </div>
  );
};

