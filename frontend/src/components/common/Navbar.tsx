import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { Terminal, Moon, Sun, LogOut, Shield, GraduationCap, Menu, X, Home } from 'lucide-react';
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
      className={`h-16 border-b border-sky-100 dark:border-emerald-500/25 bg-white/95 dark:bg-[#06110e]/95 backdrop-blur z-40 px-3 sm:px-4 lg:px-6 flex items-center justify-between transition-all duration-300 ease-in-out will-change-transform ${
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
            className="p-2 rounded-xl text-slate-700 dark:text-emerald-100 hover:text-blue-600 dark:hover:text-pink-300 hover:bg-sky-50 dark:hover:bg-emerald-950/60 border border-sky-200 dark:border-emerald-500/35 transition cursor-pointer flex items-center gap-2 shadow-xs group"
            aria-label="Toggle workspace navigation drawer"
            title="Open Workspace Menu (Home)"
          >
            {isMobileMenuOpen ? (
              <X className="w-5 h-5 text-blue-600 dark:text-pink-400" />
            ) : (
              <Menu className="w-5 h-5 text-blue-600 dark:text-emerald-400 group-hover:scale-110 transition" />
            )}
            <span className="text-xs font-bold text-slate-800 dark:text-emerald-50 flex items-center gap-1.5">
              <Home className="w-3.5 h-3.5 text-blue-600 dark:text-pink-400" />
              <span className="hidden sm:inline">Home Menu</span>
            </span>
          </button>
        )}

        <Link to={isAdmin ? '/admin/dashboard' : '/student/dashboard'} className="flex items-center space-x-2.5 sm:space-x-3 group">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-600 dark:from-emerald-400 dark:via-teal-500 dark:to-pink-500 flex items-center justify-center text-white keep-white shadow-lg shadow-indigo-500/25 dark:shadow-emerald-500/25 group-hover:scale-105 transition flex-shrink-0">
            <Terminal className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-emerald-50">CodeAssess</span>
            <span className="hidden sm:inline text-[10px] text-slate-500 dark:text-emerald-300/75 font-medium">Aptitude, Coding & Placement Platform</span>
          </div>
        </Link>
      </div>

      {/* Right side controls */}
      <div className="flex items-center space-x-2 sm:space-x-4">
        {/* Dark/Light mode toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl text-slate-600 dark:text-pink-300 hover:text-blue-600 dark:hover:text-emerald-300 hover:bg-sky-50 dark:hover:bg-emerald-950/60 transition cursor-pointer"
          title={`Switch to ${theme === 'dark' ? 'Day' : 'Dark'} mode`}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-pink-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
        </button>

        {user && (
          <div className="flex items-center space-x-2 sm:space-x-3 pl-2 border-l border-sky-100 dark:border-emerald-500/25">
            {/* Role badge */}
            {isAdmin ? (
              <div className="hidden sm:flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-50 dark:bg-pink-950/50 text-indigo-700 dark:text-pink-300 border border-indigo-200 dark:border-pink-500/35 shadow-2xs">
                <Shield className="w-3.5 h-3.5 text-indigo-600 dark:text-emerald-400" />
                <span>{user.role}</span>
              </div>
            ) : (
              <Link
                to="/student/profile"
                className="hidden sm:flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-sky-50 dark:bg-pink-950/45 text-blue-700 dark:text-pink-300 border border-sky-200 dark:border-pink-500/35 hover:border-blue-400 dark:hover:border-emerald-400 transition shadow-2xs"
                title="Go to My Profile & Security"
              >
                <GraduationCap className="w-3.5 h-3.5 text-blue-600 dark:text-emerald-400" />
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
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 dark:from-emerald-500 dark:to-pink-500 text-white keep-white flex items-center justify-center text-xs font-bold border border-indigo-400/30 dark:border-pink-400/40 shadow-sm flex-shrink-0">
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
