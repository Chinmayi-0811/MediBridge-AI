import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BookOpen,
  FileText,
  Heart,
  Home,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Utensils,
  WifiOff,
  X,
} from 'lucide-react';
import { QUOTA_EXHAUSTED_NOTICE, useMediBridge } from '../context/MediBridgeContext';
import { NavSection } from '../types/medibridge';
import { GenderAvatarIllustration } from './GenderAvatarIllustration';

interface NavItem {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PRIMARY_NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'assistant', label: 'AI Health Assistant', icon: MessageSquare },
  { id: 'claims', label: 'Claim Checker', icon: ShieldCheck },
  { id: 'nutrition', label: 'Nutrition & Habits', icon: Utensils },
  { id: 'womens', label: "Women's Wellness", icon: Heart },
  { id: 'learning', label: 'Health Learning', icon: BookOpen },
  { id: 'report', label: 'Report Companion', icon: FileText },
  { id: 'progress', label: 'My Progress', icon: Activity },
];

const SECTION_LABELS: Record<NavSection, string> = {
  dashboard: 'Home Overview',
  assistant: 'AI Health Assistant',
  claims: 'AI Health Claim Checker',
  nutrition: 'Smart Nutrition & Healthy Habits',
  womens: "Women's Wellness",
  learning: 'Health Learning Center',
  report: 'Medical Report Companion',
  progress: 'My Progress',
  privacy: 'Privacy & Disclaimer',
};

