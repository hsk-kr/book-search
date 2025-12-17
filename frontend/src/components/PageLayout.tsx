import type { ReactNode } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const publicLinks = [
  { to: '/login', label: 'Sign in' },
  { to: '/signup', label: 'Sign up' }
];

const privateLinks = [
  { to: '/books', label: 'Search' },
  { to: '/bookmarks', label: 'Bookmarks' }
];

type PageLayoutProps = {
  children?: ReactNode;
};

const PageLayout = ({ children }: PageLayoutProps) => {
  const location = useLocation();
  const { isAuthenticated, logout, user } = useAuth();
  const links = isAuthenticated ? privateLinks : publicLinks;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-slate-50 to-white">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
          <Link to={isAuthenticated ? '/books' : '/login'} className="flex items-center gap-2">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-600 text-lg font-semibold text-white shadow-lg">
              BF
            </span>
            <div className="text-left">
              <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">
                Book Finder
              </p>
              <p className="text-xs text-slate-500">Discover & bookmark reads</p>
            </div>
          </Link>

          <nav className="flex items-center gap-3">
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                data-active={location.pathname === link.to}
                className="rounded-xl border border-transparent px-3 py-2 text-sm font-medium text-slate-600 transition hover:text-brand-700 data-[active='true']:border-brand-200 data-[active='true']:bg-brand-50 data-[active='true']:text-brand-700"
              >
                {link.label}
              </Link>
            ))}

            {isAuthenticated && (
              <div className="flex items-center gap-3">
                <span className="hidden text-sm font-medium text-slate-600 md:inline-flex">
                  Hi, {user?.username}
                </span>
                <button type="button" className="btn-ghost" onClick={logout}>
                  Logout
                </button>
              </div>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto min-h-[calc(100vh-5rem)] w-full max-w-6xl px-6 py-10">
        {children || <Outlet />}
      </main>
    </div>
  );
};

export default PageLayout;
