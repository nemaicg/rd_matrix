import React, { useState } from 'react';
import { Hexagon, Menu, Plus, X } from 'lucide-react';
import { AppView } from '../types/lims';

interface LimsShellProps {
  activeView: AppView;
  onNavigate: (view: AppView, heatId?: string) => void;
  children: React.ReactNode;
  maxWidthClass?: string;
}

const NAV_ITEMS: Array<{ view: AppView; label: string; alsoMatch?: AppView[] }> = [
  { view: 'dashboard', label: 'Dashboard', alsoMatch: ['workbench'] },
  { view: 'registry', label: 'Heat Registry' },
  { view: 'heat-detail', label: 'Heat Record' },
  { view: 'test-request', label: 'Test Request' },
  { view: 'pilot-melt', label: 'Pilot Melt' },
  { view: 'analytics', label: 'Analytics' },
];

export function LimsShell({
  activeView,
  onNavigate,
  children,
  maxWidthClass = 'max-w-7xl',
}: LimsShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (view: AppView) => {
    setMobileOpen(false);
    onNavigate(view);
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Shared LIMS App Shell Header */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-page-margin py-gutter-md flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-lg min-w-0">
            <button
              type="button"
              onClick={() => handleNav('showcase')}
              className="shrink-0 flex items-center gap-gutter-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary rounded text-left cursor-pointer"
            >
              <div className="w-9 h-9 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
                <Hexagon className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="flex flex-col">
                <span className="font-headline text-title-lg text-light-on-surface leading-none whitespace-nowrap">
                  MaTRIx LIMS
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">
                  PRODUCTION MIS LINKED
                </span>
              </div>
            </button>

            <nav aria-label="LIMS navigation" className="hidden md:flex items-center gap-gutter-md">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  activeView === item.view ||
                  (item.alsoMatch && item.alsoMatch.includes(activeView));
                return (
                  <button
                    key={item.view}
                    type="button"
                    onClick={() => handleNav(item.view)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`font-label text-label-md py-gutter-xs transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'text-light-primary border-b-2 border-light-primary'
                        : 'text-light-on-surface-variant hover:text-light-on-surface border-b-2 border-transparent'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="shrink-0 flex items-center gap-gutter-md">
            <span
              role="status"
              className="hidden lg:inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant whitespace-nowrap shrink-0"
            >
              <span
                className="inline-block w-2 h-2 rounded-full bg-light-secondary"
                aria-hidden="true"
              />
              <span className="font-mono text-mono-sm">MIS SYNC: LIVE</span>
            </span>

            <button
              type="button"
              onClick={() => handleNav('test-request')}
              className="hidden sm:inline-flex items-center justify-center gap-gutter-sm bg-light-primary text-light-on-primary hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary px-gutter-lg py-gutter-sm rounded transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span className="font-label text-label-lg">New Test Request</span>
            </button>

            <button
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMobileOpen((v) => !v)}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-light-outline-variant bg-light-surface-container-lowest px-4 py-gutter-md flex flex-col gap-gutter-xs">
            {NAV_ITEMS.map((item) => {
              const isActive =
                activeView === item.view ||
                (item.alsoMatch && item.alsoMatch.includes(activeView));
              return (
                <button
                  key={item.view}
                  type="button"
                  onClick={() => handleNav(item.view)}
                  className={`text-left px-gutter-md py-gutter-sm rounded font-label text-label-lg cursor-pointer ${
                    isActive
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface hover:bg-light-surface-container-low'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleNav('workbench')}
              className={`text-left px-gutter-md py-gutter-sm rounded font-label text-label-lg cursor-pointer ${
                activeView === 'workbench'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface hover:bg-light-surface-container-low'
              }`}
            >
              My Workbench
            </button>
            <button
              type="button"
              onClick={() => handleNav('architecture')}
              className={`text-left px-gutter-md py-gutter-sm rounded font-label text-label-lg cursor-pointer ${
                activeView === 'architecture'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface hover:bg-light-surface-container-low'
              }`}
            >
              Flowchart &amp; UI Spec
            </button>
            <button
              type="button"
              onClick={() => handleNav('showcase')}
              className="text-left px-gutter-md py-gutter-sm rounded font-label text-label-lg text-light-secondary hover:bg-light-surface-container-low cursor-pointer"
            >
              MaTRIx Public Home
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main
        className={`flex-1 ${maxWidthClass} w-full mx-auto px-4 sm:px-page-margin py-10 md:py-section flex flex-col gap-gutter-xl`}
      >
        {children}
      </main>

      {/* Shared LIMS Footer */}
      <footer className="bg-light-surface-container-lowest border-t border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-page-margin py-gutter-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-md">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Tata Steel R&amp;D MaTRIx · Integrated Laboratory Management System
            </span>
            <button
              type="button"
              onClick={() => handleNav('architecture')}
              className={`font-label text-label-sm hover:underline cursor-pointer ${
                activeView === 'architecture'
                  ? 'text-light-primary'
                  : 'text-light-secondary'
              }`}
            >
              Process Flowchart &amp; UI Spec
            </button>
            <button
              type="button"
              onClick={() => handleNav('showcase')}
              className="font-label text-label-sm text-light-on-surface-variant hover:text-light-primary hover:underline cursor-pointer"
            >
              MaTRIx Home
            </button>
          </div>
          <span className="font-mono text-mono-sm text-light-on-surface-variant">
            PRODUCTION MIS · ISO/IEC 17025
          </span>
        </div>
      </footer>
    </div>
  );
}
