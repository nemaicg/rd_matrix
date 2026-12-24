import React, { useState } from 'react';
import { AppView } from '../types/lims';
import { useLims } from '../context/LimsContext';
import { LimsShell } from '../components/LimsShell';

interface LabDashboardProps {
  onNavigate: (view: AppView, heatId?: string) => void;
}

const THROUGHPUT_MONTHS = [
  { label: 'JUL', value: 268, heightPct: 62, tone: 'bg-light-secondary/40' },
  { label: 'AUG', value: 284, heightPct: 68, tone: 'bg-light-secondary/50' },
  { label: 'SEP', value: 295, heightPct: 74, tone: 'bg-light-secondary/65' },
  { label: 'OCT', value: 310, heightPct: 82, tone: 'bg-light-secondary/80' },
  { label: 'NOV', value: 300, heightPct: 78, tone: 'bg-light-secondary/75' },
  { label: 'DEC', value: 342, heightPct: 96, tone: 'bg-light-primary', isCurrent: true },
];

export function LabDashboard({ onNavigate }: LabDashboardProps) {
  const { state } = useLims();
  const [groupFilter, setGroupFilter] = useState('ALL');
  const [period, setPeriod] = useState<'DEC' | 'Q4'>('DEC');

  const mult = period === 'Q4' ? 3 : 1;

  const eqFiltered = state.equipment.filter(
    (e) => groupFilter === 'ALL' || e.group === groupFilter
  );

  const sampleFiltered = state.samplePipeline.filter(
    (s) => groupFilter === 'ALL' || s.group === groupFilter
  );

  const addedSamplesCount = Math.max(0, state.samplePipeline.length - 5);
  const kpiSamples = 184 + addedSamplesCount;
  const kpiTests = (period === 'Q4' ? 952 : 342);
  const kpiLoad = eqFiltered.length
    ? Math.round(eqFiltered.reduce((sum, e) => sum + e.load, 0) / eqFiltered.length)
    : 82;

  return (
    <LimsShell activeView="dashboard" onNavigate={onNavigate}>
      {/* Page Header & Filter Bar */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="font-mono text-mono-sm text-light-secondary">
              OPERATIONS TELEMETRY · 6 R&amp;D GROUPS + EXTERNAL LABS
            </span>
            <div className="inline-flex items-center rounded border border-light-outline-variant bg-light-surface-container-lowest p-0.5">
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="px-gutter-sm py-gutter-xs rounded font-label text-label-sm bg-light-primary text-light-on-primary cursor-pointer"
              >
                Lab Operations
              </button>
              <button
                type="button"
                onClick={() => onNavigate('workbench')}
                className="px-gutter-sm py-gutter-xs rounded font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                My Workbench
              </button>
            </div>
          </div>
          <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
            MaTRIx LIMS Operations &amp; Equipment Dashboard
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose text-pretty">
            Live sample tracking across processing stages, equipment load and engagement, monthly
            testing throughput, and average turnaround time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <label htmlFor="group-filter" className="sr-only">
            Filter by R&amp;D Group
          </label>
          <select
            id="group-filter"
            value={groupFilter}
            onChange={(e) => setGroupFilter(e.target.value)}
            className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <option value="ALL">All 6 R&amp;D Groups + External</option>
            <option value="Product Characterization">Product Characterization</option>
            <option value="Product Development">Product Development</option>
            <option value="Surface & Coating">Surface &amp; Coating</option>
            <option value="Product Application">Product Application</option>
            <option value="Welding & Joining">Welding &amp; Joining</option>
            <option value="NDT">NDT Group</option>
          </select>

          <label htmlFor="period-select" className="sr-only">
            Select reporting period
          </label>
          <select
            id="period-select"
            value={period}
            onChange={(e) => setPeriod(e.target.value as 'DEC' | 'Q4')}
            className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <option value="DEC">December 2026</option>
            <option value="Q4">Q4 2026 (Oct–Dec)</option>
          </select>
        </div>
      </section>

      {/* Glanceable KPI Strip */}
      <section
        aria-label="Laboratory operations KPIs"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch"
      >
        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Active Samples Tracked
          </span>
          <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            {kpiSamples}
          </span>
          <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
            48 IN TESTING · 16 CCHP
          </span>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-variant">
            {period === 'Q4' ? 'Tests Completed / Quarter' : 'Tests Completed / Month'}
          </span>
          <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            {kpiTests}
          </span>
          <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
            {period === 'Q4' ? '+11% VS Q3 2026' : '+14% VS PRIOR MONTH'}
          </span>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Avg. Testing Turnaround
          </span>
          <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            3.8 Days
          </span>
          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            SLA TARGET ≤ 4.5 DAYS
          </span>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Overall Equipment Load
          </span>
          <span className="font-headline text-headline-lg text-light-primary tabular-nums">
            {kpiLoad}%
          </span>
          <span className="font-mono text-mono-sm text-light-primary tabular-nums">
            24 INSTRUMENTS ONLINE
          </span>
        </article>
      </section>

      {/* 2-Column Equipment Load & Monthly Throughput */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Left 7 Cols: Equipment Load & Engagement */}
        <div className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-light-secondary">
                INSTRUMENT UTILIZATION
              </span>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Equipment Load, Monthly Tests &amp; Avg. Time
              </h2>
            </div>
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              LIVE QUEUE TELEMETRY
            </span>
          </div>

          <div className="flex flex-col gap-gutter-md">
            {eqFiltered.map((e) => {
              const highLoad = e.load >= 85;
              return (
                <div
                  key={e.id}
                  className="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <div className="flex flex-col">
                      <span className="font-label text-label-md text-light-on-surface">
                        {e.name}
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        {e.group} · {e.queue}
                      </span>
                    </div>
                    <div className="flex items-center gap-gutter-md font-mono text-mono-sm tabular-nums">
                      <span className="text-light-on-surface">{e.testsMo * mult} tests</span>
                      <span className="text-light-on-surface-variant">Avg {e.avgTime}</span>
                      <span className={highLoad ? 'text-light-primary' : 'text-light-secondary'}>
                        {e.load}%
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-2 rounded-full bg-light-surface-container-highest overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        highLoad ? 'bg-light-primary' : 'bg-light-secondary'
                      }`}
                      style={{ width: `${e.load}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 5 Cols: Monthly Testing Volume & Turnaround */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs border-b border-light-outline-variant pb-gutter-sm">
              <span className="font-mono text-mono-sm text-light-secondary">
                THROUGHPUT TREND (JUL – DEC 2026)
              </span>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Tests Completed per Month
              </h2>
            </div>

            <div className="grid grid-cols-6 gap-gutter-sm items-end h-40 pt-gutter-md">
              {THROUGHPUT_MONTHS.map((m) => (
                <div
                  key={m.label}
                  className="flex flex-col items-center gap-gutter-xs h-full justify-end"
                >
                  <span
                    className={`font-mono text-mono-sm tabular-nums ${
                      m.isCurrent ? 'text-light-primary' : 'text-light-on-surface-variant'
                    }`}
                  >
                    {m.value}
                  </span>
                  <div
                    className={`w-full rounded-t ${m.tone}`}
                    style={{ height: `${m.heightPct}%` }}
                  />
                  <span
                    className={`font-mono text-mono-sm ${
                      m.isCurrent ? 'text-light-primary' : 'text-light-on-surface-variant'
                    }`}
                  >
                    {m.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-title-md text-light-on-surface">
              Average Testing Time by Discipline
            </h2>
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between py-gutter-xs border-b border-light-outline-variant">
                <span className="font-body text-body-sm text-light-on-surface">
                  Mechanical &amp; NDT (Tensile, PAUT)
                </span>
                <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
                  1.5 Days
                </span>
              </div>
              <div className="flex items-center justify-between py-gutter-xs border-b border-light-outline-variant">
                <span className="font-body text-body-sm text-light-on-surface">
                  Characterization (FE-SEM, EBSD, XRD)
                </span>
                <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
                  2.9 Days
                </span>
              </div>
              <div className="flex items-center justify-between py-gutter-xs border-b border-light-outline-variant">
                <span className="font-body text-body-sm text-light-on-surface">
                  Gleeble / Pilot Melt / H₂ Permeation
                </span>
                <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                  4.8 Days
                </span>
              </div>
              <div className="flex items-center justify-between py-gutter-xs">
                <span className="font-body text-body-sm text-light-on-surface">
                  External Labs (IITs / CSIR-NML)
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  11.4 Days
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Sample Tracking Table */}
      <section
        aria-label="Live sample tracking pipeline"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded flex flex-col"
      >
        <div className="p-gutter-lg border-b border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Active Sample Tracking Pipeline
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Real-time sample location across processing stages, owning R&amp;D equipment, and SLA
              progress.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('registry')}
            className="font-label text-label-md text-light-primary hover:underline cursor-pointer text-left"
          >
            Open Full Heat Registry →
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
                  Processing Stage
                </th>
                <th className="py-gutter-md px-gutter-md font-label text-label-md text-light-on-surface-variant">
                  Assigned Equipment &amp; Group
                </th>
                <th className="py-gutter-md px-gutter-md font-label text-label-md text-light-on-surface-variant">
                  Elapsed / SLA
                </th>
                <th className="py-gutter-md px-gutter-md font-label text-label-md text-light-on-surface-variant text-right">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {sampleFiltered.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-gutter-xl px-gutter-lg text-center font-body text-body-sm text-light-on-surface-variant"
                  >
                    No active samples in the selected R&amp;D group.
                  </td>
                </tr>
              ) : (
                sampleFiltered.map((s) => {
                  let badge =
                    'bg-light-secondary/10 border-light-secondary/20 text-light-secondary';
                  if (s.status === 'QUEUED') {
                    badge = 'bg-light-primary/10 border-light-primary/20 text-light-primary';
                  } else if (s.status === 'EXTERNAL LAB') {
                    badge =
                      'bg-light-surface-container-low border-light-outline-variant text-light-on-surface-variant';
                  }
                  return (
                    <tr
                      key={s.id}
                      className="hover:bg-light-surface-container-low/60 transition-colors duration-state-change"
                    >
                      <td className="py-gutter-md px-gutter-md">
                        <div className="flex flex-col">
                          <button
                            type="button"
                            onClick={() => onNavigate('heat-detail', s.heatId)}
                            className="font-mono text-mono-md text-light-primary hover:underline tabular-nums text-left cursor-pointer"
                          >
                            {s.sample}
                          </button>
                          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                            {s.heatLabel}
                          </span>
                        </div>
                      </td>
                      <td className="py-gutter-md px-gutter-md font-body text-body-sm text-light-on-surface">
                        {s.stage}
                      </td>
                      <td className="py-gutter-md px-gutter-md font-body text-body-sm text-light-on-surface-variant">
                        {s.equip}
                      </td>
                      <td className="py-gutter-md px-gutter-md font-mono text-mono-sm text-light-on-surface tabular-nums">
                        {s.tat}
                      </td>
                      <td className="py-gutter-md px-gutter-md text-right">
                        <span
                          className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded border font-mono text-mono-sm whitespace-nowrap ${badge}`}
                        >
                          {s.status}
                        </span>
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