export function Layout({ children }: { children: React.ReactNode }) {
  const {
    activeSection,
    navigate,
    displayName,
    gender,
    logoutUser,
    theme,
    toggleTheme,
    isOnline,
    aiConfigured,
    quotaExhausted,
  } = useMediBridge();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelect = (id: NavSection) => {
    navigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-[#F2F8F6] text-[#122628] dark:bg-[#0B1517] dark:text-[#E6F1F0]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-[264px] lg:flex-col lg:fixed lg:inset-y-0 bg-white/90 backdrop-blur dark:bg-[#101D20] border-r border-[#E2EFEC] dark:border-[#1D3134]">
        <div className="px-6 py-5 border-b border-[#E9F3F0] dark:border-[#1D3134]">
          <button
            type="button"
            onClick={() => handleSelect('dashboard')}
            className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] rounded-lg"
          >
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#0D9488] to-[#2B9CA8] text-white flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-[#122628] dark:text-white whitespace-nowrap">
              MediBridge AI
            </span>
          </button>
          <p className="mt-1.5 text-xs text-[#547274] dark:text-[#90AEB0] leading-snug">
            Understand your health. Make informed choices.
          </p>
        </div>

        <nav aria-label="Primary Navigation" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] ${
                  active
                    ? 'bg-[#E5F5F1] text-[#0B6E66] dark:bg-[#153133] dark:text-[#5EEAD4]'
                    : 'text-[#3C595C] hover:bg-[#F2F9F7] hover:text-[#122628] dark:text-[#A9C2C4] dark:hover:bg-[#162628] dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#E9F3F0] dark:border-[#1D3134] space-y-2">
          <button
            type="button"
            onClick={() => handleSelect('privacy')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
              activeSection === 'privacy'
                ? 'bg-[#E5F5F1] text-[#0B6E66] dark:bg-[#153133] dark:text-[#5EEAD4]'
                : 'text-[#547274] hover:bg-[#F2F9F7] dark:text-[#90AEB0] dark:hover:bg-[#162628]'
            }`}
          >
            <span>Privacy &amp; Disclaimer</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-[#3C595C] bg-[#F2F9F7] hover:bg-[#E4F2EF] dark:bg-[#162628] dark:text-[#C4D9DB] dark:hover:bg-[#1D3235] transition-colors"
          >
            <span>{theme === 'dark' ? 'Dark appearance' : 'Light appearance'}</span>
            {theme === 'dark' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={logoutUser}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-[#547274] hover:bg-[#F2F9F7] hover:text-[#122628] dark:text-[#90AEB0] dark:hover:bg-[#162628] dark:hover:text-white transition-colors"
          >
            <span>Switch user / Sign out</span>
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] bg-white dark:bg-[#101D20] h-full flex flex-col border-r border-[#E2EFEC] dark:border-[#1D3134] shadow-xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E9F3F0] dark:border-[#1D3134]">
              <span className="font-display text-base font-bold text-[#122628] dark:text-white">
                MediBridge AI
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 rounded-lg text-[#3C595C] hover:bg-[#F2F9F7] dark:text-[#A9C2C4] dark:hover:bg-[#162628]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {PRIMARY_NAV.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#E5F5F1] text-[#0B6E66] dark:bg-[#153133] dark:text-[#5EEAD4]'
                        : 'text-[#3C595C] hover:bg-[#F2F9F7] dark:text-[#A9C2C4] dark:hover:bg-[#162628]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-[#E9F3F0] dark:border-[#1D3134] space-y-2">
              <button
                type="button"
                onClick={() => handleSelect('privacy')}
                className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-[#547274] hover:bg-[#F2F9F7] dark:text-[#90AEB0] dark:hover:bg-[#162628]"
              >
                Privacy &amp; Disclaimer
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-[#3C595C] bg-[#F2F9F7] dark:bg-[#162628] dark:text-[#C4D9DB]"
              >
                <span>{theme === 'dark' ? 'Dark appearance' : 'Light appearance'}</span>
                {theme === 'dark' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  logoutUser();
                }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-[#547274] hover:bg-[#F2F9F7] dark:text-[#90AEB0] dark:hover:bg-[#162628]"
              >
                <span>Switch user / Sign out</span>
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 lg:pl-[264px] flex flex-col min-w-0">
        {/* Clean 3-Zone Top Bar */}
        <header className="sticky top-0 z-30 bg-[#F2F8F6]/90 dark:bg-[#0B1517]/90 backdrop-blur border-b border-[#E2EFEC] dark:border-[#1D3134] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#3C595C] hover:bg-white/70 dark:text-[#A9C2C4] dark:hover:bg-[#162628]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <button
                type="button"
                onClick={() => handleSelect('dashboard')}
                className="font-display font-semibold text-[#122628] dark:text-white whitespace-nowrap shrink-0 hover:text-[#0D9488]"
              >
                MediBridge AI
              </button>
              <span className="text-[#8CA8AA] dark:text-[#557477]" aria-hidden="true">
                /
              </span>
              <span className="text-[#547274] dark:text-[#90AEB0] truncate">
                {SECTION_LABELS[activeSection]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleSelect('dashboard')}
              className="hidden sm:inline-flex items-center gap-2 px-2.5 py-1 rounded-xl bg-white/80 dark:bg-[#132426] border border-[#DCEAE7] dark:border-[#1E3235] text-xs font-medium text-[#122628] dark:text-white hover:border-[#0D9488] transition-colors"
            >
              <GenderAvatarIllustration gender={gender} size="xs" />
              <span>Hi, {displayName || 'Clara'}</span>
            </button>

            {activeSection !== 'assistant' && (
              <button
                type="button"
                onClick={() => handleSelect('assistant')}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#0D9488] text-white hover:bg-[#0B7D73] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
              >
                Ask AI Assistant
              </button>
            )}

            <button
              type="button"
              onClick={logoutUser}
              title="Switch user / Sign out"
              aria-label="Switch user or sign out"
              className="p-2 rounded-xl text-[#547274] hover:text-[#122628] hover:bg-white/80 dark:text-[#90AEB0] dark:hover:text-white dark:hover:bg-[#162628] transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-7 max-w-[1220px] w-full mx-auto space-y-8">
          {/* Calm Persistent Safety Notice */}
          <div
            role="note"
            className="flex flex-wrap items-center justify-between gap-3 px-4 py-2 rounded-xl bg-white/70 border border-[#E2EFEC] text-xs text-[#436366] dark:bg-[#101D20] dark:border-[#1D3134] dark:text-[#9AD8D0]"
          >
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-[#0D9488] dark:text-[#5EEAD4]" />
              <span>
                Educational information only. Not a diagnosis or a substitute for professional medical advice.
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleSelect('privacy')}
              className="font-medium underline underline-offset-2 hover:text-[#0B6E66] dark:hover:text-white whitespace-nowrap"
            >
              Safety &amp; Privacy
            </button>
          </div>

          {/* Connectivity / Configuration / Free Quota Notices */}
          {!isOnline && (
            <div
              role="alert"
              className="flex items-start gap-3 px-4 py-3 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-200"
            >
              <WifiOff className="w-4 h-4 mt-0.5 shrink-0" />
              <span>
                You are currently offline. Online AI features are temporarily unavailable, while local habit tracking, cycle notes, and learning modules continue working.
              </span>
            </div>
          )}

          {quotaExhausted && (
            <div
              role="alert"
              className="flex items-start gap-3 px-4 py-3 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-200"
            >
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{QUOTA_EXHAUSTED_NOTICE}</span>
            </div>
          )}

          {!aiConfigured && !quotaExhausted && (
            <div
              role="alert"
              className="flex items-start gap-3 px-4 py-3 rounded-xl bg-sky-50 border border-sky-200 text-sm text-sky-900 dark:bg-sky-950/40 dark:border-sky-800 dark:text-sky-200"
            >
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>
                Live AI features require a free-tier <code className="font-mono">GEMINI_API_KEY</code> configured in the server environment. See the project README for local setup instructions.
              </span>
            </div>
          )}

          {children}
        </main>

        <footer className="px-4 sm:px-6 lg:px-8 py-5 border-t border-[#DCEAE7] dark:border-[#1E3235] text-xs text-[#4D6B6E] dark:text-[#90AEB0]">
          <div className="max-w-[1220px] mx-auto flex flex-wrap items-center justify-between gap-3">
            <span>MediBridge AI · AI-powered health education and wellness support</span>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => handleSelect('privacy')}
                className="hover:text-[#0F2426] dark:hover:text-white underline underline-offset-2"
              >
                Privacy & Disclaimer
              </button>
              <button
                type="button"
                onClick={() => handleSelect('progress')}
                className="hover:text-[#0F2426] dark:hover:text-white underline underline-offset-2"
              >
                My Progress
              </button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
