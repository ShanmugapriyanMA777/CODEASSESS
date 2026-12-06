import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { Terminal, Moon, Sun, LogOut, Shield, GraduationCap, Menu, X, Sparkles, Home } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

interface NavbarProps {
  onToggleMobileMenu?: () => void;
  isMobileMenuOpen?: boolean;
  isHidden?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  onToggleMobileMenu,
  isMobileMenuOpen,
  isHidden = false,
}) => {
  const { user, logout, isAdmin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header
      aria-hidden={isHidden}
      className={`h-16 border-b border-sky-100 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur z-40 px-3 sm:px-4 lg:px-6 flex items-center justify-between transition-all duration-300 ease-in-out will-change-transform ${
        isHidden
          ? '-translate-y-full opacity-0 shadow-none pointer-events-none'
          : 'translate-y-0 opacity-100 shadow-sm'
      }`}
    >
      {/* Brand logo, title & mobile menu toggle */}
      <div className="flex items-center space-x-2.5 sm:space-x-3">
        {onToggleMobileMenu && (
          <button
            type="button"
            onClick={onToggleMobileMenu}
            className="p-2 rounded-xl text-slate-700 dark:text-slate-200 hover:text-blue-600 hover:bg-sky-50 dark:hover:bg-slate-800 border border-sky-200 dark:border-slate-800 transition cursor-pointer flex items-center gap-2 shadow-xs group"
            aria-label="Toggle workspace navigation drawer"
            title="Open Workspace Menu (Home)"
          >
            {isMobileMenuOpen ? (
              <X className="w-5 h-5 text-blue-600" />
            ) : (
              <Menu className="w-5 h-5 text-blue-600 group-hover:scale-110 transition" />
            )}
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Home className="w-3.5 h-3.5 text-blue-600" />
              <span className="hidden sm:inline">Home Menu</span>
            </span>
          </button>
        )}

        <Link to={isAdmin ? '/admin/dashboard' : '/student/dashboard'} className="flex items-center space-x-2.5 sm:space-x-3 group">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25 group-hover:scale-105 transition flex-shrink-0">
            <Terminal className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center space-x-1.5">
              <span className="text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white">CodeAssess</span>
              <span className="text-[9px] sm:text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 font-bold flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5 text-indigo-600" /> PLUS
              </span>
            </div>
            <span className="hidden sm:inline text-[10px] text-slate-500 dark:text-slate-400 font-medium">Aptitude, Coding & Placement Platform</span>
          </div>
        </Link>
      </div>

      {/* Right side controls */}
      <div className="flex items-center space-x-2 sm:space-x-4">
        {/* Dark/Light mode toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-white hover:bg-sky-50 dark:hover:bg-slate-800 transition cursor-pointer"
          title={`Switch to ${theme === 'dark' ? 'Day' : 'Dark'} mode`}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
        </button>

        {user && (
          <div className="flex items-center space-x-2 sm:space-x-3 pl-2 border-l border-sky-100 dark:border-slate-800">
            {/* Role badge */}
            {isAdmin ? (
              <div className="hidden sm:flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 shadow-2xs">
                <Shield className="w-3.5 h-3.5 text-indigo-600" />
                <span>{user.role}</span>
              </div>
            ) : (
              <Link
                to="/student/profile"
                className="hidden sm:flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-sky-50 text-blue-700 border border-sky-200 hover:border-blue-400 transition shadow-2xs"
                title="Go to My Profile & Security"
              >
                <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
                <span>{user.role}</span>
              </Link>
            )}

            {/* User name & email */}
            {isAdmin ? (
              <div className="hidden md:flex flex-col text-right">
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-200">{user.name}</span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">{user.email}</span>
              </div>
            ) : (
              <Link
                to="/student/profile"
                className="hidden md:flex flex-col text-right group hover:opacity-80 transition"
                title="Go to My Profile & Security"
              >
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-200 group-hover:text-indigo-400 transition">{user.name}</span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">{user.email}</span>
              </Link>
            )}

            {/* Avatar / User initials */}
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center text-xs font-bold border border-indigo-400/30 shadow-sm flex-shrink-0">
              {user.name.charAt(0).toUpperCase()}
            </div>

            {/* Logout button */}
            <button
              onClick={handleLogout}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
              title="Logout session"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
