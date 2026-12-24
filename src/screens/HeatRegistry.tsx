import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { AppView } from '../types/lims';
import { useLims } from '../context/LimsContext';
import { LimsShell } from '../components/LimsShell';

interface HeatRegistryProps {
  onNavigate: (view: AppView, heatId?: string) => void;
}

type RegistryFilter = 'all' | 'complete' | 'in-progress';

export function HeatRegistry({ onNavigate }: HeatRegistryProps) {
  const { state } = useLims();
  const [filter, setFilter] = useState<RegistryFilter>('all');
  const [query, setQuery] = useState('');

  const trimmed = query.trim().toLowerCase();
  const filteredHeats = state.heats.filter((h) => {
    const matchStatus = filter === 'all' || h.status === filter;
    const matchQuery =
      !trimmed ||
      h.searchTokens.toLowerCase().includes(trimmed) ||
      h.id.toLowerCase().includes(trimmed) ||
      h.grade.toLowerCase().includes(trimmed) ||
      h.plant.toLowerCase().includes(trimmed);
    return matchStatus && matchQuery;
  });

  const extraHeats = Math.max(0, state.heats.length - 6);
  const extraSamples = state.heats.reduce((sum, h) => sum + h.linkedSampleCount, 0) - 16;
  const extraTests = state.heats.reduce((sum, h) => sum + h.completedTests, 0) - 22;

  return (
    <LimsShell activeView="registry" onNavigate={onNavigate}>
      {/* Page Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-mono-sm text-light-secondary">
            UNIFIED SAMPLE &amp; HEAT TRACKING
          </span>
          <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
            Production MIS Heat Registry
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose text-pretty">
            Every laboratory sample, characterization run, and product performance test is anchored
            to a unique plant Heat Identity from Production MIS.
          </p>
        </div>
      </section>

      {/* Glanceable KPI Row */}
      <section
        aria-label="Registry summary"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch"
      >
        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Active Production Heats
          </span>
          <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            {148 + extraHeats}
          </span>
          <span className="font-mono text-mono-sm text-light-secondary">
            LD2 · EAF · HSM LINES
          </span>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Linked Lab Samples
          </span>
          <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            {412 + Math.max(0, extraSamples)}
          </span>
          <span className="font-mono text-mono-sm text-light-on-surface-variant">
            100% HEAT-ID MAPPED
          </span>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Characterization &amp; Perf. Runs
          </span>
          <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            {(1284 + Math.max(0, extraTests)).toLocaleString()}
          </span>
          <span className="font-mono text-mono-sm text-light-on-surface-variant">
            SEM · XRD · H2 · TENSILE
          </span>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Duplicate Tests Prevented
          </span>
          <span className="font-headline text-headline-lg text-light-primary tabular-nums">
            {state.duplicateTestsPrevented}
          </span>
          <span className="font-mono text-mono-sm text-light-primary">THIS QUARTER</span>
        </article>
      </section>

      {/* Search, Filter & Heat Registry Table */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded flex flex-col">
        {/* Toolbar */}
        <div className="p-gutter-lg border-b border-light-outline-variant flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-sm" role="tablist">
            {(
              [
                { key: 'all', label: `All Heats (${state.heats.length})` },
                { key: 'complete', label: 'Characterization Complete' },
                { key: 'in-progress', label: 'Testing In Progress' },
              ] as const
            ).map((tab) => {
              const active = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.key)}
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

          <div className="relative w-full lg:w-80">
            <Search
              className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Heat ID, Grade, or Plant..."
              aria-label="Search Heat ID, Grade, or Plant"
              className="w-full pl-10 pr-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-body-sm focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            />
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                <th className="py-gutter-md px-gutter-lg font-label text-label-md text-light-on-surface-variant">
                  Heat Identity (MIS)
                </th>
                <th className="py-gutter-md px-gutter-lg font-label text-label-md text-light-on-surface-variant">
                  Steel Grade &amp; Program
                </th>
                <th className="py-gutter-md px-gutter-lg font-label text-label-md text-light-on-surface-variant">
                  Plant / Caster
                </th>
                <th className="py-gutter-md px-gutter-lg font-label text-label-md text-light-on-surface-variant">
                  Linked Samples
                </th>
                <th className="py-gutter-md px-gutter-lg font-label text-label-md text-light-on-surface-variant">
                  Completed Tests
                </th>
                <th className="py-gutter-md px-gutter-lg font-label text-label-md text-light-on-surface-variant text-right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filteredHeats.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-gutter-xl px-gutter-lg text-center font-body text-body-md text-light-on-surface-variant"
                  >
                    No heats match your current search and filter criteria.
                  </td>
                </tr>
              ) : (
                filteredHeats.map((heat) => {
                  const isRnd = heat.mis === 'RND';
                  const isComplete = heat.status === 'complete';
                  return (
                    <tr
                      key={heat.id}
                      className="hover:bg-light-surface-container-low transition-colors duration-state-change"
                    >
                      <td className="py-gutter-md px-gutter-lg">
                        <button
                          type="button"
                          onClick={() => onNavigate('heat-detail', heat.id)}
                          className={`font-mono text-mono-md hover:underline tabular-nums cursor-pointer ${
                            isRnd ? 'text-light-secondary' : 'text-light-primary'
                          }`}
                        >
                          {heat.id}
                        </button>
                      </td>
                      <td className="py-gutter-md px-gutter-lg">
                        <div className="flex flex-col">
                          <span className="font-title text-title-md text-light-on-surface">
                            {heat.grade}
                          </span>
                          <span className="font-body text-body-sm text-light-on-surface-variant">
                            {heat.program}
                          </span>
                        </div>
                      </td>
                      <td className="py-gutter-md px-gutter-lg font-body text-body-sm text-light-on-surface-variant">
                        {heat.plant}
                      </td>
                      <td className="py-gutter-md px-gutter-lg font-mono text-mono-sm text-light-on-surface tabular-nums">
                        {heat.linkedSampleCount} samples
                      </td>
                      <td className="py-gutter-md px-gutter-lg">
                        <span
                          className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm whitespace-nowrap ${
                            isComplete ? 'text-light-secondary' : 'text-light-primary'
                          }`}
                        >
                          {heat.completedTests} / {heat.totalTests}{' '}
                          {isComplete ? 'Complete' : 'Active'}
                        </span>
                      </td>
                      <td className="py-gutter-md px-gutter-lg text-right">
                        <button
                          type="button"
                          onClick={() => onNavigate('heat-detail', heat.id)}
                          className="font-label text-label-lg text-light-primary hover:text-light-primary-container cursor-pointer whitespace-nowrap"
                        >
                          Open Record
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
