import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { CalendarDays, LogOut, Menu, Users, X } from 'lucide-react';
import { useState } from 'react';

const navItems = [
  { to: '/eventos', label: 'Eventos', icon: CalendarDays },
  { to: '/participantes', label: "Participantes", icon: Users }
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Top Nav */}
      <header className="sticky top-0 z-50 bg-sidebar text-sidebar-foreground border-b border-sidebar-border">
        <div className="flex h-14 items-center px-4 lg:px-8">
          {/* Logo */}
          <div className="flex items-center gap-2 mr-6">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground text-sm font-bold">
              E
            </div>
            <span className="text-lg font-semibold text-sidebar-accent-foreground hidden sm:inline">EventOS</span>
          </div>

          {/* Mobile toggle */}
          <button className="lg:hidden ml-auto mr-2" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          {/* Desktop nav – centered */}
          <nav className="hidden lg:flex flex-1 items-center justify-center gap-1">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${isActive
                    ? 'bg-sidebar-accent text-sidebar-primary'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </nav>

          {/* User */}
          <div className="hidden lg:flex items-center gap-3 ml-6">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sidebar-accent text-xs font-semibold text-sidebar-primary">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <span className="text-sm font-medium text-sidebar-accent-foreground truncate max-w-[120px]">{user?.name}</span>
            <button onClick={logout} className="text-sidebar-muted hover:text-destructive transition-colors" title="Sair">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {mobileOpen && (
          <nav className="lg:hidden flex flex-col items-center gap-1 px-4 pb-3 border-t border-sidebar-border pt-2">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium w-full justify-center transition-colors ${isActive
                    ? 'bg-sidebar-accent text-sidebar-primary'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
            <button onClick={logout} className="flex items-center gap-2 text-sidebar-muted hover:text-destructive transition-colors mt-1 text-sm">
              <LogOut className="h-4 w-4" /> Sair
            </button>
          </nav>
        )}
      </header>

      {/* Main */}
      <main className="flex-1 overflow-auto p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
}
