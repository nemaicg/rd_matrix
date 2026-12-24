import React, { useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { AppView } from '../types/lims';
import { LimsShell } from '../components/LimsShell';

interface FlowchartSpecProps {
  onNavigate: (view: AppView) => void;
}

const HEAT_CATALOG: Record<string, Array<{ value: string; label: string }>> = {
  TSK: [
    { value: 'TSK-2026-8744', label: 'TSK-2026-8744 (DP780 · CRM)' },
    { value: 'TSK-2026-8790', label: 'TSK-2026-8790 (API X70 · HSM)' },
  ],
  TSM: [
    { value: 'TSM-2026-8612', label: 'TSM-2026-8612 (API X70 · HSM)' },
    { value: 'TSM-2026-8810', label: 'TSM-2026-8810 (E350 · Structural)' },
  ],
  TSJ: [
    { value: 'TSJ-2026-8841', label: 'TSJ-2026-8841 (API X70 · LD2)' },
    { value: 'TSJ-2026-8715', label: 'TSJ-2026-8715 (E350 · LD1)' },
  ],
  TRD: [
    { value: 'NEW_TRD', label: '+ New TRD Heat ID Creation Request' },
    { value: 'R-20261218-02', label: 'R-20261218-02 (Historical X70 Pilot)' },
    { value: 'R-20261215-01', label: 'R-20261215-01 (Historical DP780 Pilot)' },
  ],
};

const LAB_OPTIONS = [
  { key: 'PDG', label: 'PDG · Product Dev' },
  { key: 'SCG', label: 'SCG · Surface Coating' },
  { key: 'MCG', label: 'MCG · Material Char' },
  { key: 'PAG', label: 'PAG · Product App' },
  { key: 'WJG', label: 'WJG · Welding & Joining' },
  { key: 'QA', label: 'QA / CSIR / IIT Lab' },
];

export function FlowchartSpec({ onNavigate }: FlowchartSpecProps) {
  const [focusedStep, setFocusedStep] = useState<number>(1);
  const [source, setSource] = useState('TSK');
  const [heat, setHeat] = useState('TSK-2026-8744');
  const [gpms, setGpms] = useState('GPMS-2026-104');
  const [selectedLabs, setSelectedLabs] = useState<string[]>(['PDG', 'MCG']);

  const [trdC, setTrdC] = useState('0.050 ± 0.005');
  const [trdMn, setTrdMn] = useState('1.50 ± 0.05');
  const [trdNb, setTrdNb] = useState('0.045 ± 0.004');
  const [trdS, setTrdS] = useState('≤ 0.002');
  const [objType, setObjType] = useState('Product Development Pre-Work');
  const [objRef, setObjRef] = useState('');

  const handleSourceChange = (nextSource: string) => {
    setSource(nextSource);
    const catalog = HEAT_CATALOG[nextSource] || [];
    if (catalog.length > 0) setHeat(catalog[0].value);
  };

  const toggleLab = (key: string) => {
    setSelectedLabs((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const heatBranchText =
    source === 'TRD'
      ? 'ACTIVE: TRD → Historical Heats + New Heat ID Request'
      : `ACTIVE: ${source} → Plant Production MIS Dropdown`;

  const projectBranchText =
    gpms === 'UNAVAILABLE'
      ? 'NO → Capture Pre-Work / PoC / CCHP / Benchmark Objective'
      : 'YES → Auto-fetch GPMS 2.0 Metadata';

  const dbPreview = `DB_LINK: Heat=${heat} | AD=118492 (Dr. A. Pathak) | Project=${
    gpms === 'UNAVAILABLE' ? 'OBJECTIVE_FALLBACK' : gpms
  } | Notify=${selectedLabs.length ? selectedLabs.join(', ') : 'Select Lab'} In-charge & Associates`;

  const ringClass = (step: number) =>
    focusedStep === step ? 'ring-2 ring-light-primary' : '';

  return (
    <LimsShell activeView="architecture" onNavigate={onNavigate}>
      {/* Page Header */}
      <section className="flex flex-col gap-gutter-xs">
        <span className="font-mono text-mono-sm text-light-secondary">
          SYSTEM ARCHITECTURE &amp; UX BLUEPRINT · AD SSO + MIS + GPMS 2.0 + EQBS/LIMS
        </span>
        <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
          End-to-End Request Flowchart &amp; Side-by-Side UI
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant max-w-prose text-pretty">
          Unified workflow mapping Active Directory authentication, Heat ID resolution (TSK, TSM,
          TSJ, TRD), GPMS 2.0 or objective fallback, EQBS/LIMS multi-group allotment, automated
          notifications, and relational database storage.
        </p>
      </section>

      {/* Three-Perspective Synthesis Bar */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
          <span className="font-mono text-mono-sm text-light-secondary">
            01 · UX &amp; EFFICIENCY
          </span>
          <h2 className="font-headline text-title-md text-light-on-surface">
            Progressive Disclosure
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            AD SSO pre-fills researcher identity; dynamic dropdowns reveal TRD chemistry tolerances
            or GPMS fallback objectives only when triggered.
          </p>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
          <span className="font-mono text-mono-sm text-light-secondary">
            02 · SYSTEMS &amp; DATA
          </span>
          <h2 className="font-headline text-title-md text-light-on-surface">
            API &amp; Relational Linkage
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Live connectors to AD SSO, TSK/TSM/TSJ Production MIS, GPMS 2.0, and EQBS/LIMS anchor
            every result to Heat ID + Personal No.
          </p>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
          <span className="font-mono text-mono-sm text-light-primary">
            03 · COMPLIANCE &amp; EXCEPTIONS
          </span>
          <h2 className="font-headline text-title-md text-light-on-surface">
            Fallback &amp; Multi-Allotment
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Captures non-GPMS objectives (PoC, CCHP, Benchmark), routes TRD new-heat requests, and
            notifies multiple labs simultaneously.
          </p>
        </article>
      </section>

      {/* Side-by-Side Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Left: Process Flowchart */}
        <div className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-sm">
            <span className="font-headline text-title-md text-light-on-surface">
              1. Process Flowchart
            </span>
            <span className="font-mono text-mono-sm text-light-secondary">
              CLICK STEP TO FOCUS
            </span>
          </div>

          <div className="flex flex-col items-stretch gap-gutter-xs">
            <button
              type="button"
              onClick={() => setFocusedStep(1)}
              className={`text-left p-gutter-md rounded border bg-light-surface-container-low flex flex-col gap-gutter-xs cursor-pointer ${
                focusedStep === 1 ? 'border-light-secondary' : 'border-light-outline-variant'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-mono-sm text-light-secondary">
                  STEP 1 · START / AUTH
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  AD SSO
                </span>
              </div>
              <span className="font-label text-label-md text-light-on-surface">
                Fetch Name &amp; Personal No. from Tata Steel AD ID
              </span>
            </button>

            <div className="flex justify-center text-light-outline">
              <ArrowDown className="w-4 h-4" aria-hidden="true" />
            </div>

            <button
              type="button"
              onClick={() => setFocusedStep(2)}
              className={`text-left p-gutter-md rounded border bg-light-surface-container-low flex flex-col gap-gutter-xs cursor-pointer ${
                focusedStep === 2 ? 'border-light-primary' : 'border-light-outline-variant'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-mono-sm text-light-primary">
                  STEP 2 · HEAT ID SOURCE
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  BRANCH
                </span>
              </div>
              <span className="font-label text-label-md text-light-on-surface">
                Select Source: TSK / TSM / TSJ (MIS) vs. TRD (R&amp;D)
              </span>
              <span className="font-mono text-mono-sm text-light-secondary">
                {heatBranchText}
              </span>
            </button>

            <div className="flex justify-center text-light-outline">
              <ArrowDown className="w-4 h-4" aria-hidden="true" />
            </div>

            <button
              type="button"
              onClick={() => setFocusedStep(3)}
              className={`text-left p-gutter-md rounded border bg-light-surface-container-low flex flex-col gap-gutter-xs cursor-pointer ${
                focusedStep === 3 ? 'border-light-primary' : 'border-light-outline-variant'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-mono-sm text-light-primary">
                  STEP 3 · PROJECT / OBJECTIVE
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  GPMS 2.0
                </span>
              </div>
              <span className="font-label text-label-md text-light-on-surface">
                GPMS 2.0 Project ID available?
              </span>
              <span className="font-mono text-mono-sm text-light-secondary">
                {projectBranchText}
              </span>
            </button>

            <div className="flex justify-center text-light-outline">
              <ArrowDown className="w-4 h-4" aria-hidden="true" />
            </div>

            <button
              type="button"
              onClick={() => setFocusedStep(4)}
              className={`text-left p-gutter-md rounded border bg-light-surface-container-low flex flex-col gap-gutter-xs cursor-pointer ${
                focusedStep === 4 ? 'border-light-secondary' : 'border-light-outline-variant'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-mono-sm text-light-secondary">
                  STEP 4 · LAB ALLOTMENT
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  EQBS / LIMS
                </span>
              </div>
              <span className="font-label text-label-md text-light-on-surface">
                Allot to R&amp;D Groups (PDG/SCG/MCG/PAG/WJG), Plant QA (TSK/TSM/TSJ), or
                External (CSIR/IIT/Foreign)
              </span>
            </button>

            <div className="flex justify-center text-light-outline">
              <ArrowDown className="w-4 h-4" aria-hidden="true" />
            </div>

            <button
              type="button"
              onClick={() => setFocusedStep(5)}
              className={`text-left p-gutter-md rounded border bg-light-surface-container-low flex flex-col gap-gutter-xs cursor-pointer ${
                focusedStep === 5 ? 'border-light-secondary' : 'border-light-outline-variant'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-mono-sm text-light-secondary">
                  STEP 5 · NOTIFY &amp; LOG
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  DB COMMIT
                </span>
              </div>
              <span className="font-label text-label-md text-light-on-surface">
                Notify Lab In-charge &amp; Associate → Store Test Data linked to Heat ID, AD ID
                &amp; Project
              </span>
            </button>
          </div>
        </div>

        {/* Right: Interactive UI Wireframe */}
        <div className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-sm">
            <span className="font-headline text-title-md text-light-on-surface">
              2. Corresponding User Interface Screen
            </span>
            <span className="font-mono text-mono-sm text-light-primary">
              INTERACTIVE WIREFRAME
            </span>
          </div>

          {/* Step 1 */}
          <div
            className={`p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md transition-shadow ${ringClass(
              1
            )}`}
          >
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-light-secondary">
                STEP 1 · AUTHENTICATED TATA STEEL AD PROFILE
              </span>
              <span className="font-label text-label-md text-light-on-surface">
                Researcher: Dr. A. Pathak · Personal No: 118492 · AD: a.pathak@tatasteel.com
              </span>
            </div>
            <span className="font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-secondary">
              AD SSO VERIFIED
            </span>
          </div>

          {/* Step 2 */}
          <div
            className={`p-gutter-md rounded border border-light-outline-variant flex flex-col gap-gutter-md transition-shadow ${ringClass(
              2
            )}`}
          >
            <span className="font-mono text-mono-sm text-light-primary">
              STEP 2 · SAMPLE SOURCE &amp; HEAT ID SELECTION
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="wf-source"
                  className="font-label text-label-sm text-light-on-surface"
                >
                  Sample Source
                </label>
                <select
                  id="wf-source"
                  value={source}
                  onChange={(e) => handleSourceChange(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  <option value="TSK">TSK — Tata Steel Kalinganagar (MIS)</option>
                  <option value="TSM">TSM — Tata Steel Meramandali (MIS)</option>
                  <option value="TSJ">TSJ — Tata Steel Jamshedpur (MIS)</option>
                  <option value="TRD">TRD — Tata Steel R&amp;D Laboratory</option>
                </select>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="wf-heat"
                  className="font-label text-label-sm text-light-on-surface"
                >
                  Heat ID Dropdown
                </label>
                <select
                  id="wf-heat"
                  value={heat}
                  onChange={(e) => setHeat(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  {(HEAT_CATALOG[source] || []).map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {heat === 'NEW_TRD' && (
              <div className="p-gutter-md rounded bg-light-surface-container-low border border-light-primary/30 flex flex-col gap-gutter-sm">
                <span className="font-label text-label-md text-light-primary">
                  New TRD Heat ID Creation — Target Alloy &amp; Permissible Range
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-mono text-mono-sm text-light-on-surface-variant">
                      C (wt.%)
                    </span>
                    <input
                      type="text"
                      value={trdC}
                      onChange={(e) => setTrdC(e.target.value)}
                      aria-label="Target Carbon range"
                      className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-mono text-mono-sm tabular-nums"
                    />
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-mono text-mono-sm text-light-on-surface-variant">
                      Mn (wt.%)
                    </span>
                    <input
                      type="text"
                      value={trdMn}
                      onChange={(e) => setTrdMn(e.target.value)}
                      aria-label="Target Manganese range"
                      className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-mono text-mono-sm tabular-nums"
                    />
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-mono text-mono-sm text-light-on-surface-variant">
                      Nb (wt.%)
                    </span>
                    <input
                      type="text"
                      value={trdNb}
                      onChange={(e) => setTrdNb(e.target.value)}
                      aria-label="Target Niobium range"
                      className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-mono text-mono-sm tabular-nums"
                    />
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-mono text-mono-sm text-light-on-surface-variant">
                      S max (wt.%)
                    </span>
                    <input
                      type="text"
                      value={trdS}
                      onChange={(e) => setTrdS(e.target.value)}
                      aria-label="Max Sulfur"
                      className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-mono text-mono-sm tabular-nums"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Step 3 */}
          <div
            className={`p-gutter-md rounded border border-light-outline-variant flex flex-col gap-gutter-md transition-shadow ${ringClass(
              3
            )}`}
          >
            <span className="font-mono text-mono-sm text-light-primary">
              STEP 3 · GPMS 2.0 PROJECT ID OR FALLBACK OBJECTIVE
            </span>

            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="wf-gpms"
                className="font-label text-label-sm text-light-on-surface"
              >
                GPMS 2.0 Project ID
              </label>
              <select
                id="wf-gpms"
                value={gpms}
                onChange={(e) => setGpms(e.target.value)}
                className="rounded border border-light-outline-variant bg-light-surface px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                <option value="GPMS-2026-104">
                  GPMS-2026-104 · H₂-Resistant Sour Service Linepipe (Fetched)
                </option>
                <option value="GPMS-2026-089">
                  GPMS-2026-089 · Next-Gen UHSS DP780/980 Formability (Fetched)
                </option>
                <option value="UNAVAILABLE">
                  Not Available in GPMS 2.0 — Enter Testing Objective
                </option>
              </select>
            </div>

            {gpms === 'UNAVAILABLE' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant">
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="wf-obj-type"
                    className="font-label text-label-sm text-light-on-surface"
                  >
                    Objective Category
                  </label>
                  <select
                    id="wf-obj-type"
                    value={objType}
                    onChange={(e) => setObjType(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-body text-body-sm"
                  >
                    <option>Product Development Pre-Work</option>
                    <option>Proof of Concept (R&amp;D Innovation Council / Idea Log)</option>
                    <option>Customer Complaint / External Failure Analysis</option>
                    <option>Benchmark Sample Analysis (Customer / Competitor)</option>
                  </select>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="wf-obj-ref"
                    className="font-label text-label-sm text-light-on-surface"
                  >
                    Idea Log / Complaint No. / Source
                  </label>
                  <input
                    id="wf-obj-ref"
                    type="text"
                    value={objRef}
                    onChange={(e) => setObjRef(e.target.value)}
                    placeholder="e.g., IDEA-2026-412 or CCHP-2026-4418"
                    className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-mono text-mono-sm"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Step 4 */}
          <div
            className={`p-gutter-md rounded border border-light-outline-variant flex flex-col gap-gutter-md transition-shadow ${ringClass(
              4
            )}`}
          >
            <span className="font-mono text-mono-sm text-light-secondary">
              STEP 4 · EQBS / LIMS MULTI-LAB ALLOTMENT
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
              {LAB_OPTIONS.map((lab) => (
                <label
                  key={lab.key}
                  className="flex items-center gap-gutter-xs p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedLabs.includes(lab.key)}
                    onChange={() => toggleLab(lab.key)}
                    className="rounded border-light-primary text-light-primary focus:ring-light-primary"
                  />
                  <span className="font-body text-body-sm">{lab.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Step 5 */}
          <div
            className={`p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-xs transition-shadow ${ringClass(
              5
            )}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <span className="font-mono text-mono-sm text-light-secondary">
                STEP 5 · NOTIFICATIONS &amp; DATABASE RECORD LINKAGE
              </span>
              <span className="font-mono text-mono-sm text-light-primary">
                AUTO-DISPATCH READY
              </span>
            </div>
            <p className="font-mono text-mono-sm text-light-on-surface tabular-nums break-words">
              {dbPreview}
            </p>
          </div>
        </div>
      </section>
    </LimsShell>
  );
}
