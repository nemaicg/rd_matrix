import React, { useState } from 'react';
import { ArrowLeft, FlaskConical, Share2 } from 'lucide-react';
import { AppView } from '../types/lims';
import { useLims } from '../context/LimsContext';
import { LimsShell } from '../components/LimsShell';

interface HeatDetailProps {
  heatId: string;
  onNavigate: (view: AppView, heatId?: string) => void;
}

type RecordTab =
  | 'char-results'
  | 'perf-results'
  | 'samples'
  | 'shared-projects'
  | 'raw-archives';

export function HeatDetail({ heatId, onNavigate }: HeatDetailProps) {
  const { state, getHeatById, shareHeatWithProject, stageArchive } = useLims();
  const heat = getHeatById(heatId) || state.heats[0];

  const [activeTab, setActiveTab] = useState<RecordTab>('char-results');
  const [shareProject, setShareProject] = useState('GPMS-2026-131');
  const [shareResearcher, setShareResearcher] = useState('');

  const charTests = heat.tests.filter((t) => t.category === 'characterization');
  const perfTests = heat.tests.filter((t) => t.category === 'performance');

  const handleShare = () => {
    shareHeatWithProject(heat.id, shareProject, shareResearcher);
    setShareResearcher('');
  };

  return (
    <LimsShell activeView="heat-detail" onNavigate={onNavigate}>
      {/* Breadcrumb & Entity Header */}
      <div className="flex flex-col gap-gutter-md">
        <button
          type="button"
          onClick={() => onNavigate('registry')}
          className="inline-flex items-center gap-gutter-xs font-label text-label-md text-light-on-surface-variant hover:text-light-primary w-fit cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Heat Registry</span>
        </button>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="font-mono text-mono-md px-gutter-sm py-gutter-xs rounded bg-light-primary/10 border border-light-primary/20 text-light-primary tabular-nums">
                {heat.id}
              </span>
              <span className="font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-secondary">
                UNIFIED HEAT RECORD
              </span>
              <span className="font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant tabular-nums">
                SHARED · {heat.sharedProjects.length} GPMS 2.0 PROJECTS
              </span>
            </div>
            <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
              {heat.fullTitle}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {heat.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('test-request', heat.id)}
            className="shrink-0 inline-flex items-center justify-center gap-gutter-sm bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:border-light-outline hover:bg-light-surface-container-low px-gutter-lg py-gutter-md rounded transition-colors duration-state-change w-fit cursor-pointer whitespace-nowrap"
          >
            <FlaskConical className="w-4 h-4" aria-hidden="true" />
            <span className="font-label text-label-lg">Request Test for {heat.id}</span>
          </button>
        </div>
      </div>

      {/* Production MIS Chemistry & Process Card */}
      <section
        aria-label="Production MIS metadata"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-sm">
          <span className="font-headline text-title-md text-light-on-surface">
            {heat.mis === 'RND'
              ? 'R&D Pilot Melt Target Chemistry (wt.%)'
              : 'Production MIS Cast & Ladle Chemistry (wt.%)'}
          </span>
          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            CAST DATE: {heat.castDate}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-gutter-md">
          {heat.chemistry.slice(0, 8).map((c) => (
            <div key={c.label} className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                {c.label}
              </span>
              <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                {c.value}
              </span>
            </div>
          ))}
        </div>
        {heat.objective && (
          <p className="font-body text-body-sm text-light-on-surface-variant pt-gutter-sm border-t border-light-outline-variant">
            <span className="font-label text-light-on-surface">Metallurgical Objective: </span>
            {heat.objective}
          </p>
        )}
      </section>

      {/* Unified Test & Sample Tabs */}
      <section className="flex flex-col gap-gutter-lg">
        <div
          role="tablist"
          aria-label="Unified Heat ID records"
          className="inline-flex flex-wrap items-center gap-gutter-xs border-b border-light-outline-variant pb-gutter-xs"
        >
          {(
            [
              {
                key: 'char-results',
                label: `Product Characterization (${charTests.length})`,
              },
              {
                key: 'perf-results',
                label: `Product Performance (${perfTests.length})`,
              },
              {
                key: 'samples',
                label: `Linked Samples & CCHP (${heat.samples.length})`,
              },
              {
                key: 'shared-projects',
                label: `Shared GPMS 2.0 Projects (${heat.sharedProjects.length})`,
              },
              {
                key: 'raw-archives',
                label: `Raw Data & Archives (${heat.archives.length})`,
              },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.key)}
                className={`px-gutter-md py-gutter-sm rounded font-label text-label-lg transition-colors duration-state-change cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-transparent text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Panel 1: Product Characterization */}
        {activeTab === 'char-results' && (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                    <th className="py-gutter-md px-gutter-lg font-label text-label-md text-light-on-surface-variant">
                      Test Method
                    </th>
                    <th className="py-gutter-md px-gutter-lg font-label text-label-md text-light-on-surface-variant">
                      Sample &amp; Stage
                    </th>
                    <th className="py-gutter-md px-gutter-lg font-label text-label-md text-light-on-surface-variant">
                      Key Result
                    </th>
                    <th className="py-gutter-md px-gutter-lg font-label text-label-md text-light-on-surface-variant">
                      Researcher &amp; Date
                    </th>
                    <th className="py-gutter-md px-gutter-lg font-label text-label-md text-light-on-surface-variant">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {charTests.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-gutter-xl px-gutter-lg text-center font-body text-body-sm text-light-on-surface-variant"
                      >
                        No product characterization tests recorded for {heat.id} yet.
                      </td>
                    </tr>
                  ) : (
                    charTests.map((t, idx) => (
                      <tr key={t.id}>
                        <td className="py-gutter-md px-gutter-lg">
                          <div className="flex flex-col">
                            <span className="font-title text-title-md text-light-on-surface">
                              {t.title}
                            </span>
                            <span className="font-body text-body-sm text-light-on-surface-variant">
                              {t.subtitle}
                            </span>
                          </div>
                        </td>
                        <td className="py-gutter-md px-gutter-lg">
                          <div className="flex flex-col">
                            <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
                              {t.sampleId}
                            </span>
                            <span className="font-body text-body-sm text-light-on-surface-variant">
                              {t.stage}
                            </span>
                          </div>
                        </td>
                        <td className="py-gutter-md px-gutter-lg font-mono text-mono-sm text-light-on-surface tabular-nums">
                          {t.result}
                        </td>
                        <td className="py-gutter-md px-gutter-lg font-body text-body-sm text-light-on-surface-variant">
                          {t.researcher} · {t.date}
                        </td>
                        <td className="py-gutter-md px-gutter-lg">
                          <div className="flex flex-col gap-gutter-xs">
                            <span
                              className={`font-mono text-mono-sm ${
                                t.status === 'QUEUED' ? 'text-light-primary' : 'text-light-secondary'
                              }`}
                            >
                              {t.status}
                            </span>
                            {idx === 0 && (
                              <button
                                type="button"
                                onClick={() => onNavigate('test-request', heat.id)}
                                className="font-label text-label-sm text-light-primary hover:underline w-fit cursor-pointer"
                              >
                                Repeat Sample Analysis
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Panel 2: Product Performance */}
        {activeTab === 'perf-results' && (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                    <th className="py-gutter-md px-gutter-lg font-label text-label-md text-light-on-surface-variant">
                      Performance Standard
                    </th>
                    <th className="py-gutter-md px-gutter-lg font-label text-label-md text-light-on-surface-variant">
                      Sample &amp; Stage
                    </th>
                    <th className="py-gutter-md px-gutter-lg font-label text-label-md text-light-on-surface-variant">
                      Measured Output
                    </th>
                    <th className="py-gutter-md px-gutter-lg font-label text-label-md text-light-on-surface-variant">
                      Researcher &amp; Date
                    </th>
                    <th className="py-gutter-md px-gutter-lg font-label text-label-md text-light-on-surface-variant">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {perfTests.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-gutter-xl px-gutter-lg text-center font-body text-body-sm text-light-on-surface-variant"
                      >
                        No product performance tests recorded for {heat.id} yet.
                      </td>
                    </tr>
                  ) : (
                    perfTests.map((t) => (
                      <tr key={t.id}>
                        <td className="py-gutter-md px-gutter-lg">
                          <div className="flex flex-col">
                            <span className="font-title text-title-md text-light-on-surface">
                              {t.title}
                            </span>
                            <span className="font-body text-body-sm text-light-on-surface-variant">
                              {t.subtitle}
                            </span>
                          </div>
                        </td>
                        <td className="py-gutter-md px-gutter-lg">
                          <div className="flex flex-col">
                            <span
                              className={`font-mono text-mono-sm tabular-nums ${
                                t.sampleId.startsWith('CCHP')
                                  ? 'text-light-primary'
                                  : 'text-light-secondary'
                              }`}
                            >
                              {t.sampleId}
                            </span>
                            <span className="font-body text-body-sm text-light-on-surface-variant">
                              {t.stage}
                            </span>
                          </div>
                        </td>
                        <td className="py-gutter-md px-gutter-lg font-mono text-mono-sm text-light-on-surface tabular-nums">
                          {t.result}
                        </td>
                        <td className="py-gutter-md px-gutter-lg font-body text-body-sm text-light-on-surface-variant">
                          {t.researcher} · {t.date}
                        </td>
                        <td className="py-gutter-md px-gutter-lg">
                          <span
                            className={`font-mono text-mono-sm ${
                              t.status === 'QUEUED' ? 'text-light-primary' : 'text-light-secondary'
                            }`}
                          >
                            {t.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Panel 3: Linked Samples & CCHP */}
        {activeTab === 'samples' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
            {heat.samples.map((s) => (
              <article
                key={s.id}
                className={`h-full rounded p-gutter-lg flex flex-col gap-gutter-sm border ${
                  s.isCchp
                    ? 'bg-light-surface-container-low border-light-primary/30'
                    : 'bg-light-surface-container-lowest border-light-outline-variant'
                }`}
              >
                <span className="font-mono text-mono-md text-light-primary tabular-nums">
                  {s.id}
                </span>
                <h3 className="font-headline text-headline-sm text-light-on-surface">
                  {s.title}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {s.description}
                </p>
              </article>
            ))}
          </div>
        )}

        {/* Panel 4: Shared GPMS 2.0 Projects */}
        {activeTab === 'shared-projects' && (
          <div className="flex flex-col gap-gutter-lg">
            <div className="bg-light-surface-container-low border border-light-outline-variant rounded p-gutter-lg flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs flex-1">
                <span className="font-headline text-title-md text-light-on-surface">
                  Share Heat Test Data with Another GPMS 2.0 Project
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Grant collaborating researchers access to {heat.id} results to avoid duplicate
                  testing or redundant pilot melts.
                </span>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm">
                <select
                  aria-label="Select GPMS 2.0 project to share with"
                  value={shareProject}
                  onChange={(e) => setShareProject(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface px-gutter-md py-gutter-sm font-body text-body-sm focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  <option value="GPMS-2026-131">
                    GPMS-2026-131 · Offshore Sour-Gas Weldability
                  </option>
                  <option value="GPMS-2026-142">
                    GPMS-2026-142 · Hydrogen Pipeline Fracture Mechanics
                  </option>
                  <option value="GPMS-2026-089">
                    GPMS-2026-089 · Next-Gen UHSS DP980/1180 Formability
                  </option>
                </select>
                <input
                  type="text"
                  value={shareResearcher}
                  onChange={(e) => setShareResearcher(e.target.value)}
                  aria-label="Collaborating researcher name"
                  placeholder="Researcher (e.g., Dr. P. Sen)"
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface px-gutter-md py-gutter-sm font-body text-body-sm focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                />
                <button
                  type="button"
                  onClick={handleShare}
                  className="shrink-0 inline-flex items-center justify-center gap-gutter-xs bg-light-primary text-light-on-primary hover:bg-light-primary-container px-gutter-md py-gutter-sm rounded font-label text-label-md transition-colors duration-state-change cursor-pointer whitespace-nowrap"
                >
                  <Share2 className="w-4 h-4" aria-hidden="true" />
                  <span>Share Heat Data</span>
                </button>
              </div>
            </div>

            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                      <th className="py-gutter-md px-gutter-lg font-label text-label-md text-light-on-surface-variant">
                        GPMS 2.0 Project ID
                      </th>
                      <th className="py-gutter-md px-gutter-lg font-label text-label-md text-light-on-surface-variant">
                        Project Title
                      </th>
                      <th className="py-gutter-md px-gutter-lg font-label text-label-md text-light-on-surface-variant">
                        Researcher
                      </th>
                      <th className="py-gutter-md px-gutter-lg font-label text-label-md text-light-on-surface-variant">
                        Shared Scope
                      </th>
                      <th className="py-gutter-md px-gutter-lg font-label text-label-md text-light-on-surface-variant">
                        Linked Date
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant">
                    {heat.sharedProjects.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-gutter-xl px-gutter-lg text-center font-body text-body-sm text-light-on-surface-variant"
                        >
                          No GPMS 2.0 projects linked yet. Use the form above to share this heat.
                        </td>
                      </tr>
                    ) : (
                      heat.sharedProjects.map((p, idx) => (
                        <tr key={p.id}>
                          <td
                            className={`py-gutter-md px-gutter-lg font-mono text-mono-sm tabular-nums ${
                              idx === 0 ? 'text-light-primary' : 'text-light-secondary'
                            }`}
                          >
                            {p.projectId}
                          </td>
                          <td className="py-gutter-md px-gutter-lg font-title text-title-md text-light-on-surface">
                            {p.title}
                          </td>
                          <td className="py-gutter-md px-gutter-lg font-body text-body-sm text-light-on-surface-variant">
                            {p.researcher}
                          </td>
                          <td className="py-gutter-md px-gutter-lg font-body text-body-sm text-light-on-surface">
                            {p.scope}
                          </td>
                          <td className="py-gutter-md px-gutter-lg font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                            {p.linkedDate}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Panel 5: Raw Data & Big-Data Archives */}
        {activeTab === 'raw-archives' && (
          <div className="flex flex-col gap-gutter-lg">
            <div className="bg-light-surface-container-low border border-light-outline-variant rounded p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-headline text-title-md text-light-on-surface">
                  LIMS Raw Data &amp; Compressed Big-Data Retention
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Standard raw datasets stay online in MaTRIx; large 3D/4D-STEM/APT files are
                  stored in compressed format until the linked GPMS 2.0 project completes.
                </span>
              </div>
              <span className="font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-secondary tabular-nums">
                {heat.id === 'HT-2026-8841' ? '27.7 GB ARCHIVED · ZSTD' : `${heat.archives.length} DATASETS`}
              </span>
            </div>

            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                      <th className="py-gutter-md px-gutter-lg font-label text-label-md text-light-on-surface-variant">
                        Dataset &amp; Format
                      </th>
                      <th className="py-gutter-md px-gutter-lg font-label text-label-md text-light-on-surface-variant">
                        Linked Test &amp; Sample
                      </th>
                      <th className="py-gutter-md px-gutter-lg font-label text-label-md text-light-on-surface-variant">
                        Size &amp; Compression
                      </th>
                      <th className="py-gutter-md px-gutter-lg font-label text-label-md text-light-on-surface-variant">
                        Retention Policy
                      </th>
                      <th className="py-gutter-md px-gutter-lg font-label text-label-md text-light-on-surface-variant">
                        Storage State
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant">
                    {heat.archives.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-gutter-xl px-gutter-lg text-center font-body text-body-sm text-light-on-surface-variant"
                        >
                          No raw archive datasets attached to {heat.id} yet.
                        </td>
                      </tr>
                    ) : (
                      heat.archives.map((ar) => (
                        <tr key={ar.id}>
                          <td className="py-gutter-md px-gutter-lg">
                            <div className="flex flex-col">
                              <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                                {ar.filename}
                              </span>
                              <span className="font-body text-body-sm text-light-on-surface-variant">
                                {ar.formatLabel}
                              </span>
                            </div>
                          </td>
                          <td className="py-gutter-md px-gutter-lg font-body text-body-sm text-light-on-surface-variant">
                            {ar.linkedTest}
                          </td>
                          <td className="py-gutter-md px-gutter-lg font-mono text-mono-sm text-light-on-surface tabular-nums">
                            {ar.sizeLabel}
                          </td>
                          <td className="py-gutter-md px-gutter-lg font-body text-body-sm text-light-on-surface-variant">
                            {ar.retention}
                          </td>
                          <td className="py-gutter-md px-gutter-lg">
                            {ar.stageable ? (
                              <button
                                type="button"
                                onClick={() => stageArchive(heat.id, ar.id)}
                                className="font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-low text-light-primary hover:bg-light-surface-container cursor-pointer whitespace-nowrap"
                              >
                                {ar.state}
                              </button>
                            ) : (
                              <span className="font-mono text-mono-sm text-light-secondary whitespace-nowrap">
                                {ar.state}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </section>
    </LimsShell>
  );
}
