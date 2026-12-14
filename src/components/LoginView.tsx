import { useState } from 'react';
import { ArrowRight, Moon, ShieldCheck, Sparkles, Sun } from 'lucide-react';
import { useMediBridge } from '../context/MediBridgeContext';
import { GenderAvatar } from '../types/medibridge';
import { GENDER_AVATAR_OPTIONS, GenderAvatarIllustration } from './GenderAvatarIllustration';

export function LoginView() {
  const { displayName, gender, loginUser, theme, toggleTheme } = useMediBridge();
  const [name, setName] = useState(displayName || 'Clara');
  const [selectedGender, setSelectedGender] = useState<GenderAvatar>(gender || 'female');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = name.trim();
    if (!cleaned) {
      setError('Please enter your first name so we know how to greet you.');
      return;
    }
    setError(null);
    loginUser(cleaned, selectedGender);
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-gradient-to-br from-[#F2F8F6] via-[#F8FCFB] to-[#E6F4F0] text-[#122628] dark:from-[#0B1517] dark:via-[#0E1C1F] dark:to-[#112426] dark:text-[#E6F1F0] px-4 py-6 sm:px-6">
      {/* Subtle Top Bar */}
      <header className="max-w-4xl w-full mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#0D9488] to-[#2B9CA8] text-white flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-[#122628] dark:text-white">
            MediBridge AI
          </span>
        </div>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="p-2 rounded-xl bg-white/80 dark:bg-[#132426] border border-[#DCEAE7] dark:border-[#1E3235] text-[#3C595C] dark:text-[#C4D9DB] hover:bg-white transition-colors"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </header>

      {/* Centered Calm Sign-In Sanctuary Card */}
      <main className="max-w-4xl w-full mx-auto my-8">
        <div className="rounded-3xl bg-white/95 dark:bg-[#111F22] border border-[#DFECE9] dark:border-[#1D3134] shadow-[0_14px_45px_rgba(13,148,136,0.08)] overflow-hidden grid grid-cols-1 md:grid-cols-12">
          {/* Left Warm Welcome Preview */}
          <div className="md:col-span-5 bg-gradient-to-br from-[#EAF6F3] via-[#F4FAF8] to-[#FCEFF3] dark:from-[#13292B] dark:via-[#122225] dark:to-[#211A20] p-7 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-2">
              <span className="text-xs font-medium text-[#0D9488] dark:text-[#5EEAD4]">
                Personal Wellness Space
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#122628] dark:text-white">
                Welcome back to a calmer mind.
              </h1>
              <p className="text-sm text-[#466366] dark:text-[#A9C2C4] leading-relaxed">
                Sign in with your name and choose an illustrated portrait to personalize your daily sanctuary.
              </p>
            </div>

            {/* Live Welcome Preview Card */}
            <div className="rounded-2xl bg-white/85 dark:bg-[#0E1B1E]/90 border border-white dark:border-[#233B3E] p-4 flex items-center gap-4 shadow-sm">
              <GenderAvatarIllustration gender={selectedGender} size="lg" />
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#0D9488] dark:text-[#5EEAD4]">
                  Greeting preview
                </p>
                <p className="font-display text-lg font-bold text-[#122628] dark:text-white truncate">
                  Hi, {name.trim() || 'Clara'}!
                </p>
                <p className="text-xs text-[#547274] dark:text-[#90AEB0]">
                  Ready to check in today
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2 text-xs text-[#466366] dark:text-[#90AEB0]">
              <ShieldCheck className="w-4 h-4 shrink-0 text-[#0D9488] dark:text-[#5EEAD4] mt-0.5" />
              <span>
                Zero-cost educational wellness app. Entries stay private in your browser (or local MySQL).
              </span>
            </div>
          </div>

          {/* Right Sign-In Form */}
          <form onSubmit={handleSubmit} className="md:col-span-7 p-7 sm:p-8 space-y-6">
            <div className="space-y-1">
              <h2 className="font-display text-xl font-semibold text-[#122628] dark:text-white">
                Sign in to your profile
              </h2>
              <p className="text-xs text-[#547274] dark:text-[#90AEB0]">
                Pick how you would like to be greeted on your home dashboard.
              </p>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="login-name"
                className="block text-xs font-semibold text-[#234144] dark:text-[#C8DFDF]"
              >
                Your First Name
              </label>
              <input
                id="login-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Clara"
                maxLength={40}
                className="w-full px-4 py-3 rounded-2xl text-sm bg-[#F7FBFA] dark:bg-[#0D181A] border border-[#D4E6E2] dark:border-[#243E42] focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
              {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}
            </div>

            <div className="space-y-2.5">
              <span className="block text-xs font-semibold text-[#234144] dark:text-[#C8DFDF]">
                Choose your gender drawing
              </span>
              <div className="grid grid-cols-3 gap-3">
                {GENDER_AVATAR_OPTIONS.map((option) => {
                  const active = selectedGender === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setSelectedGender(option.id)}
                      aria-pressed={active}
                      className={`rounded-2xl p-3 border text-center flex flex-col items-center gap-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] ${
                        active
                          ? 'bg-[#E8F6F3] border-[#0D9488] shadow-sm dark:bg-[#153133] dark:border-[#5EEAD4]'
                          : 'bg-[#F9FCFB] border-[#E2EFEC] hover:border-[#A8D6CE] dark:bg-[#0E1A1C] dark:border-[#1D3134] dark:hover:border-[#2E5256]'
                      }`}
                    >
                      <GenderAvatarIllustration gender={option.id} size="md" />
                      <div>
                        <div className="text-xs font-semibold text-[#122628] dark:text-white">
                          {option.label}
                        </div>
                        <div className="text-[10px] text-[#547274] dark:text-[#90AEB0] hidden sm:block">
                          {option.caption}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold bg-[#0D9488] text-white hover:bg-[#0B7D73] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
              >
                <span>Continue as {name.trim() || 'Clara'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => loginUser('Clara', 'female')}
                className="px-4 py-3 rounded-2xl text-xs font-semibold bg-[#F1F8F6] text-[#0B6E66] hover:bg-[#E2F2EE] dark:bg-[#162C2F] dark:text-[#5EEAD4] transition-colors"
              >
                Quick sign in: Clara
              </button>
            </div>
          </form>
        </div>
      </main>

      <footer className="max-w-4xl w-full mx-auto text-center text-xs text-[#547274] dark:text-[#86A4A6]">
        MediBridge AI · Educational health clarity &amp; gentle wellness support
      </footer>
    </div>
  );
}
