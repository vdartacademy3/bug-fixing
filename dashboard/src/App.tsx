import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { useAuthStore } from './stores/authStore';
import { LoginModal } from './components/LoginModal';
import {
  Users,
  HeartHandshake,
  HelpCircle,
  Bell,
  Clock,
  LogOut,
  Sparkles,
  User,
  MonitorDown,
} from 'lucide-react';

const EmployeeManagementModule = lazy(() =>
  import('./components/EmployeeManagementModule').then((m) => ({ default: m.EmployeeManagementModule }))
);
const HRAttendanceModule = lazy(() =>
  import('./components/HRAttendanceModule').then((m) => ({ default: m.HRAttendanceModule }))
);
const QuestionManagementModule = lazy(() =>
  import('./components/QuestionManagementModule').then((m) => ({ default: m.QuestionManagementModule }))
);
const SentimentAnalyticsModule = lazy(() =>
  import('./components/SentimentAnalyticsModule').then((m) => ({ default: m.SentimentAnalyticsModule }))
);
const RemindersManagementModule = lazy(() =>
  import('./components/RemindersManagementModule').then((m) => ({ default: m.RemindersManagementModule }))
);
const EmployeePortalModule = lazy(() =>
  import('./components/EmployeePortalModule').then((m) => ({ default: m.EmployeePortalModule }))
);
const DownloadDesktopModule = lazy(() =>
  import('./components/DownloadDesktopModule').then((m) => ({ default: m.DownloadDesktopModule }))
);

function isDownloadRoute(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.location.pathname.toLowerCase().endsWith('/download') ||
    window.location.hash.toLowerCase() === '#download' ||
    new URLSearchParams(window.location.search).get('page') === 'download'
  );
}

const ModuleFallback: React.FC = () => (
  <div className="py-16 flex flex-col items-center justify-center gap-3 text-xs text-vcamp-muted">
    <div className="w-7 h-7 rounded-full border-2 border-vcamp-primary border-t-transparent animate-spin" />
    <span>Loading module...</span>
  </div>
);

