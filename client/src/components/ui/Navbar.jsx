import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

const navLinkClass = ({ isActive }) =>
  `rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
    isActive
      ? 'bg-[#1E3A2F] text-white'
      : 'text-[#5E5D58] hover:bg-[#F4F2EC] hover:text-[#141413]'
  }`;

/**
 * Responsive application navbar displaying role-appropriate navigation links
 * and a Day 2 Dev Role-Switcher badge for rapid testing before Day 3 auth wiring.
 */
export default function Navbar() {
  const { user, loginAsDemoRole, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleRoleSwitch = (role) => {
    setMenuOpen(false);
    if (role === 'guest') {
      logout();
      navigate('/');
      return;
    }
    loginAsDemoRole(role);
    navigate(role === 'admin' ? '/admin' : '/student');
  };

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E6E4DD] bg-[#FBFBF9]/95 backdrop-blur">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8"
      >
        {/* Brand */}
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="flex items-center gap-2.5 text-[#141413]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1E3A2F] font-serif text-sm font-semibold text-white">
            C
          </span>
          <span className="font-serif text-lg font-semibold tracking-tight">
            CampusHire <span className="font-sans text-xs font-semibold uppercase tracking-widest text-[#C25E2A]">AI</span>
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden items-center gap-1 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            Overview
          </NavLink>

          {user?.role === 'student' && (
            <>
              <NavLink to="/student" className={navLinkClass}>
                Workspace
              </NavLink>
              <NavLink to="/resume-scanner" className={navLinkClass}>
                Resume Scanner
              </NavLink>
              <NavLink to="/interview" className={navLinkClass}>
                Mock Interview
              </NavLink>
            </>
          )}

          {user?.role === 'admin' && (
            <NavLink to="/admin" className={navLinkClass}>
              Placement Cell
            </NavLink>
          )}
        </div>

        {/* Desktop Right: Dev Role Switcher + Auth Actions */}
        <div className="hidden items-center gap-3 md:flex">
          <div
            className="flex items-center gap-1.5 rounded-full border border-[#E7C2B0] bg-[#FBF1EB] px-2.5 py-1 text-xs"
            title="Day 2 Dev Role-Switcher"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#C25E2A]" aria-hidden="true" />
            <label htmlFor="dev-role-switcher" className="sr-only">
              Switch demo role
            </label>
            <select
              id="dev-role-switcher"
              value={user?.role || 'guest'}
              onChange={(e) => handleRoleSwitch(e.target.value)}
              className="cursor-pointer bg-transparent text-xs font-semibold text-[#7D3512] focus:ring-0"
            >
              <option value="guest" className="bg-white text-[#141413]">
                Preview: Guest
              </option>
              <option value="student" className="bg-white text-[#141413]">
                Preview: Student
              </option>
              <option value="admin" className="bg-white text-[#141413]">
                Preview: Admin
              </option>
            </select>
          </div>

          {!user ? (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-full px-3.5 py-1.5 text-sm font-medium text-[#5E5D58] transition hover:bg-[#F4F2EC] hover:text-[#141413]"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-[#1E3A2F] px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-[#152B22]"
              >
                Get started
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-3 border-l border-[#E6E4DD] pl-3">
              <div className="text-right leading-tight">
                <p className="text-xs font-semibold text-[#141413]">{user.name}</p>
                <p className="text-[11px] capitalize text-[#8C8A82]">{user.role}</p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full border border-[#D4D0C5] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#141413] transition hover:bg-[#F4F2EC]"
              >
                Sign out
              </button>
            </div>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-menu"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg border border-[#E6E4DD] bg-white p-2 text-[#141413] hover:bg-[#F4F2EC] md:hidden"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
            {menuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </nav>

      {/* Mobile Menu */}
      {menuOpen && (
        <div
          id="mobile-nav-menu"
          className="space-y-3 border-t border-[#E6E4DD] bg-white px-4 py-4 md:hidden"
        >
          <div className="flex flex-col gap-1">
            <NavLink to="/" end onClick={() => setMenuOpen(false)} className={navLinkClass}>
              Overview
            </NavLink>
            {user?.role === 'student' && (
              <>
                <NavLink to="/student" onClick={() => setMenuOpen(false)} className={navLinkClass}>
                  Workspace
                </NavLink>
                <NavLink to="/resume-scanner" onClick={() => setMenuOpen(false)} className={navLinkClass}>
                  Resume Scanner
                </NavLink>
                <NavLink to="/interview" onClick={() => setMenuOpen(false)} className={navLinkClass}>
                  Mock Interview
                </NavLink>
              </>
            )}
            {user?.role === 'admin' && (
              <NavLink to="/admin" onClick={() => setMenuOpen(false)} className={navLinkClass}>
                Placement Cell
              </NavLink>
            )}
          </div>

          <div className="flex items-center justify-between rounded-xl border border-[#E7C2B0] bg-[#FBF1EB] px-3 py-2 text-xs">
            <span className="font-semibold text-[#7D3512]">Dev Role Preview</span>
            <select
              aria-label="Switch demo role"
              value={user?.role || 'guest'}
              onChange={(e) => handleRoleSwitch(e.target.value)}
              className="rounded-lg border border-[#D9A78E] bg-white px-2.5 py-1 text-xs font-medium text-[#141413]"
            >
              <option value="guest">Guest</option>
              <option value="student">Student</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          {!user ? (
            <div className="flex gap-2">
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="flex-1 rounded-full border border-[#D4D0C5] bg-white px-3 py-2 text-center text-sm font-semibold text-[#141413]"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                onClick={() => setMenuOpen(false)}
                className="flex-1 rounded-full bg-[#1E3A2F] px-3 py-2 text-center text-sm font-semibold text-white"
              >
                Get started
              </Link>
            </div>
          ) : (
            <div className="flex items-center justify-between border-t border-[#E6E4DD] pt-3">
              <div>
                <p className="text-sm font-semibold text-[#141413]">{user.name}</p>
                <p className="text-xs capitalize text-[#8C8A82]">{user.role}</p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full border border-[#D4D0C5] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#141413]"
              >
                Sign out
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
