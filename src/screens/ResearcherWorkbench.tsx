import React, { useState } from 'react';
import { AlertCircle, AlertTriangle } from 'lucide-react';
import { AppView } from '../types/lims';
import { useLims } from '../context/LimsContext';
import { LimsShell } from '../components/LimsShell';

interface ResearcherWorkbenchProps {
  onNavigate: (view: AppView, heatId?: string) => void;
}

type WbTab = 'all' | 'prep' | 'test' | 'repeat';

export function ResearcherWorkbench({ onNavigate }: ResearcherWorkbenchProps) {
  const { state } = useLims();
  const [gpmsFilter, setGpmsFilter] = useState('ALL');
  const [activeTab, setActiveTab] = useState<WbTab>('all');

  const counts = {
    all: state.workbenchItems.length,
    prep: state.workbenchItems.filter((i) => i.type === 'prep').length,
    test: state.workbenchItems.filter((i) => i.type === 'test').length,
    repeat: state.workbenchItems.filter((i) => i.type === 'repeat').length,
  };

  const rows = state.workbenchItems.filter((item) => {
    const matchTab = activeTab === 'all' || item.type === activeTab;
    const matchGpms = gpmsFilter === 'ALL' || item.gpms === gpmsFilter;
    return matchTab && matchGpms;
  });

  return (
    <LimsShell activeView="workbench" onNavigate={onNavigate}>
      {/* Page Header + Dashboard View Switcher */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="font-mono text-mono-sm text-light-secondary">
              RESEARCHER WORKBENCH · DR. A. PATHAK
            </span>
            <div className="inline-flex items-center rounded border border-light-outline-variant bg-light-surface-container-lowest p-0.5">
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="px-gutter-sm py-gutter-xs rounded font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                Lab Operations
              </button>
              <button
                type="button"
                onClick={() => onNavigate('workbench')}
                className="px-gutter-sm py-gutter-xs rounded font-label text-label-sm bg-light-primary text-light-on-primary cursor-pointer"
              >
                My Workbench
              </button>
            </div>
          </div>
          <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
            Sample Prep, Tests, Repeat Runs &amp; Project Outcomes
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose text-pretty">
            Track your specimen preparation, active tests, measured results, repeat test
            justifications, GPMS 2.0 project outcomes, and technical cautions in one view.
          </p>
        </div>

        <div className="flex flex-col gap-gutter-xs w-full lg:w-80">
          <label
            htmlFor="gpms-filter"
            className="font-label text-label-md text-light-on-surface"
          >
            Filter by GPMS 2.0 Project
          </label>
          <select
            id="gpms-filter"
            value={gpmsFilter}
            onChange={(e) => setGpmsFilter(e.target.value)}
            className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <option value="ALL">All My GPMS 2.0 Projects (2 Active)</option>
            <option value="GPMS-2026-104">GPMS-2026-104 · H₂ Sour Service Linepipe</option>
            <option value="GPMS-2026-089">GPMS-2026-089 · Next-Gen UHSS Formability</option>
          </select>
        </div>
      </section>

      {/* Glanceable KPI Strip */}
      <section
        aria-label="Researcher workload summary"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch"
      >
        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Samples in Preparation
          </span>
          <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            6
          </span>
          <span className="font-mono text-mono-sm text-light-secondary">
            EDM CUT · POLISH · H₂ CHARGE
          </span>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Tests &amp; Results Logged
          </span>
          <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            {18 + Math.max(0, state.workbenchItems.length - 6)}
          </span>
          <span className="font-mono text-mono-sm text-light-secondary">
            14 COMPLETED · {4 + Math.max(0, state.workbenchItems.length - 6)} IN LAB
          </span>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Repeat Tests Tracked
          </span>
          <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            {counts.repeat + 1}
          </span>
          <span className="font-mono text-mono-sm text-light-on-surface-variant">
            COIL TAIL · ZSTD RE-EXTRACT
          </span>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Active Project Cautions
          </span>
          <span className="font-headline text-headline-lg text-light-primary tabular-nums">
            2
          </span>
          <span className="font-mono text-mono-sm text-light-primary">
            1 KAM ALERT · 1 CCHP HER
          </span>
        </article>
      </section>

      {/* Project Outcomes & Researcher Cautions */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <div className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-light-secondary">
                GPMS 2.0 OUTCOME TRACKING
              </span>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Project Outcomes &amp; Target Compliance
              </h2>
            </div>
            <span className="font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded bg-light-secondary/10 border border-light-secondary/20 text-light-secondary tabular-nums">
              88% MILESTONE COMPLETE
            </span>
          </div>

          <div className="flex flex-col gap-gutter-md">
            <article className="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-sm">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-md text-light-on-surface">
                  GPMS-2026-104 · H₂-Resistant Sour Service Linepipe (X70)
                </span>
                <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
                  OUTCOME: ON TRACK
                </span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                HT-2026-8841 (TSJ) and R-20261218-02 (Gleeble) both meet YS ≥ 485 MPa (518 MPa)
                and D_eff ≤ 2.0e-11 (1.42e-11). Ready for TSJ LD2 commercial sign-off.
              </p>
              <div className="w-full h-2 rounded-full bg-light-surface-container-highest overflow-hidden">
                <div className="h-full rounded-full bg-light-secondary" style={{ width: '92%' }} />
              </div>
            </article>

            <article className="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-sm">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-md text-light-on-surface">
                  GPMS-2026-089 · Next-Gen UHSS DP780/980 Formability
                </span>
                <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                  OUTCOME: PILOT MELT NEEDED
                </span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                R-20261215-01 (795°C soak) achieved 41% Hole Expansion, but TSK plant heat
                HT-2026-8744 is marginal at 33%. Commission +0.15% Cr R-series melt before OEM
                trial.
              </p>
              <div className="w-full h-2 rounded-full bg-light-surface-container-highest overflow-hidden">
                <div className="h-full rounded-full bg-light-primary" style={{ width: '68%' }} />
              </div>
            </article>
          </div>
        </div>

        <aside className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs border-b border-light-outline-variant pb-gutter-md">
            <span className="font-mono text-mono-sm text-light-primary">
              TECHNICAL &amp; PROCESS CAUTIONS
            </span>
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Active Cautions &amp; Quality Flags
            </h2>
          </div>

          <div
            role="alert"
            className="p-gutter-md rounded bg-light-error-container border border-light-primary flex items-start gap-gutter-sm"
          >
            <AlertTriangle
              className="w-5 h-5 text-light-on-error-container shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-error-container">
                Caution: High KAM (0.79°) on HT-2026-8612 (TSM)
              </span>
              <p className="font-body text-body-sm text-light-on-error-container text-pretty">
                Banded pearlite and D_eff 2.64e-11 failed sour spec. Exclude from GPMS-2026-104
                commercialization; do not use for Welding HAZ trials.
              </p>
            </div>
          </div>

          <div className="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant flex items-start gap-gutter-sm">
            <AlertCircle
              className="w-5 h-5 text-light-primary shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Caution: CCHP Edge-Cracking Risk on HT-2026-8744
              </span>
              <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                Elongated M-A islands (aspect ratio &gt; 3.2) detected at 1/4-thickness. Repeat
                annealing verification required before customer coil release.
              </p>
            </div>
          </div>
        </aside>
      </section>

      {/* Sample Prep, Tests, Results & Repeat Tests Table */}
      <section
        aria-label="Researcher sample preparation and test tracker"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded flex flex-col"
      >
        <div className="p-gutter-lg border-b border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-sm" role="tablist">
            {(
              [
                { key: 'all', label: `All Items (${counts.all})` },
                { key: 'prep', label: `Sample Prep (${counts.prep})` },
                { key: 'test', label: `Tests & Results (${counts.test})` },
                { key: 'repeat', label: `Repeat Tests (${counts.repeat})` },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-gutter-md py-gutter-xs rounded font-label text-label-md cursor-pointer transition-colors duration-state-change ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('test-request')}
            className="font-label text-label-md text-light-primary hover:underline cursor-pointer text-left"
          >
            Log New or Repeat Test →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                <th className="py-gutter-md px-gutter-md font-label text-label-md text-light-on-surface-variant">
                  Sample &amp; Heat ID
                </th>
                <th className="py-gutter-md px-gutter-md font-label text-label-md text-light-on-surface-variant">
                  Sample Preparation
                </th>
                <th className="py-gutter-md px-gutter-md font-label text-label-md text-light-on-surface-variant">
                  Test / Repeat Type
                </th>
                <th className="py-gutter-md px-gutter-md font-label text-label-md text-light-on-surface-variant">
                  Result &amp; GPMS 2.0 Link
                </th>
                <th className="py-gutter-md px-gutter-md font-label text-label-md text-light-on-surface-variant text-right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-gutter-xl px-gutter-lg text-center font-body text-body-sm text-light-on-surface-variant"
                  >
                    No workbench items match the selected filter.
                  </td>
                </tr>
              ) : (
                rows.map((item) => {
                  const isCaution = item.result.includes('CAUTION');
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-light-surface-container-low/60 transition-colors duration-state-change"
                    >
                      <td className="py-gutter-md px-gutter-md">
                        <div className="flex flex-col">
                          <span className="font-mono text-mono-md text-light-primary tabular-nums">
                            {item.sample}
                          </span>
                          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                            {item.heatLabel}
                          </span>
                        </div>
                      </td>
                      <td className="py-gutter-md px-gutter-md font-body text-body-sm text-light-on-surface">
                        {item.prep}
                      </td>
                      <td className="py-gutter-md px-gutter-md font-mono text-mono-sm text-light-on-surface-variant">
                        {item.test}
                      </td>
                      <td className="py-gutter-md px-gutter-md">
                        <div className="flex flex-col gap-gutter-xs">
                          <span
                            className={`font-body text-body-sm ${
                              isCaution ? 'text-light-primary font-medium' : 'text-light-on-surface'
                            }`}
                          >
                            {item.result}
                          </span>
                          <span className="font-mono text-mono-sm text-light-secondary">
                            {item.gpms}
                          </span>
                        </div>
                      </td>
                      <td className="py-gutter-md px-gutter-md text-right">
                        <button
                          type="button"
                          onClick={() => onNavigate(item.targetView, item.heatId)}
                          className="inline-flex items-center px-gutter-sm py-gutter-xs rounded border border-light-outline-variant hover:border-light-primary text-light-primary font-label text-label-sm transition-colors duration-state-change cursor-pointer whitespace-nowrap"
                        >
                          {item.actionLabel}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </LimsShell>
  );
}
