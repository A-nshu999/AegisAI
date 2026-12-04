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
  LogOut,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useAegis } from '@/context/AegisContext';
import { useAuth } from '@/context/AuthContext';
import { AegisLogo } from '@/components/brand/AegisLogo';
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
  const { user, logout } = useAuth();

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
            'group relative mx-2 flex h-8.5 items-center gap-2.5 rounded-[7px] px-2.5 text-[12.5px] transition-colors duration-150',
            isActive
              ? 'bg-[#36586A] text-white font-medium'
              : 'text-[#E4EBF1] hover:bg-[#344D60] hover:text-white',
            collapsed && 'mx-2 justify-center px-0'
          )
        }
      >
        {({ isActive }) => (
          <>
            {isActive && !collapsed && (
              <span
                aria-hidden="true"
                className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-[#168A96]"
              />
            )}
            <Icon
              className={cn(
                'h-4 w-4 shrink-0 transition-colors',
                isActive ? 'text-white' : 'text-[#9CB2C3] group-hover:text-white'
              )}
              strokeWidth={1.7}
            />
            {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
            {!collapsed && item.badgeCount !== undefined && (
              <span
                className={cn(
                  'rounded-[6px] px-1.5 py-0.5 font-mono-tabular text-[10px] font-semibold',
                  item.criticalBadge
                    ? 'bg-[#D45C61] text-white'
                    : 'bg-[#1D2E3B] text-[#E4EBF1] border border-white/10'
                )}
              >
                {String(item.badgeCount).padStart(2, '0')}
              </span>
            )}
          </>
        )}
      </NavLink>
    );
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#F1F5F8] text-[#172B3D]">
      <CommandPalette />

      {/* Collapsible Authority Sidebar — Dark Slate (#263B4A) */}
      <aside
        className={cn(
          'hidden md:flex shrink-0 flex-col border-r border-[#1F313E] bg-[#263B4A] transition-[width] duration-200',
          collapsed ? 'w-[64px]' : 'w-[240px]'
        )}
      >
        <div className="flex h-13 items-center justify-between border-b border-white/[0.08] px-3.5">
          <Link
            to="/"
            title="Return to AegisAI Home Page"
            className={cn('flex items-center gap-2.5 overflow-hidden', collapsed && 'justify-center w-full')}
          >
            <AegisLogo size={28} tone="dark" className="shrink-0" />
            {!collapsed && (
              <div className="leading-tight">
                <div className="font-display text-[14px] font-semibold tracking-tight text-white">
                  AEGISAI
                </div>
                <div className="text-[10px] font-medium text-[#9CB2C3]">Authority Console</div>
              </div>
            )}
          </Link>
          {!collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label="Collapse sidebar"
              className="rounded-[6px] p-1.5 text-[#9CB2C3] hover:bg-[#344D60] hover:text-white"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {collapsed && (
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            aria-label="Expand sidebar"
            className="flex h-8 items-center justify-center border-b border-white/[0.08] text-[#9CB2C3] hover:bg-[#344D60] hover:text-white"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        )}

        <nav className="flex-1 overflow-y-auto py-3" aria-label="Authority Workspace Navigation">
          {navGroups.map((grp, idx) => (
            <div
              key={grp.title}
              className={cn(idx > 0 && 'mt-3 border-t border-white/[0.08] pt-3')}
            >
              {!collapsed && (
                <div className="mb-1 px-4 font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.1em] text-[#8EA7BA]">
                  {grp.title}
                </div>
              )}
              <div className="space-y-0.5">{grp.items.map(renderNavItem)}</div>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/[0.08] py-2 space-y-0.5">
          {bottomNav.map(renderNavItem)}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[1800] flex md:hidden">
          <div className="fixed inset-0 bg-[#172B3D]/50 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative z-10 flex w-72 flex-col border-r border-[#1F313E] bg-[#263B4A]">
            <div className="flex h-13 items-center justify-between border-b border-white/[0.08] px-4">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 font-display text-[15px] font-semibold text-white"
              >
                <AegisLogo size={24} tone="dark" />
                <span>AEGISAI</span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-[6px] p-1 text-[#9CB2C3] hover:bg-[#344D60] hover:text-white"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-3">
              {navGroups.map((grp, idx) => (
                <div
                  key={grp.title}
                  className={cn(idx > 0 && 'mt-3 border-t border-white/[0.08] pt-3')}
                >
                  <div className="mb-1 px-4 font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.1em] text-[#8EA7BA]">
                    {grp.title}
                  </div>
                  <div className="space-y-0.5">{grp.items.map(renderNavItem)}</div>
                </div>
              ))}
              <div className="mt-3 border-t border-white/[0.08] pt-2">
                {bottomNav.map(renderNavItem)}
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* White Top Workspace Header */}
        <header className="relative z-[1500] flex h-13 shrink-0 items-center justify-between gap-3 border-b border-[#D5E0E8] bg-white px-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-[6px] border border-[#D5E0E8] bg-[#F1F5F8] p-1.5 text-[#172B3D] md:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="hidden 2xl:inline text-[11.5px] font-medium tracking-wide text-[#63778A] border-r border-[#D5E0E8] pr-3 whitespace-nowrap">
              Authority Workspace
            </span>
            <RegionSelector />
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {/* Global Search */}
            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              className="hidden sm:flex h-8 shrink-0 items-center gap-2 rounded-[8px] border border-[#D5E0E8] bg-[#F1F5F8] px-2.5 text-[12px] text-[#63778A] transition-colors hover:border-[#168A96] hover:bg-white hover:text-[#172B3D] whitespace-nowrap"
            >
              <Search className="h-3.5 w-3.5 text-[#8293A3]" />
              <span className="hidden 2xl:inline">Search workspace...</span>
              <span className="2xl:hidden">Search</span>
              <kbd className="rounded-[4px] border border-[#D5E0E8] bg-white px-1.5 py-0.5 font-mono-tabular text-[10px] text-[#63778A]">
                Ctrl+K
              </kbd>
            </button>

            {/* Data Connection Status & Last Sync */}
            <div className="hidden lg:flex h-8 items-center gap-2 rounded-[8px] border border-[#D5E0E8] bg-[#F1F5F8] px-2.5 text-[11px]">
              <span
                className={cn(
                  'h-2 w-2 rounded-full',
                  liveConnected ? 'bg-[#168A96]' : 'bg-[#D69A3B]'
                )}
              />
              <span className="font-semibold text-[#172B3D]">
                {liveConnected ? 'Connected' : 'Degraded'}
              </span>
              <span className="text-[#8293A3]">·</span>
              <span className="font-mono-tabular text-[#63778A]">
                Sync {new Date(lastSyncIso).toTimeString().slice(0, 5)} · {formatIstTime(now)} IST
              </span>
            </div>

            {/* Authority Role */}
            <button
              type="button"
              onClick={() =>
                setUserRole(userRole === 'AUTHORITY_COORDINATOR' ? 'CITIZEN' : 'AUTHORITY_COORDINATOR')
              }
              title="Toggle operational view role"
              className={cn(
                'hidden xl:flex h-8 items-center gap-1.5 rounded-[8px] border px-2.5 text-[11px] font-semibold transition-colors',
                userRole === 'AUTHORITY_COORDINATOR'
                  ? 'border-[#168A96]/30 bg-[#E8F3F4] text-[#168A96]'
                  : 'border-[#329779]/30 bg-[#E8F4EF] text-[#329779]'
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
              className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#D5E0E8] bg-white text-[#63778A] transition-colors hover:border-[#168A96] hover:bg-[#EAF0F5] hover:text-[#172B3D]"
            >
              <RefreshCw className={cn('h-3.5 w-3.5', isSyncing && 'animate-spin text-[#168A96]')} />
            </button>

            {/* Notification Center */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Notifications"
                className="relative flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#D5E0E8] bg-white text-[#63778A] transition-colors hover:border-[#168A96] hover:bg-[#EAF0F5] hover:text-[#172B3D]"
              >
                <Bell className="h-3.5 w-3.5" />
                {unreadNotifs > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#D45C61] px-1 font-mono-tabular text-[9.5px] font-bold text-white">
                    {unreadNotifs}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 top-10 z-[1500] w-80 rounded-[12px] border border-[#D5E0E8] bg-white p-3 shadow-[0_16px_40px_rgba(23,43,61,0.14)]">
                  <div className="mb-2 flex items-center justify-between border-b border-[#E4EBF1] pb-2">
                    <span className="font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-[#63778A]">
                      Notification Center ({region.code})
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-[11px] text-[#8293A3] hover:text-[#172B3D]"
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
                          'block w-full rounded-[8px] border border-[#E4EBF1] bg-white p-2.5 text-left transition-colors hover:bg-[#EAF0F5]',
                          !n.read && 'border-l-2 border-l-[#D45C61] bg-[#F1F5F8]'
                        )}
                      >
                        <div className="flex items-center justify-between font-mono-tabular text-[10px]">
                          <span className="font-semibold text-[#168A96]">{n.regionCode}</span>
                          <span className="text-[#63778A]">{n.severity}</span>
                        </div>
                        <div className="mt-0.5 text-[12px] font-medium text-[#172B3D]">{n.title}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile & Sign Out */}
            <div className="hidden sm:flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => navigate('/profile')}
                aria-label="Open User Profile"
                className="flex h-8 items-center gap-2 rounded-[8px] border border-[#D5E0E8] bg-white px-2.5 text-[12px] text-[#172B3D] transition-colors hover:border-[#168A96] hover:bg-[#EAF0F5]"
              >
                <User className="h-3.5 w-3.5 text-[#168A96]" />
                <span className="hidden xl:inline font-medium">
                  {user?.employeeId || user?.fullName || 'EOC-OPS'}
                </span>
              </button>
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  navigate('/auth');
                }}
                aria-label="Sign Out"
                title="Sign Out"
                className="flex h-8 items-center justify-center rounded-[8px] border border-[#D5E0E8] bg-white px-2 text-[12px] text-[#63778A] transition-colors hover:border-[#D45C61] hover:bg-[#FCEBEC] hover:text-[#D45C61]"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden pb-16 md:pb-0">
          <Outlet />
        </main>

        {/* Mobile Bottom Navigation */}
        <nav
          aria-label="Mobile Authority Navigation"
          className="fixed bottom-0 left-0 right-0 z-[1400] flex h-14 items-center justify-around border-t border-[#D5E0E8] bg-white px-2 shadow-[0_-4px_12px_rgba(23,43,61,0.06)] md:hidden"
        >
          <NavLink to="/command" className="flex flex-col items-center text-[10px] font-medium text-[#63778A] hover:text-[#168A96]">
            <LayoutDashboard className="h-4 w-4" />
            <span>Command</span>
          </NavLink>
          <NavLink to="/map" className="flex flex-col items-center text-[10px] font-medium text-[#63778A] hover:text-[#168A96]">
            <MapIcon className="h-4 w-4" />
            <span>Map</span>
          </NavLink>
          <NavLink
            to="/sos"
            className="flex items-center gap-1 rounded-[8px] bg-[#D45C61] px-3 py-1.5 text-[11px] font-semibold text-white"
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>SOS</span>
          </NavLink>
          <NavLink to="/routes" className="flex flex-col items-center text-[10px] font-medium text-[#63778A] hover:text-[#168A96]">
            <Navigation className="h-4 w-4" />
            <span>Routes</span>
          </NavLink>
          <NavLink to="/teams" className="flex flex-col items-center text-[10px] font-medium text-[#63778A] hover:text-[#168A96]">
            <Truck className="h-4 w-4" />
            <span>Teams</span>
          </NavLink>
        </nav>
      </div>
    </div>
  );
};
