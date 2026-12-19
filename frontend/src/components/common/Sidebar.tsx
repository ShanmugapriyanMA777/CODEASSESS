import React, { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  LayoutDashboard,
  Code2,
  FileCheck2,
  Users,
  Layers,
  Award,
  BarChart3,
  FileText,
  ShieldAlert,
  Send,
  History,
  UserCheck,
  X,
  Star,
  Brain,
  GraduationCap,
  Sparkles,
} from 'lucide-react';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen = false, onClose }) => {
  const { isAdmin } = useAuth();

  // Close sidebar on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && onClose) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const adminNav = [
    { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'AI & Knowledge Base', path: '/admin/ai-management', icon: Sparkles },
    { label: 'Placement Training', path: '/admin/placement-training', icon: GraduationCap },
    { label: 'Aptitude Bank', path: '/admin/aptitude', icon: Brain },
    { label: 'Coding Bank', path: '/admin/questions', icon: Code2 },
    { label: 'Assessments', path: '/admin/assessments', icon: FileCheck2 },
    { label: 'Students', path: '/admin/students', icon: Users },
    { label: 'Batches / Classes', path: '/admin/batches', icon: Layers },
    { label: 'Results & Rankings', path: '/admin/results', icon: Award },
    { label: 'Submissions Feed', path: '/admin/submissions', icon: History },
    { label: 'Reports & Mark Sheets', path: '/admin/reports', icon: FileText },
    { label: 'Training Feedback', path: '/admin/feedback', icon: Star },
    { label: 'Audit Trail', path: '/admin/audit-logs', icon: ShieldAlert },
  ];

  const studentNav = [
    { label: 'Dashboard', path: '/student/dashboard', icon: LayoutDashboard },
    { label: 'Aptitude Academy', path: '/student/aptitude', icon: Brain },
    { label: 'Coding Arena', path: '/student/practice', icon: Code2 },
    { label: 'DSA & Coding Prep', path: '/student/coding-prep', icon: Layers },
    { label: 'Assessments', path: '/student/assessments', icon: FileCheck2 },
    { label: 'Placement Training', path: '/student/placement-training', icon: GraduationCap },
    { label: 'Analytics & Insights', path: '/student/performance', icon: BarChart3 },
    { label: 'My Submissions', path: '/student/submissions', icon: Send },
    { label: 'My Profile', path: '/student/profile', icon: UserCheck },
  ];

  const navItems = isAdmin ? adminNav : studentNav;

  const renderNavLinks = () => (
    <nav className="space-y-1.5">
      {navItems.map((item, idx) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={() => {
              if (onClose) onClose();
            }}
            style={isOpen ? { animationDelay: `${idx * 28}ms` } : undefined}
            className={({ isActive }) =>
              `flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                isOpen ? 'animate-stagger-item' : ''
              } ${
                isActive
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-emerald-500 dark:via-teal-500 dark:to-pink-500 text-white keep-white shadow-md shadow-blue-500/25 dark:shadow-emerald-500/25 font-bold scale-[1.01]'
                  : 'text-slate-700 dark:text-emerald-100/80 hover:text-blue-600 dark:hover:text-pink-300 hover:bg-sky-50 dark:hover:bg-emerald-950/60'
              }`
            }
          >
            <Icon className="w-4 h-4 flex-shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* ANIMATED SLIDE-OVER DRAWER (OPENS ONLY ON HOME/MENU BUTTON CLICK) */}
      <div
        className={`fixed inset-0 z-50 transition-opacity duration-300 ease-in-out ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Soft Backdrop Overlay */}
        <div
          className="fixed inset-0 bg-blue-950/25 dark:bg-emerald-950/55 backdrop-blur-xs transition-opacity cursor-pointer"
          onClick={onClose}
          aria-hidden="true"
        />

        {/* Sliding + Inside-Out Animated Sidebar Panel */}
        <aside
          className={`relative z-50 w-72 max-w-[85vw] bg-white dark:bg-[#06120f] border-r border-sky-100 dark:border-emerald-500/25 flex flex-col shadow-2xl shadow-blue-900/15 dark:shadow-emerald-950/70 h-full overflow-y-auto transform transition-all duration-300 ease-out origin-left ${
            isOpen ? 'translate-x-0 scale-100 opacity-100' : '-translate-x-full scale-95 opacity-0'
          }`}
        >
          {/* Drawer Header */}
          <div className="p-4 border-b border-sky-100 dark:border-emerald-500/25 flex items-center justify-between bg-sky-50/60 dark:bg-emerald-950/40">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-emerald-100">
                {isAdmin ? 'Admin Console' : 'Candidate Workspace'}
              </span>
              <span className="w-2 h-2 rounded-full bg-blue-500 dark:bg-pink-500 animate-pulse" />
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-pink-300 hover:bg-sky-100 dark:hover:bg-emerald-950/70 transition cursor-pointer"
              aria-label="Close navigation menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <div className="p-4 flex-1 overflow-y-auto">
            {renderNavLinks()}
          </div>

          {/* Assessment Engine Status Footer */}
          <div className="p-4 border-t border-sky-100 dark:border-emerald-500/20 mt-auto bg-sky-50/40 dark:bg-[#040d0a]">
            <div className="bg-white dark:bg-[#091713] border border-sky-100 dark:border-pink-500/25 rounded-xl p-3.5 shadow-xs">
              <div className="flex items-center space-x-2 text-xs font-semibold text-slate-900 dark:text-emerald-50 mb-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Assessment Engine</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-pink-200/75 leading-relaxed">
                Aptitude MCQ & Isolated Code Execution active.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
};