export const App: React.FC = () => {
  const { isAuthenticated, employee, logout, checkAuth } = useAuthStore();
  const isAdmin = employee?.role === 'ADMIN' || employee?.role === 'SUPER_ADMIN';
  const [activeTab, setActiveTab] = useState<string>(() =>
    isDownloadRoute() ? 'download' : 'companion'
  );
  const [showPublicDownload, setShowPublicDownload] = useState<boolean>(() => isDownloadRoute());
  const [showLoginModal, setShowLoginModal] = useState(false);

  useEffect(() => {
    checkAuth().then((authed) => {
      if (!authed && !isDownloadRoute()) {
        setShowLoginModal(true);
      }
    });

    const handleUnauthorized = () => {
      setShowPublicDownload(false);
      setShowLoginModal(true);
    };
    window.addEventListener('vcamp:dashboard-unauthorized', handleUnauthorized);
    return () => window.removeEventListener('vcamp:dashboard-unauthorized', handleUnauthorized);
  }, []);

  const navItems = useMemo(
    () =>
      isAdmin
        ? [
            { id: 'employees', label: 'Employee Directory', icon: Users },
            { id: 'attendance', label: 'HR Attendance & Devices', icon: Clock },
            { id: 'questions', label: 'AI Question Management', icon: HelpCircle },
            { id: 'sentiment', label: 'Sentiment Analytics', icon: HeartHandshake },
            { id: 'reminders', label: 'Reminders & Alerts', icon: Bell },
            { id: 'download', label: 'Desktop App (.EXE)', icon: MonitorDown },
          ]
        : [
            { id: 'companion', label: 'My Companion', icon: Sparkles },
            { id: 'avatar', label: 'Avatar', icon: Users },
            { id: 'account', label: 'Account', icon: User },
            { id: 'download', label: 'Desktop App (.EXE)', icon: MonitorDown },
          ],
    [isAdmin]
  );

  useEffect(() => {
    const validIds = new Set(navItems.map((i) => i.id));
    if (!validIds.has(activeTab) && navItems.length > 0) {
      setActiveTab(navItems[0].id);
    }
  }, [navItems, activeTab]);

  const openDownloadPage = () => {
    setShowLoginModal(false);
    setShowPublicDownload(true);
    setActiveTab('download');
  };

  return (
    <div className="min-h-screen bg-white text-vcamp-text flex flex-col font-sans">
      {/* Login Gate Modal */}
      <LoginModal
        isOpen={!showPublicDownload && (showLoginModal || !isAuthenticated)}
        onSuccess={() => {
          setShowLoginModal(false);
          setShowPublicDownload(false);
        }}
        onOpenDownload={openDownloadPage}
      />

      {/* Top Corporate Header */}
      <header className="border-b border-vcamp-border bg-white px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 relative z-10">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-vcamp-primary flex items-center justify-center text-white font-extrabold text-lg shadow-sm shrink-0">
            V
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-bold text-vcamp-text flex flex-wrap items-center gap-2">
              <span>{isAdmin ? 'VDart Companion (VCamp) HR Console' : 'VDart Companion (VCamp)'}</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-vcamp-secondary text-vcamp-primary border border-blue-200 font-semibold uppercase tracking-wider whitespace-nowrap shrink-0">
                {isAdmin ? 'HR Portal' : 'My Companion'}
              </span>
            </h1>
            <p className="text-[11px] text-vcamp-muted">
              {isAdmin
                ? 'Employee Allocation, Contextual Question Management & Privacy-Preserving Wellbeing Insights'
                : 'Personal 3D Avatar Customization, Companion Nickname & Desktop Windows App'}
            </p>
          </div>
        </div>

        {/* User Badge & Actions */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={openDownloadPage}
            data-testid="header-download-exe-btn"
            className={`px-3 py-2 rounded-xl border text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'download' && (isAuthenticated || showPublicDownload)
                ? 'bg-vcamp-secondary border-blue-200 text-vcamp-primary'
                : 'bg-white hover:bg-slate-50 border-vcamp-border text-vcamp-text'
            }`}
          >
            <MonitorDown className="w-3.5 h-3.5 text-vcamp-primary shrink-0" />
            <span>Download Desktop (.EXE)</span>
          </button>

          {isAuthenticated && employee ? (
            <div className="flex items-center gap-2.5 bg-slate-50 border border-vcamp-border rounded-xl px-3 py-1.5 text-xs">
              <div className="w-7 h-7 rounded-lg bg-vcamp-secondary border border-blue-200 flex items-center justify-center text-vcamp-primary font-bold">
                {employee.full_name?.charAt(0) || 'U'}
              </div>
              <div className="hidden sm:block">
                <div className="font-semibold text-vcamp-text leading-tight">{employee.full_name}</div>
                <div className="text-[10px] text-vcamp-primary font-mono leading-tight">
                  {isAdmin && employee.employee_code ? `${employee.employee_code} • ` : ''}
                  {employee.role}
                </div>
              </div>
              <button
                onClick={() => {
                  setShowPublicDownload(false);
                  void logout();
                }}
                className="ml-2 p-1.5 text-vcamp-muted hover:text-vcamp-error transition-colors rounded-lg hover:bg-red-50"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                setShowPublicDownload(false);
                setShowLoginModal(true);
              }}
              data-testid="header-signin-btn"
              className="px-4 py-2 rounded-xl bg-vcamp-primary hover:bg-vcamp-primaryHover text-white font-semibold text-xs whitespace-nowrap"
            >
              Sign In
            </button>
          )}
        </div>
      </header>

      {/* Main Layout Container */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-12 gap-6">
        {/* Role-Based Navigation Sidebar */}
        <nav className="col-span-12 lg:col-span-3 lg:sticky lg:top-6 lg:self-start flex flex-col justify-between space-y-4">
          <div className="space-y-1">
            <div className="text-[11px] font-bold text-vcamp-muted uppercase tracking-wider px-3 mb-2">
              {!isAuthenticated ? 'Desktop Installer' : isAdmin ? 'HR Modules' : 'Personal Settings'}
            </div>

            {!isAuthenticated ? (
              <button
                type="button"
                onClick={openDownloadPage}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-vcamp-secondary text-vcamp-primary border border-blue-200"
              >
                <MonitorDown className="w-4 h-4 shrink-0" />
                <span className="truncate">Desktop App (.EXE)</span>
              </button>
            ) : (
              navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setShowPublicDownload(false);
                      setActiveTab(item.id);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-vcamp-secondary text-vcamp-primary border border-blue-200'
                        : 'text-vcamp-muted hover:text-vcamp-text hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })
            )}

            {!isAdmin && isAuthenticated && (
              <button
                onClick={() => {
                  setShowPublicDownload(false);
                  void logout();
                }}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-vcamp-error hover:bg-red-50 transition-all"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>Logout</span>
              </button>
            )}
          </div>
        </nav>

        {/* Strict Role-Gated Content Viewport */}
        <main className="col-span-12 lg:col-span-9 bg-slate-50 border border-vcamp-border rounded-2xl p-4 sm:p-6 min-w-0">
          {!isAuthenticated && showPublicDownload ? (
            <Suspense fallback={<ModuleFallback />}>
              <DownloadDesktopModule />
            </Suspense>
          ) : !isAuthenticated ? (
            <div className="py-20 text-center space-y-3">
              <p className="text-xs text-vcamp-muted">
                Sign in with your VDart Companion account to load your workspace, or download the Windows Desktop App.
              </p>
              <button
                type="button"
                onClick={openDownloadPage}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-vcamp-primary hover:bg-vcamp-primaryHover text-white font-semibold text-xs"
              >
                <MonitorDown className="w-4 h-4" />
                <span>Download VCamp Setup (.EXE)</span>
              </button>
            </div>
          ) : (
            <Suspense fallback={<ModuleFallback />}>
              {activeTab === 'download' ? (
                <DownloadDesktopModule />
              ) : isAdmin ? (
                <>
                  {activeTab === 'employees' && <EmployeeManagementModule />}
                  {activeTab === 'attendance' && <HRAttendanceModule />}
                  {activeTab === 'questions' && <QuestionManagementModule />}
                  {activeTab === 'sentiment' && <SentimentAnalyticsModule />}
                  {activeTab === 'reminders' && <RemindersManagementModule />}
                </>
              ) : (
                <EmployeePortalModule
                  activeSection={
                    (['companion', 'avatar', 'account'].includes(activeTab)
                      ? activeTab
                      : 'companion') as 'companion' | 'avatar' | 'account'
                  }
                  onNavigate={(sec) => setActiveTab(sec)}
                />
              )}
            </Suspense>
          )}
        </main>
      </div>
    </div>
  );
};
export default App;
