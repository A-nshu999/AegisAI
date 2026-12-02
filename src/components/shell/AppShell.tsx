import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bot,
  Boxes,
  ChevronLeft,
  ChevronRight,
  Cpu,
  FileText,
  Flame,
  Home,
  Layers,
  LayoutDashboard,
  Map as MapIcon,
  Menu,
  MessageSquareCode,
  Navigation,
  Radio,
  RefreshCw,
  ScanEye,
  Search,
  Settings,
  ShieldCheck,
  ShieldAlert,
  Truck,
  User,
  Bell,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useAegis } from '@/context/AegisContext';
import { cn, formatIstTime } from '@/lib/utils';
import { RegionSelector } from './RegionSelector';
import { CommandPalette } from './CommandPalette';

interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  badgeCount?: number;
  criticalBadge?: boolean;
}

export const AppShell: React.FC = () => {
  const {
    region,
    userRole,
    setUserRole,
    incidents,
    sosRequests,
    connectors,
    lastSyncIso,
    isSyncing,
    refreshFeeds,
    setCommandPaletteOpen,
    notifications,
    markNotificationRead,
  } = useAegis();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const activeIncidentCount = incidents.filter((i) => i.status !== 'RESOLVED').length;
  const activeSosCount = sosRequests.filter((s) => s.status !== 'RESOLVED').length;
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  // Exact Section 5 Authority Sidebar Groups
  const navGroups: { title: string; items: NavItem[] }[] = [
    {
      title: 'OVERVIEW',
      items: [{ label: 'Command Center', path: '/command', icon: LayoutDashboard }],
    },
    {
      title: 'INTELLIGENCE',
      items: [
        { label: 'Live Disaster Map', path: '/map', icon: MapIcon },
        { label: 'Disaster Events', path: '/events', icon: Flame },
        { label: 'Risk Analysis', path: '/risk', icon: Layers },
        { label: 'Damage Assessment', path: '/damage', icon: ScanEye },
      ],
    },
    {
      title: 'RESPONSE',
      items: [
        {
          label: 'SOS Requests',
          path: '/sos',
          icon: Radio,
          badgeCount: activeSosCount > 0 ? activeSosCount : undefined,
          criticalBadge: activeSosCount > 0,
        },
        {
          label: 'Incident Management',
          path: '/incidents',
          icon: AlertTriangle,
          badgeCount: activeIncidentCount > 0 ? activeIncidentCount : undefined,
        },
        { label: 'Rescue Teams', path: '/teams', icon: Truck },
      ],
    },
    {
      title: 'OPERATIONS',
      items: [
        { label: 'Resource Allocation', path: '/resources', icon: Boxes },
        { label: 'Evacuation & Rescue Routes', path: '/routes', icon: Navigation },
      ],
    },
    {
      title: 'AI & REPORTING',
      items: [
        { label: 'AI Agents', path: '/agents', icon: Bot },
        { label: 'Analytics', path: '/analytics', icon: BarChart3 },
        { label: 'Situation Reports', path: '/reports', icon: FileText },
        { label: 'Emergency Assistant', path: '/assistant', icon: MessageSquareCode },
      ],
    },
    {
      title: 'SIMULATION',
      items: [
        { label: 'Simulation Workspace', path: '/simulation', icon: Cpu },
        { label: 'System Status', path: '/system', icon: Activity },
      ],
    },
  ];

  const bottomNav: NavItem[] = [
    { label: 'Public Landing', path: '/', icon: Home },
    { label: 'Citizen Portal', path: '/citizen', icon: ShieldAlert },
    { label: 'Settings', path: '/settings', icon: Settings },
    { label: 'User Profile', path: '/profile', icon: User },
  ];

  const liveConnected = connectors.some((c) => c.status === 'LIVE_CONNECTED');

  const renderNavItem = (item: NavItem) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.path}
        to={item.path}
        end={item.path === '/command' || item.path === '/'}
        title={collapsed ? item.label : undefined}
        className={({ isActive }) =>
          cn(
            'group relative mx-2.5 flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13px] transition-colors',
            isActive
              ? 'bg-[#20324A] text-[#F8FAFC] border border-[#38BDF8]/40 font-medium'
              : 'text-[#A7B4C7] hover:bg-[#17243A] hover:text-[#F8FAFC]',
            collapsed && 'mx-2 justify-center px-0'
          )
        }
      >
        <Icon className="h-4 w-4 shrink-0 text-current" strokeWidth={1.75} />
        {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
        {!collapsed && item.badgeCount !== undefined && (
          <span
            className={cn(
              'rounded-md px-1.5 py-0.5 font-mono-tabular text-[10px] font-semibold',
              item.criticalBadge
                ? 'bg-[#EF4444]/20 text-[#FCA5A5] border border-[#EF4444]/40'
                : 'bg-[#111C2E] text-[#38BDF8] border border-[#293B52]'
            )}
          >
            {String(item.badgeCount).padStart(2, '0')}
          </span>
        )}
      </NavLink>
    );
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0B1220] text-[#F8FAFC]">
      <CommandPalette />

      {/* Collapsible Authority Sidebar */}
      <aside
        className={cn(
          'hidden md:flex shrink-0 flex-col border-r border-[#293B52] bg-[#111C2E] transition-[width] duration-200',
          collapsed ? 'w-[68px]' : 'w-[248px]'
        )}
      >
        <div className="flex h-14 items-center justify-between border-b border-[#293B52] px-4">
          <Link
            to="/"
            title="Return to AegisAI Home Page"
            className={cn('flex items-center gap-2.5 overflow-hidden', collapsed && 'justify-center w-full')}
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#38BDF8]/30 bg-[#17243A]">
              <ShieldCheck className="h-4.5 w-4.5 text-[#38BDF8]" />
            </div>
            {!collapsed && (
              <div className="leading-tight">
                <div className="font-display text-[15px] font-bold tracking-tight text-[#F8FAFC]">
                  AEGIS<span className="text-[#38BDF8]">AI</span>
                </div>
                <div className="text-[11px] font-medium text-[#7C8BA1]">Authority Workspace</div>
              </div>
            )}
          </Link>
          {!collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label="Collapse sidebar"
              className="rounded-lg p-1.5 text-[#7C8BA1] hover:bg-[#17243A] hover:text-[#38BDF8]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
        </div>

        {collapsed && (
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            aria-label="Expand sidebar"
            className="flex h-8 items-center justify-center border-b border-[#293B52] text-[#7C8BA1] hover:bg-[#17243A] hover:text-[#38BDF8]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        )}

        <nav className="flex-1 overflow-y-auto py-3 space-y-4" aria-label="Authority Workspace Navigation">
          {navGroups.map((grp) => (
            <div key={grp.title}>
              {!collapsed && (
                <div className="mb-1.5 px-4 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#7C8BA1]">
                  {grp.title}
                </div>
              )}
              <div className="space-y-0.5">{grp.items.map(renderNavItem)}</div>
            </div>
          ))}
        </nav>

        <div className="border-t border-[#293B52] py-2 space-y-0.5">
          {bottomNav.map(renderNavItem)}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[1800] flex md:hidden">
          <div className="fixed inset-0 bg-[#0B1220]/80 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative z-10 flex w-72 flex-col border-r border-[#293B52] bg-[#111C2E]">
            <div className="flex h-14 items-center justify-between border-b border-[#293B52] px-4">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="font-display text-[16px] font-bold"
              >
                AEGIS<span className="text-[#38BDF8]">AI</span> Authority
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg p-1 text-[#A7B4C7]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-3 space-y-4">
              {navGroups.map((grp) => (
                <div key={grp.title}>
                  <div className="mb-1 px-4 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#7C8BA1]">
                    {grp.title}
                  </div>
                  {grp.items.map(renderNavItem)}
                </div>
              ))}
              <div className="border-t border-[#293B52] pt-2">
                {bottomNav.map(renderNavItem)}
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Compact Glass Authority Topbar */}
        <header className="glass-authority relative z-[1500] flex h-14 shrink-0 items-center justify-between gap-3 border-x-0 border-t-0 px-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg border border-[#293B52] bg-[#17243A] p-2 text-[#F8FAFC] md:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="hidden 2xl:inline text-[12px] font-semibold text-[#A7B4C7] border-r border-[#293B52] pr-3 whitespace-nowrap">
              Authority Workspace
            </span>
            <RegionSelector />
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {/* Global Search */}
            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              className="hidden sm:flex h-9 shrink-0 items-center gap-2 rounded-lg border border-[#293B52] bg-[#0B1220] px-3 text-[12px] text-[#A7B4C7] hover:border-[#38BDF8] hover:text-[#F8FAFC] whitespace-nowrap"
            >
              <Search className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span className="hidden 2xl:inline">Search workspace...</span>
              <span className="2xl:hidden">Search</span>
              <kbd className="rounded border border-[#293B52] bg-[#17243A] px-1.5 py-0.5 font-mono-tabular text-[10px]">
                Ctrl+K
              </kbd>
            </button>

            {/* Data Connection Status & Last Sync */}
            <div className="hidden lg:flex items-center gap-2 rounded-lg border border-[#293B52] bg-[#111C2E] px-3 py-1.5 text-[11px]">
              <span
                className={cn(
                  'h-2 w-2 rounded-full',
                  liveConnected ? 'bg-[#22C55E]' : 'bg-[#F59E0B]'
                )}
              />
              <span className="font-medium text-[#F8FAFC]">
                {liveConnected ? 'Connected' : 'Degraded'}
              </span>
              <span className="text-[#7C8BA1]">·</span>
              <span className="font-mono-tabular text-[#A7B4C7]">
                Sync {new Date(lastSyncIso).toTimeString().slice(0, 5)} · {formatIstTime(now)} IST
              </span>
            </div>

            {/* Authority Role */}
            <button
              type="button"
              onClick={() =>
                setUserRole(userRole === 'AUTHORITY_COORDINATOR' ? 'CITIZEN' : 'AUTHORITY_COORDINATOR')
              }
              title="Toggle operational role"
              className={cn(
                'hidden xl:flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-semibold',
                userRole === 'AUTHORITY_COORDINATOR'
                  ? 'border-[#38BDF8]/40 bg-[#38BDF8]/10 text-[#38BDF8]'
                  : 'border-[#2DD4BF]/40 bg-[#2DD4BF]/10 text-[#2DD4BF]'
              )}
            >
              {userRole === 'AUTHORITY_COORDINATOR' ? (
                <ShieldCheck className="h-3.5 w-3.5" />
              ) : (
                <User className="h-3.5 w-3.5" />
              )}
              <span>{userRole === 'AUTHORITY_COORDINATOR' ? 'Authority' : 'Citizen'}</span>
            </button>

            {/* Refresh */}
            <button
              type="button"
              onClick={refreshFeeds}
              aria-label="Refresh telemetry feeds"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#293B52] bg-[#17243A] text-[#A7B4C7] hover:border-[#38BDF8] hover:text-[#38BDF8]"
            >
              <RefreshCw className={cn('h-4 w-4', isSyncing && 'animate-spin text-[#38BDF8]')} />
            </button>

            {/* Notification Center */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Notifications"
                className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#293B52] bg-[#17243A] text-[#A7B4C7] hover:border-[#38BDF8] hover:text-[#F8FAFC]"
              >
                <Bell className="h-4 w-4" />
                {unreadNotifs > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#EF4444] px-1 font-mono-tabular text-[10px] font-bold text-white">
                    {unreadNotifs}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="glass-authority absolute right-0 top-11 z-[1500] w-80 rounded-xl p-3">
                  <div className="mb-2 flex items-center justify-between border-b border-[#293B52] pb-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#A7B4C7]">
                      Notification Center ({region.code})
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-[11px] text-[#7C8BA1] hover:text-[#F8FAFC]"
                    >
                      Close
                    </button>
                  </div>
                  <div className="max-h-64 space-y-1.5 overflow-y-auto">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(n.id);
                          setNotifOpen(false);
                          navigate(n.route);
                        }}
                        className={cn(
                          'block w-full rounded-lg border border-[#293B52] p-2.5 text-left hover:bg-[#20324A]',
                          !n.read && 'border-l-2 border-l-[#EF4444] bg-[#17243A]'
                        )}
                      >
                        <div className="flex items-center justify-between font-mono-tabular text-[10px]">
                          <span className="text-[#38BDF8]">{n.regionCode}</span>
                          <span className="text-[#A7B4C7]">{n.severity}</span>
                        </div>
                        <div className="mt-0.5 text-[12px] text-[#F8FAFC]">{n.title}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile */}
            <button
              type="button"
              onClick={() => navigate('/profile')}
              aria-label="Open User Profile"
              className="hidden sm:flex h-9 items-center gap-2 rounded-lg border border-[#293B52] bg-[#17243A] px-2.5 text-[12px] text-[#F8FAFC] hover:border-[#38BDF8]"
            >
              <User className="h-4 w-4 text-[#2DD4BF]" />
              <span className="hidden xl:inline font-medium">OPS-01</span>
            </button>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden pb-16 md:pb-0">
          <Outlet />
        </main>

        {/* Mobile Bottom Navigation */}
        <nav
          aria-label="Mobile Authority Navigation"
          className="glass-authority fixed bottom-0 left-0 right-0 z-[1400] flex h-14 items-center justify-around border-x-0 border-b-0 px-2 md:hidden"
        >
          <NavLink to="/command" className="flex flex-col items-center text-[10px] text-[#A7B4C7]">
            <LayoutDashboard className="h-4 w-4" />
            <span>Command</span>
          </NavLink>
          <NavLink to="/map" className="flex flex-col items-center text-[10px] text-[#A7B4C7]">
            <MapIcon className="h-4 w-4" />
            <span>Map</span>
          </NavLink>
          <NavLink
            to="/sos"
            className="flex items-center gap-1 rounded-lg bg-[#EF4444] px-3 py-1.5 text-[11px] font-semibold text-white"
          >
            <ShieldAlert className="h-4 w-4" />
            <span>SOS</span>
          </NavLink>
          <NavLink to="/routes" className="flex flex-col items-center text-[10px] text-[#A7B4C7]">
            <Navigation className="h-4 w-4" />
            <span>Routes</span>
          </NavLink>
          <NavLink to="/teams" className="flex flex-col items-center text-[10px] text-[#A7B4C7]">
            <Truck className="h-4 w-4" />
            <span>Teams</span>
          </NavLink>
        </nav>
      </div>
    </div>
  );
};
