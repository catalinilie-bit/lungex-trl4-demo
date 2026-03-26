import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Microscope,
  Dna,
  Brain,
  FileText,
  LayoutDashboard,
  Menu,
  X,
  Activity,
  ChevronRight,
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

const navItems = [
  { path: '/wsi', label: 'M1 - WSI Viewer', shortLabel: 'M1', icon: Microscope, description: 'Whole Slide Imaging' },
  { path: '/transcriptomic', label: 'M2 - Transcriptomic', shortLabel: 'M2', icon: Dna, description: 'Gene Expression Analysis' },
  { path: '/prediction', label: 'M3 - AI Prediction', shortLabel: 'M3', icon: Brain, description: 'ML Classification' },
  { path: '/report', label: 'M4 - Clinical Report', shortLabel: 'M4', icon: FileText, description: 'Report Generation' },
  { path: '/dashboard', label: 'M5 - Dashboard', shortLabel: 'M5', icon: LayoutDashboard, description: 'Admin Overview' },
];

export default function Layout({ children }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const currentNav = navItems.find((item) => item.path === location.pathname);
  const currentTitle = currentNav?.label ?? 'LUNGEX Platform';

  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: 'var(--lungex-bg)' }}>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-40 flex w-64 flex-col transition-transform duration-300 ease-in-out
          lg:static lg:translate-x-0
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
        style={{ backgroundColor: 'var(--lungex-surface)' }}
      >
        {/* Logo / Brand */}
        <div
          className="flex items-center gap-3 px-5 py-5 border-b"
          style={{ borderColor: 'var(--lungex-surface-light)' }}
        >
          <div
            className="flex h-10 w-10 items-center justify-center rounded-lg"
            style={{ backgroundColor: 'var(--lungex-primary)' }}
          >
            <Activity className="h-5 w-5" style={{ color: 'var(--lungex-accent)' }} />
          </div>
          <div className="flex flex-col">
            <span className="text-base font-bold tracking-wide" style={{ color: 'var(--lungex-text)' }}>
              LUNGEX
            </span>
            <span className="text-[10px] font-medium tracking-widest uppercase" style={{ color: 'var(--lungex-text-muted)' }}>
              Precision Oncology
            </span>
          </div>
          {/* Mobile close */}
          <button
            className="ml-auto rounded-md p-1 lg:hidden hover:bg-white/10 transition-colors"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" style={{ color: 'var(--lungex-text-muted)' }} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <p
            className="px-3 pb-2 text-[11px] font-semibold tracking-widest uppercase"
            style={{ color: 'var(--lungex-text-muted)' }}
          >
            Modules
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                    isActive ? 'shadow-lg' : 'hover:bg-white/5'
                  }`
                }
                style={({ isActive }) =>
                  isActive
                    ? {
                        backgroundColor: 'var(--lungex-primary)',
                        color: 'var(--lungex-text)',
                      }
                    : { color: 'var(--lungex-text-muted)' }
                }
              >
                {({ isActive }) => (
                  <>
                    <div
                      className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md transition-colors"
                      style={{
                        backgroundColor: isActive
                          ? 'rgba(255,255,255,0.15)'
                          : 'var(--lungex-surface-light)',
                      }}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="truncate">{item.label}</span>
                      <span
                        className="text-[10px] truncate"
                        style={{
                          color: isActive ? 'rgba(255,255,255,0.7)' : 'var(--lungex-text-muted)',
                        }}
                      >
                        {item.description}
                      </span>
                    </div>
                    {isActive && (
                      <ChevronRight className="ml-auto h-4 w-4 flex-shrink-0 opacity-60" />
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Sidebar footer */}
        <div
          className="px-4 py-3 border-t text-center"
          style={{ borderColor: 'var(--lungex-surface-light)' }}
        >
          <p className="text-[10px] leading-relaxed" style={{ color: 'var(--lungex-text-muted)' }}>
            LUNGEX | MySMIS 354132
          </p>
          <p className="text-[10px]" style={{ color: 'var(--lungex-text-muted)', opacity: 0.7 }}>
            Toate datele sunt sintetice
          </p>
        </div>
      </aside>

      {/* Main content area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header
          className="flex items-center gap-4 px-4 py-3 border-b lg:px-6"
          style={{
            backgroundColor: 'var(--lungex-surface)',
            borderColor: 'var(--lungex-surface-light)',
          }}
        >
          {/* Mobile menu toggle */}
          <button
            className="rounded-md p-2 lg:hidden hover:bg-white/10 transition-colors"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" style={{ color: 'var(--lungex-text)' }} />
          </button>

          {/* Current module title */}
          <h1 className="text-lg font-semibold truncate" style={{ color: 'var(--lungex-text)' }}>
            {currentTitle}
          </h1>

          {/* Spacer */}
          <div className="flex-1" />

          {/* Status indicators */}
          <div className="hidden sm:flex items-center gap-3">
            {/* System status */}
            <div className="flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full animate-pulse"
                style={{ backgroundColor: 'var(--lungex-success)' }}
              />
              <span className="text-xs" style={{ color: 'var(--lungex-text-muted)' }}>
                System Online
              </span>
            </div>

            {/* Separator */}
            <div className="h-4 w-px" style={{ backgroundColor: 'var(--lungex-surface-light)' }} />

            {/* Pipeline status */}
            <div className="flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: 'var(--lungex-accent)' }}
              />
              <span className="text-xs" style={{ color: 'var(--lungex-text-muted)' }}>
                Pipeline Ready
              </span>
            </div>
          </div>

          {/* TRL4 Demo Badge */}
          <div
            className="flex items-center rounded-full px-3 py-1 text-xs font-bold tracking-wider"
            style={{
              backgroundColor: 'rgba(242, 201, 76, 0.15)',
              color: 'var(--lungex-accent)',
              border: '1px solid rgba(242, 201, 76, 0.3)',
            }}
          >
            TRL4 DEMO
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <div className="animate-[fadeIn_0.3s_ease-in-out]">
            {children}
          </div>
        </main>

        {/* Footer */}
        <footer
          className="flex items-center justify-center px-4 py-2 border-t"
          style={{
            backgroundColor: 'var(--lungex-surface)',
            borderColor: 'var(--lungex-surface-light)',
          }}
        >
          <p className="text-[11px]" style={{ color: 'var(--lungex-text-muted)', opacity: 0.7 }}>
            LUNGEX | MySMIS 354132 | Toate datele sunt sintetice
          </p>
        </footer>
      </div>
    </div>
  );
}
