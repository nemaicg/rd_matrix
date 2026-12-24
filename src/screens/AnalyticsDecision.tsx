import React, { useState } from 'react';
import {
  BadgeCheck,
  BrainCircuit,
  CheckCircle2,
  CheckSquare,
  ChevronRight,
  Flame,
  Microscope,
  Package,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { AppView } from '../types/lims';
import {
  ANALYTICS_DATASETS,
  LLM_RESPONSES,
  MICROGRAPH_FEATURES,
  STITCH_IMAGES,
} from '../data/seedData';
import { useLims } from '../context/LimsContext';
import { LimsShell } from '../components/LimsShell';
import { SafeImage } from '../components/SafeImage';

interface AnalyticsDecisionProps {
  onNavigate: (view: AppView, heatId?: string) => void;
}

type GradeKey = keyof typeof ANALYTICS_DATASETS;
type PromptKey = keyof typeof LLM_RESPONSES;

export function AnalyticsDecision({ onNavigate }: AnalyticsDecisionProps) {
  const { state, approveEnvelope } = useLims();
  const [grade, setGrade] = useState<GradeKey>('x70');
  const [sourceFilter, setSourceFilter] = useState('ALL');
  const [routeFilter, setRouteFilter] = useState('ALL');

  const [promptInput, setPromptInput] = useState(LLM_RESPONSES.h2.prompt);
  const [aiCard, setAiCard] = useState({
    title: LLM_RESPONSES.h2.title,
    cite: LLM_RESPONSES.h2.cite,
    body: LLM_RESPONSES.h2.body,
    followup: LLM_RESPONSES.h2.followup,
  });

  const [micrograph, setMicrograph] = useState('ht8841');
  const [cvStatus, setCvStatus] = useState('EXTRACTED');

  const data = ANALYTICS_DATASETS[grade];
  const filteredRows = data.rows.filter((r) => {
    const matchSrc = sourceFilter === 'ALL' || r.mis === sourceFilter;
    const matchRoute = routeFilter === 'ALL' || r.route === routeFilter;
    return matchSrc && matchRoute;
  });

  const compliantCount = filteredRows.filter((r) => r.status === 'COMPLIES').length;
  const complianceRate = filteredRows.length
    ? Math.round((compliantCount / filteredRows.length) * 100)
    : 0;

  const isApproved = Boolean(state.approvedEnvelopes[grade]);

  const handleQuickPrompt = (key: PromptKey) => {
    const item = LLM_RESPONSES[key];
    setPromptInput(item.prompt);
    setAiCard({
      title: item.title,
      cite: item.cite,
      body: item.body,
      followup: item.followup,
    });
  };

  const handlePromptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = promptInput.toLowerCase();
    if (q.includes('dp780') || q.includes('hole') || q.includes('cr')) {
      handleQuickPrompt('dp780');
    } else if (q.includes('cchp') || q.includes('defect') || q.includes('customer')) {
      handleQuickPrompt('cchp');
    } else {
      setAiCard({
        title: 'AI Synthesis: Custom Query Across MaTRIx LIMS Heats',
        cite: `CITED: ${148 + Math.max(0, state.heats.length - 6)} PRODUCTION & R-SERIES HEATS`,
        body: `Analysis for "${promptInput.trim()}": Matching records across TSJ, TSK, TSM, and R&D Pilot heats indicate HT-2026-8841 and R-20261218-02 provide the highest property-to-cost compliance. Review the chemistry and process envelope above or queue targeted validation tests in MaTRIx LIMS.`,
        followup:
          'Recommended follow-up: Enforce ACC ≥ 16°C/s and Coiling ≤ 560°C; no new R-series pilot melt needed.',
      });
    }
  };

  return (
    <LimsShell activeView="analytics" onNavigate={onNavigate}>
      {/* Page Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-mono-sm text-light-secondary">
            CROSS-HEAT ANALYTICS · ALLOY &amp; PROCESS OPTIMIZATION
          </span>
          <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
            Property Compliance &amp; Business Decision Support
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose text-pretty">
            Compare similar test results across Production MIS (TSJ, TSK, TSM) and R&amp;D Pilot
            Heats to determine target alloy chemistry, plant or R&amp;D simulated process
            parameters, and commercial go/no-go decisions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('heat-detail', 'HT-2026-8841')}
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low font-label text-label-md transition-colors duration-state-change cursor-pointer w-fit whitespace-nowrap"
        >
          <Package className="w-4 h-4" aria-hidden="true" />
          <span>Inspect Reference Heat</span>
        </button>
      </section>

      {/* Grade & Source Filter Controls */}
      <section
        aria-label="Analysis scope controls"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg grid grid-cols-1 md:grid-cols-3 gap-gutter-lg"
      >
        <div className="flex flex-col gap-gutter-xs">
          <label
            htmlFor="grade-select"
            className="font-label text-label-md text-light-on-surface"
          >
            Target Steel Grade &amp; Specification
          </label>
          <select
            id="grade-select"
            value={grade}
            onChange={(e) => setGrade(e.target.value as GradeKey)}
            className="rounded border border-light-outline-variant bg-light-surface px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <option value="x70">{ANALYTICS_DATASETS.x70.label}</option>
            <option value="dp780">{ANALYTICS_DATASETS.dp780.label}</option>
            <option value="e350">{ANALYTICS_DATASETS.e350.label}</option>
          </select>
        </div>

        <div className="flex flex-col gap-gutter-xs">
          <label
            htmlFor="source-filter"
            className="font-label text-label-md text-light-on-surface"
          >
            Production MIS / R&amp;D Heat Source
          </label>
          <select
            id="source-filter"
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="rounded border border-light-outline-variant bg-light-surface px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <option value="ALL">All Sources (TSJ · TSK · TSM · R&amp;D Pilot)</option>
            <option value="TSJ">TSJ — Tata Steel Jamshedpur</option>
            <option value="TSK">TSK — Tata Steel Kalinganagar</option>
            <option value="TSM">TSM — Tata Steel Meramandly</option>
            <option value="RND">R&amp;D Pilot Plant (R-Series)</option>
          </select>
        </div>

        <div className="flex flex-col gap-gutter-xs">
          <label
            htmlFor="route-filter"
            className="font-label text-label-md text-light-on-surface"
          >
            Processing Simulation / Plant Route
          </label>
          <select
            id="route-filter"
            value={routeFilter}
            onChange={(e) => setRouteFilter(e.target.value)}
            className="rounded border border-light-outline-variant bg-light-surface px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <option value="ALL">All Routes (Plant Rolling + R&amp;D Gleeble)</option>
            <option value="PLANT">Plant Hot / Cold Rolling &amp; Annealing</option>
            <option value="SIM">R&amp;D Gleeble / Dilatometer / Pilot Mill</option>
          </select>
        </div>
      </section>

      {/* KPI Summary Strip */}
      <section
        aria-label="Analytics summary"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch"
      >
        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Matched Heats Analyzed
          </span>
          <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            {filteredRows.length}
          </span>
          <span className="font-mono text-mono-sm text-light-secondary">
            TSJ · TSK · TSM · R-SERIES
          </span>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Property Compliance Rate
          </span>
          <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            {complianceRate}%
          </span>
          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            {compliantCount} OF {filteredRows.length} MEET TARGET SPEC
          </span>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Recommended Route
          </span>
          <span className="font-headline text-title-lg text-light-primary tabular-nums">
            {data.routeLabel}
          </span>
          <span className="font-mono text-mono-sm text-light-primary">{data.routeSub}</span>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Avoided Pilot Melt Savings
          </span>
          <span className="font-headline text-headline-lg text-light-secondary tabular-nums">
            {data.savings}
          </span>
          <span className="font-mono text-mono-sm text-light-on-surface-variant">
            {data.savingsSub}
          </span>
        </article>
      </section>

      {/* Cross-Heat Comparison Matrix */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded flex flex-col">
        <div className="p-gutter-lg border-b border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Similar Heat ID Comparison: Chemistry, Process &amp; Properties
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Comparing ladle chemistry (wt.%), plant/Gleeble thermal schedules, and measured
              mechanical &amp; H₂ permeation properties.
            </p>
          </div>
          <span className="font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface tabular-nums w-fit">
            {data.specPill}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                <th className="py-gutter-md px-gutter-md font-label text-label-md text-light-on-surface-variant">
                  Heat ID &amp; MIS
                </th>
                <th className="py-gutter-md px-gutter-md font-label text-label-md text-light-on-surface-variant">
                  Route / Stage
                </th>
                <th className="py-gutter-md px-gutter-md font-label text-label-md text-light-on-surface-variant">
                  Alloy Chemistry (wt.%)
                </th>
                <th className="py-gutter-md px-gutter-md font-label text-label-md text-light-on-surface-variant">
                  Process Parameters
                </th>
                <th className="py-gutter-md px-gutter-md font-label text-label-md text-light-on-surface-variant">
                  Measured Properties
                </th>
                <th className="py-gutter-md px-gutter-md font-label text-label-md text-light-on-surface-variant text-right">
                  Compliance
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filteredRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-gutter-xl px-gutter-lg text-center font-body text-body-md text-light-on-surface-variant"
                  >
                    No heats match the selected MIS source and route filters.
                  </td>
                </tr>
              ) : (
                filteredRows.map((r) => {
                  let badgeClass =
                    'bg-light-secondary/10 border-light-secondary/20 text-light-secondary';
                  if (r.status === 'BELOW SPEC') {
                    badgeClass =
                      'bg-light-error-container border-light-error/30 text-light-on-error-container';
                  } else if (r.status === 'MARGINAL') {
                    badgeClass =
                      'bg-light-primary/10 border-light-primary/20 text-light-primary';
                  }
                  return (
                    <tr
                      key={r.id}
                      className="hover:bg-light-surface-container-low/60 transition-colors duration-state-change"
                    >
                      <td className="py-gutter-md px-gutter-md">
                        <div className="flex flex-col gap-gutter-xs">
                          <button
                            type="button"
                            onClick={() => onNavigate('heat-detail', r.id)}
                            className="font-mono text-mono-md text-light-primary hover:underline tabular-nums text-left cursor-pointer"
                          >
                            {r.id}
                          </button>
                          <span className="font-mono text-mono-sm text-light-on-surface-variant">
                            {r.mis === 'RND' ? 'R&D PILOT MIS' : `${r.mis} MIS`}
                          </span>
                        </div>
                      </td>
                      <td className="py-gutter-md px-gutter-md font-body text-body-sm text-light-on-surface">
                        {r.stage}
                      </td>
                      <td className="py-gutter-md px-gutter-md font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                        {r.chem}
                      </td>
                      <td className="py-gutter-md px-gutter-md font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                        {r.proc}
                      </td>
                      <td className="py-gutter-md px-gutter-md font-mono text-mono-sm text-light-on-surface tabular-nums">
                        {r.props}
                      </td>
                      <td className="py-gutter-md px-gutter-md text-right">
                        <span
                          className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded border font-mono text-mono-sm whitespace-nowrap ${badgeClass}`}
                        >
                          {r.status}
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

      {/* Recommended Alloy & Process Envelope + Executive Business Decision */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <div className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-light-secondary">
                DERIVED SPECIFICATION WINDOW
              </span>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Optimal Alloy Chemistry &amp; Process Envelope
              </h2>
            </div>
            <span className="font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded bg-light-secondary/10 border border-light-secondary/20 text-light-secondary tabular-nums w-fit">
              {data.confidence}
            </span>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <h3 className="font-label text-label-md text-light-on-surface-variant">
              Recommended Ladle Chemistry Window (wt.%)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md">
              {data.chem.map((c) => (
                <div
                  key={c.el}
                  className="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-xs"
                >
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">
                    {c.el}
                  </span>
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                    {c.val}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
            <h3 className="font-label text-label-md text-light-on-surface-variant">
              Recommended Plant / R&amp;D Simulated Process Parameters
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
              {data.proc.map((p) => (
                <div
                  key={p.param}
                  className="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-xs"
                >
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    {p.param}
                  </span>
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                    {p.val}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs border-b border-light-outline-variant pb-gutter-md">
            <span className="font-mono text-mono-sm text-light-primary">
              BUSINESS &amp; TECHNICAL DECISION
            </span>
            <h2 className="font-headline text-title-lg text-light-on-surface">
              {data.decisionTitle}
            </h2>
          </div>

          <div className="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant flex items-start gap-gutter-sm">
            <BadgeCheck
              className="w-5 h-5 text-light-secondary shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p className="font-body text-body-sm text-light-on-surface text-pretty">
              {data.decisionSummary}
            </p>
          </div>

          <ul className="flex flex-col gap-gutter-sm font-body text-body-sm text-light-on-surface-variant">
            {data.bullets.map((b) => (
              <li key={b} className="flex items-start gap-gutter-xs">
                <ChevronRight
                  className="w-4 h-4 text-light-primary shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{b}</span>
              </li>
            ))}
          </ul>

          {isApproved && (
            <div className="p-gutter-md rounded bg-light-secondary/10 border border-light-secondary/20 flex items-center gap-gutter-sm">
              <CheckCircle2 className="w-5 h-5 text-light-secondary shrink-0" aria-hidden="true" />
              <span className="font-label text-label-md text-light-secondary">
                Parameter envelope signed off &amp; linked to GPMS 2.0 (
                {state.approvedEnvelopes[grade]})
              </span>
            </div>
          )}

          <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
            <button
              type="button"
              onClick={() => approveEnvelope(grade)}
              className="w-full inline-flex items-center justify-center gap-gutter-sm bg-light-primary text-light-on-primary hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary px-gutter-lg py-gutter-md rounded transition-colors duration-state-change cursor-pointer"
            >
              <CheckSquare className="w-4 h-4" aria-hidden="true" />
              <span className="font-label text-label-lg">
                {isApproved ? 'Envelope Approved' : 'Approve Parameter Envelope'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('pilot-melt')}
              className="w-full inline-flex items-center justify-center gap-gutter-sm bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:border-light-outline hover:bg-light-surface-container-low px-gutter-lg py-gutter-sm rounded transition-colors duration-state-change cursor-pointer"
            >
              <Flame className="w-4 h-4" aria-hidden="true" />
              <span className="font-label text-label-lg">Commission R&amp;D Pilot Melt</span>
            </button>
          </div>
        </aside>
      </section>

      {/* Prompt-Driven Heat & Test Results Analyst */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-sm text-light-secondary">
              MATRIX AI · LLM METALLURGICAL ANALYST
            </span>
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Prompt-Driven Analysis Across All Heats &amp; Test Results
            </h2>
          </div>
          <span className="font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant w-fit tabular-nums">
            INDEXED: {148 + Math.max(0, state.heats.length - 6)} HEATS · 1,284 TESTS
          </span>
        </div>

        <form onSubmit={handlePromptSubmit} className="flex flex-col gap-gutter-md">
          <div className="flex flex-col sm:flex-row gap-gutter-md">
            <label htmlFor="llm-prompt-input" className="sr-only">
              Ask about heats, chemistry, process parameters, or test results
            </label>
            <input
              id="llm-prompt-input"
              type="text"
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              placeholder="Ask in plain language, e.g., Which TSJ or R-series heats meet X70 sour service with lowest Nb?"
              className="flex-1 rounded border border-light-outline-variant bg-light-surface px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            />
            <button
              type="submit"
              className="shrink-0 inline-flex items-center justify-center gap-gutter-sm bg-light-primary text-light-on-primary hover:bg-light-primary-container px-gutter-lg py-gutter-sm rounded transition-colors duration-state-change cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span className="font-label text-label-lg">Analyze with AI</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Quick prompts:
            </span>
            <button
              type="button"
              onClick={() => handleQuickPrompt('h2')}
              className="px-gutter-sm py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-low hover:border-light-primary text-light-on-surface font-body text-body-sm transition-colors duration-state-change cursor-pointer"
            >
              Compare X70 H₂ permeation &amp; cooling rate
            </button>
            <button
              type="button"
              onClick={() => handleQuickPrompt('dp780')}
              className="px-gutter-sm py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-low hover:border-light-primary text-light-on-surface font-body text-body-sm transition-colors duration-state-change cursor-pointer"
            >
              Optimize DP780 Hole Expansion &amp; Cr-Mo window
            </button>
            <button
              type="button"
              onClick={() => handleQuickPrompt('cchp')}
              className="px-gutter-sm py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-low hover:border-light-primary text-light-on-surface font-body text-body-sm transition-colors duration-state-change cursor-pointer"
            >
              Summarize CCHP customer defect root causes
            </button>
          </div>
        </form>

        <div className="bg-light-surface-container-low border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-xs">
              <BrainCircuit className="w-5 h-5 text-light-secondary shrink-0" aria-hidden="true" />
              <span className="font-headline text-title-md text-light-on-surface">
                {aiCard.title}
              </span>
            </div>
            <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
              {aiCard.cite}
            </span>
          </div>
          <p className="font-body text-body-md text-light-on-surface text-pretty">
            {aiCard.body}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm border-t border-light-outline-variant">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              {aiCard.followup}
            </span>
            <button
              type="button"
              onClick={() => onNavigate('test-request')}
              className="font-label text-label-md text-light-primary hover:underline cursor-pointer"
            >
              Open in Test Request →
            </button>
          </div>
        </div>
      </section>

      {/* Microstructural Image Feature Extraction & Hidden Knowledge */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <div className="lg:col-span-6 bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-light-secondary">
                COMPUTER VISION · SEM / EBSD / OPTICAL
              </span>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Microstructural Image Feature Extraction
              </h2>
            </div>
            <span className="font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded bg-light-secondary/10 border border-light-secondary/20 text-light-secondary">
              {cvStatus}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-gutter-sm">
            <label htmlFor="micrograph-select" className="sr-only">
              Select Heat ID micrograph for feature extraction
            </label>
            <select
              id="micrograph-select"
              value={micrograph}
              onChange={(e) => {
                setMicrograph(e.target.value);
                setCvStatus('EXTRACTED');
              }}
              className="flex-1 rounded border border-light-outline-variant bg-light-surface px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <option value="ht8841">HT-2026-8841 · SMP-8841-A1 (FE-SEM / EBSD · TSJ)</option>
              <option value="r02">R-20261218-02 · SMP-R02-G1 (Gleeble 20°C/s · R&amp;D)</option>
              <option value="ht8612">HT-2026-8612 · SMP-8612-B1 (Banded Pearlite · TSM)</option>
            </select>
            <button
              type="button"
              onClick={() => setCvStatus('RE-EXTRACTED · LIVE')}
              className="shrink-0 inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md transition-colors duration-state-change cursor-pointer whitespace-nowrap"
            >
              <Microscope className="w-4 h-4" aria-hidden="true" />
              <span>Extract Features</span>
            </button>
          </div>

          <div className="rounded overflow-hidden border border-light-outline-variant bg-light-surface-container-low">
            <SafeImage
              src={STITCH_IMAGES.microstructureEbsd}
              alt="EBSD inverse pole figure and phase map of steel microstructure"
              className="w-full h-48 object-cover"
              fallbackTitle="EBSD Inverse Pole Figure & Phase Map"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-gutter-sm">
            {(MICROGRAPH_FEATURES[micrograph] || []).map((m) => (
              <div
                key={m.k}
                className="p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-xs"
              >
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {m.k}
                </span>
                <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                  {m.v}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-light-primary">
                CROSS-FUNCTIONAL DATA MINING
              </span>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Hidden Knowledge &amp; Repeat Sample Triggers
              </h2>
            </div>
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              CHAR × PERF × CCHP
            </span>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <article className="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-md text-light-on-surface">
                  1. HAGB (&gt;15°) × H₂ Permeation Correlation
                </span>
                <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
                  R² = 0.91
                </span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                Cross-mining EBSD with Devanathan H₂ cell data reveals HAGB &gt; 65% cuts D_eff by
                41% at identical Nb wt.%.
              </p>
            </article>

            <article className="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-md text-light-on-surface">
                  2. M-A Aspect Ratio × CCHP Forming Defects
                </span>
                <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                  86% RECALL
                </span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                Elongated M-A islands (aspect ratio &gt; 3.2) at 1/4-thickness predict CCHP
                edge-cracking even when bulk UTS passes.
              </p>
            </article>

            <article className="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-md text-light-on-surface">
                  3. Repeat Sample Re-Analysis Opportunity
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  ZSTD ARCHIVE
                </span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                Re-running feature extraction on archived HT-2026-8612 &amp; HT-2026-8790 scans
                flags KAM &gt; 0.72° before Welding HAZ trials.
              </p>
            </article>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm border-t border-light-outline-variant">
            <button
              type="button"
              onClick={() => onNavigate('test-request')}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded border border-light-primary text-light-primary hover:bg-light-primary hover:text-light-on-primary font-label text-label-md transition-colors duration-state-change cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Request Repeat Sample Analysis</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('heat-detail', 'HT-2026-8841')}
              className="font-label text-label-md text-light-secondary hover:underline cursor-pointer"
            >
              View Archived Raw Data →
            </button>
          </div>
        </div>
      </section>
    </LimsShell>
  );
}
