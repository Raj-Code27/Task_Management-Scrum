import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  CheckSquare,
  User,
  LogOut,
  FolderKanban,
  Kanban,
  ListFilter,
} from 'lucide-react';

export const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Tasks', path: '/tasks', icon: CheckSquare },
    { name: 'Scrum Board', path: '/scrum/board', icon: Kanban },
    { name: 'Backlog / Sprints', path: '/scrum/backlog', icon: ListFilter },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  return (
    <div className="min-h-screen flex bg-[#faf8f5]">
      {/* Sidebar */}
      <aside className="w-64 bg-[#f4f0e8] border-r border-garden-cream flex flex-col justify-between hidden md:flex shrink-0">
        <div>
          {/* Brand Logo with Garden Folk colors */}
          <div className="h-20 flex items-center gap-3 px-6 border-b border-garden-cream">
            <div className="w-10 h-10 rounded-xl bg-garden-slate flex items-center justify-center text-white shadow-sm">
              <FolderKanban className="w-5 h-5 text-garden-cream" />
            </div>
            <div>
              <span className="font-bold text-lg text-garden-moss tracking-tight block">TaskFlow</span>
              <span className="text-[11px] font-medium text-garden-stone tracking-wide block uppercase">Management</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-garden-slate text-white shadow-sm'
                      : 'text-garden-moss hover:bg-garden-lavender/20 hover:text-garden-slate'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-garden-stone'}`} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Card & Logout */}
        <div className="p-4 border-t border-garden-cream/80">
          <div className="flex items-center justify-between p-3 rounded-xl bg-white/70 border border-garden-cream/60 shadow-xs mb-3">
            <div className="truncate">
              <p className="text-xs font-bold text-garden-moss truncate">{user?.name}</p>
              <p className="text-[11px] text-garden-stone truncate">{user?.email}</p>
            </div>
            <span className="px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider rounded-md bg-garden-lavender/30 text-garden-slate">
              {user?.role}
            </span>
          </div>

          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-garden-stone hover:text-red-600 hover:bg-red-50/70 border border-transparent transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header */}
        <header className="h-16 md:hidden bg-[#f4f0e8] border-b border-garden-cream px-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-garden-slate flex items-center justify-center text-white">
              <FolderKanban className="w-4 h-4 text-garden-cream" />
            </div>
            <span className="font-bold text-garden-moss">TaskFlow</span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/dashboard"
              className="text-xs font-semibold px-2.5 py-1.5 rounded-lg text-garden-moss hover:bg-garden-lavender/20"
            >
              Dashboard
            </Link>
            <Link
              to="/tasks"
              className="text-xs font-semibold px-2.5 py-1.5 rounded-lg text-garden-moss hover:bg-garden-lavender/20"
            >
              Tasks
            </Link>
            <button
              onClick={logout}
              className="p-1.5 text-garden-stone hover:text-red-600"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Page Container */}
        <main className="flex-1 p-6 md:p-8 lg:p-10 max-w-7xl w-full mx-auto overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
