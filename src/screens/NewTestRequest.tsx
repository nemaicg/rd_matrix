import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  ExternalLink,
  History,
  Share2,
} from 'lucide-react';
import { AppView, MisSource } from '../types/lims';
import {
  GPMS_PROJECT_CATALOG,
  METHOD_OPTIONS,
  PROCESSING_STAGES,
  RND_GROUPS,
  STAGE_SUGGESTIONS,
} from '../data/seedData';
import { useLims } from '../context/LimsContext';
import { LimsShell } from '../components/LimsShell';

interface NewTestRequestProps {
  initialHeatId?: string;
  onNavigate: (view: AppView, heatId?: string) => void;
}

export function NewTestRequest({ initialHeatId, onNavigate }: NewTestRequestProps) {
  const { state, addTestRequest, reuseExistingTest } = useLims();

  const initialHeat = initialHeatId
    ? state.heats.find((h) => h.id === initialHeatId)
    : state.heats[0];

  const [misSource, setMisSource] = useState<MisSource>(initialHeat?.mis || 'TSJ');
  const [heatId, setHeatId] = useState(initialHeat?.id || 'HT-2026-8841');
  const [sampleId, setSampleId] = useState(
    initialHeat?.samples[0]?.id || 'SMP-8841-A1'
  );
  const [stageKey, setStageKey] = useState('hot-rolled');
  const [groupKey, setGroupKey] = useState('prod-char');
  const [methodKey, setMethodKey] = useState('ebsd');
  const [gpmsProjectId, setGpmsProjectId] = useState('GPMS-2026-104');

  const [cchpCaseId, setCchpCaseId] = useState('CCHP-2026-4418');
  const [cchpCoilNo, setCchpCoilNo] = useState('MIS-CL-9042');
  const [extInstitution, setExtInstitution] = useState('IIT Madras');
  const [extRefId, setExtRefId] = useState('EXT-IITM-2026-08');

  const [overrideDuplicate, setOverrideDuplicate] = useState(false);
  const [repeatReason, setRepeatReason] = useState('');
  const [queuedNotice, setQueuedNotice] = useState<string | null>(null);
  const [submittedSummary, setSubmittedSummary] = useState<string | null>(null);

  const heatsForSource = useMemo(() => {
    const matches = state.heats.filter((h) => h.mis === misSource);
    return matches.length > 0 ? matches : state.heats;
  }, [state.heats, misSource]);

  const selectedHeat = useMemo(
    () => state.heats.find((h) => h.id === heatId) || heatsForSource[0],
    [state.heats, heatId, heatsForSource]
  );

  const methodsForGroup = METHOD_OPTIONS[groupKey] || METHOD_OPTIONS['prod-char'];
  const currentMethodLabel =
    methodsForGroup.find((m) => m.value === methodKey)?.label || methodsForGroup[0]?.label || '';
  const currentStageLabel =
    PROCESSING_STAGES.find((s) => s.value === stageKey)?.label || '';
  const currentGroup =
    RND_GROUPS.find((g) => g.value === groupKey) || RND_GROUPS[0];

  const duplicateMatch = useMemo(() => {
    if (!selectedHeat) return undefined;
    return selectedHeat.tests.find(
      (t) => t.methodKey === methodKey && t.stageKey === stageKey
    );
  }, [selectedHeat, methodKey, stageKey]);

  const suggestions = STAGE_SUGGESTIONS[stageKey] || STAGE_SUGGESTIONS.default;

  const canSubmit = !duplicateMatch || (overrideDuplicate && repeatReason.trim().length > 0);

  const handleMisChange = (nextMis: MisSource) => {
    setMisSource(nextMis);
    const list = state.heats.filter((h) => h.mis === nextMis);
    if (list.length > 0) {
      setHeatId(list[0].id);
      setSampleId(list[0].samples[0]?.id || 'NEW');
    }
    setOverrideDuplicate(false);
  };

  const handleHeatChange = (nextHeatId: string) => {
    setHeatId(nextHeatId);
    const h = state.heats.find((item) => item.id === nextHeatId);
    setSampleId(h?.samples[0]?.id || 'NEW');
    setOverrideDuplicate(false);
  };

  const handleGroupChange = (nextGroup: string) => {
    setGroupKey(nextGroup);
    const nextMethods = METHOD_OPTIONS[nextGroup] || [];
    if (nextMethods.length > 0) setMethodKey(nextMethods[0].value);
    setOverrideDuplicate(false);
  };

  const applySuggestedTest = (grp: string, method: string, title: string) => {
    setGroupKey(grp);
    setMethodKey(method);
    setOverrideDuplicate(false);
    setQueuedNotice(`Loaded "${title}" into this test request.`);
  };

  const handleReuseExisting = () => {
    reuseExistingTest(selectedHeat.id, gpmsProjectId, currentMethodLabel);
    const target =
      gpmsProjectId !== 'NONE'
        ? `GPMS 2.0 project ${gpmsProjectId}`
        : 'your research workspace';
    setSubmittedSummary(
      `Existing ${currentMethodLabel} data for Heat ID ${selectedHeat.id} has been shared with ${target} — no repeat test or new lab heat required.`
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || !selectedHeat) return;

    addTestRequest({
      misSource,
      heatId: selectedHeat.id,
      sampleId,
      stageKey,
      stageLabel: currentStageLabel,
      groupKey,
      groupLabel: currentGroup.shortLabel,
      methodKey,
      methodLabel: currentMethodLabel,
      gpmsProjectId,
      isRepeat: Boolean(duplicateMatch),
      justification: duplicateMatch ? repeatReason.trim() : undefined,
      externalInstitution: groupKey === 'external-lab' ? extInstitution : undefined,
      externalRef: groupKey === 'external-lab' ? extRefId.trim() : undefined,
      cchpCaseId: stageKey === 'cchp-customer' ? cchpCaseId.trim() : undefined,
      cchpCoilNo: stageKey === 'cchp-customer' ? cchpCoilNo.trim() : undefined,
    });

    let summary = `Work order routed to ${currentGroup.shortLabel} (${currentMethodLabel} · ${currentStageLabel}) and attached to Heat ID ${selectedHeat.id}`;
    if (groupKey === 'external-lab') {
      summary += ` via ${extInstitution} (${extRefId.trim() || 'EXT-IITM-2026-08'})`;
    }
    if (stageKey === 'cchp-customer') {
      summary += ` + CCHP sample ${cchpCaseId.trim() || 'CCHP-2026-4418'}`;
    }
    summary +=
      gpmsProjectId !== 'NONE' ? ` + GPMS 2.0 project ${gpmsProjectId}.` : '.';
    setSubmittedSummary(summary);
  };

  const selectedGpmsMeta =
    gpmsProjectId !== 'NONE' ? GPMS_PROJECT_CATALOG[gpmsProjectId] : undefined;

  return (
    <LimsShell activeView="test-request" onNavigate={onNavigate} maxWidthClass="max-w-5xl">
      <div className="flex flex-col gap-gutter-xs">
        <button
          type="button"
          onClick={() => onNavigate('registry')}
          className="inline-flex items-center gap-gutter-xs font-label text-label-md text-light-on-surface-variant hover:text-light-primary w-fit cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Heat Registry</span>
        </button>
        <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
          New Sample Test Request
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty max-w-prose">
          Select a Heat Identity from Production MIS or R&amp;D Pilot Melting and specify the
          characterization or product performance test. MaTRIx automatically checks prior records on
          the same Heat ID.
        </p>
      </div>

      {!submittedSummary ? (
        <form
          onSubmit={handleSubmit}
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-xl"
        >
          {/* Step 1: Production MIS Source, Heat ID & Sample */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="mis-source-select"
                className="font-label text-label-md text-light-on-surface"
              >
                1. Production MIS Source
              </label>
              <select
                id="mis-source-select"
                value={misSource}
                onChange={(e) => handleMisChange(e.target.value as MisSource)}
                className="w-full rounded border border-light-outline-variant bg-light-surface text-light-on-surface px-gutter-md py-gutter-sm font-body text-body-md focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                <option value="TSJ">TSJ · Tata Steel Jamshedpur</option>
                <option value="TSK">TSK · Tata Steel Kalinganagar</option>
                <option value="TSM">TSM · Tata Steel Meramandly</option>
                <option value="RND">R-Series · R&amp;D Pilot Melt</option>
              </select>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="mis-heat-select"
                className="font-label text-label-md text-light-on-surface"
              >
                2. Heat Identity (MIS / R-Series)
              </label>
              <select
                id="mis-heat-select"
                value={selectedHeat?.id || ''}
                onChange={(e) => handleHeatChange(e.target.value)}
                className="w-full rounded border border-light-outline-variant bg-light-surface text-light-on-surface px-gutter-md py-gutter-sm font-mono text-mono-md focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                {heatsForSource.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.id} · {h.grade} ({h.caster || h.furnace?.split(' ')[0] || h.mis})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="sample-select"
                className="font-label text-label-md text-light-on-surface"
              >
                3. Linked Sample ID
              </label>
              <select
                id="sample-select"
                value={sampleId}
                onChange={(e) => setSampleId(e.target.value)}
                className="w-full rounded border border-light-outline-variant bg-light-surface text-light-on-surface px-gutter-md py-gutter-sm font-mono text-mono-md focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                {(selectedHeat?.samples || []).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.id} · {s.title}
                  </option>
                ))}
                <option value="NEW">+ Register New Sample</option>
              </select>
            </div>
          </div>

          {/* Step 1B: Processing Stage & R&D Group */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="process-stage-select"
                className="font-label text-label-md text-light-on-surface"
              >
                4. Processing Stage
              </label>
              <select
                id="process-stage-select"
                value={stageKey}
                onChange={(e) => {
                  setStageKey(e.target.value);
                  setOverrideDuplicate(false);
                }}
                className="w-full rounded border border-light-outline-variant bg-light-surface text-light-on-surface px-gutter-md py-gutter-sm font-body text-body-md focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                {PROCESSING_STAGES.map((st) => (
                  <option key={st.value} value={st.value}>
                    {st.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="test-category"
                className="font-label text-label-md text-light-on-surface"
              >
                5. R&amp;D Group &amp; Equipment Owner
              </label>
              <select
                id="test-category"
                value={groupKey}
                onChange={(e) => handleGroupChange(e.target.value)}
                className="w-full rounded border border-light-outline-variant bg-light-surface text-light-on-surface px-gutter-md py-gutter-sm font-body text-body-md focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                {RND_GROUPS.map((g) => (
                  <option key={g.value} value={g.value}>
                    {g.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* CCHP Scientific Services Traceability */}
          {stageKey === 'cchp-customer' && (
            <div className="bg-light-surface-container-low border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <span className="font-headline text-title-md text-light-on-surface">
                  CCHP Scientific Services · Customer Defect / Failure Sample
                </span>
                <span className="font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-secondary">
                  CCHP AUTO-LINKED TO HEAT ID
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="cchp-case-id"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    CCHP Case / Ticket ID
                  </label>
                  <input
                    id="cchp-case-id"
                    type="text"
                    value={cchpCaseId}
                    onChange={(e) => setCchpCaseId(e.target.value)}
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface px-gutter-md py-gutter-sm font-mono text-mono-sm focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  />
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="cchp-coil-no"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    Customer HR / CR Coil No.
                  </label>
                  <input
                    id="cchp-coil-no"
                    type="text"
                    value={cchpCoilNo}
                    onChange={(e) => setCchpCoilNo(e.target.value)}
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface px-gutter-md py-gutter-sm font-mono text-mono-sm focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  />
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface">
                    Handling Group
                  </span>
                  <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface-variant">
                    Scientific Services · Failure Analysis
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* External Lab Collaboration Panel */}
          {groupKey === 'external-lab' && (
            <div className="bg-light-surface-container-low border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <span className="font-headline text-title-md text-light-on-surface">
                  External Laboratory / Institution Collaboration
                </span>
                <span className="font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-secondary">
                  LINKED TO HEAT ID &amp; GPMS 2.0
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="ext-institution"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    Partner Institution (IIT / CSIR)
                  </label>
                  <select
                    id="ext-institution"
                    value={extInstitution}
                    onChange={(e) => setExtInstitution(e.target.value)}
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface px-gutter-md py-gutter-sm font-body text-body-sm focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  >
                    <option value="IIT Madras">IIT Madras (National APT / Micro-Analysis)</option>
                    <option value="IIT Kharagpur">
                      IIT Kharagpur (Metallurgical &amp; Materials Engg.)
                    </option>
                    <option value="IIT Bombay">IIT Bombay (Advanced Characterization)</option>
                    <option value="CSIR-NML Jamshedpur">
                      CSIR-NML Jamshedpur (Creep &amp; Fracture Lab)
                    </option>
                    <option value="RRCAT / CSIR">RRCAT / Other CSIR Accredited Lab</option>
                  </select>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="ext-ref-id"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    External Work Order / MoU Ref.
                  </label>
                  <input
                    id="ext-ref-id"
                    type="text"
                    value={extRefId}
                    onChange={(e) => setExtRefId(e.target.value)}
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface px-gutter-md py-gutter-sm font-mono text-mono-sm focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  />
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface">
                    Result Linkage
                  </span>
                  <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface-variant">
                    Heat ID + GPMS 2.0 Project
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Specific Equipment & Test Method */}
          <div className="flex flex-col gap-gutter-sm">
            <label
              htmlFor="test-method"
              className="font-label text-label-md text-light-on-surface"
            >
              6. Specific Equipment &amp; Test Method
            </label>
            <select
              id="test-method"
              value={methodKey}
              onChange={(e) => {
                setMethodKey(e.target.value);
                setOverrideDuplicate(false);
              }}
              className="w-full rounded border border-light-outline-variant bg-light-surface text-light-on-surface px-gutter-md py-gutter-sm font-body text-body-md focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              {methodsForGroup.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>

            {queuedNotice && (
              <div className="inline-flex items-center gap-gutter-xs text-light-secondary font-body text-body-sm">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>{queuedNotice}</span>
              </div>
            )}
          </div>

          {/* Recommended complementary tests for selected stage */}
          <div className="bg-light-surface-container-low border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-md text-light-on-surface">
                Recommended Complementary Tests
              </span>
              <span className="font-mono text-mono-sm text-light-secondary">
                {suggestions.context}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              {suggestions.items.map((item) => (
                <div
                  key={item.title}
                  className="p-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-between gap-gutter-md"
                >
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-light-on-surface">
                      {item.title}
                    </span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant">
                      {item.owner}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => applySuggestedTest(item.group, item.method, item.title)}
                    className="shrink-0 px-gutter-sm py-gutter-xs rounded border border-light-primary text-light-primary hover:bg-light-primary hover:text-light-on-primary font-label text-label-sm transition-colors duration-state-change cursor-pointer"
                  >
                    Select
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Step 3: Optional GPMS 2.0 Research Project Link */}
          <div className="bg-light-surface-container-low border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <label
                htmlFor="gpms-project-select"
                className="font-label text-label-md text-light-on-surface"
              >
                7. Approved Research Project (GPMS 2.0 · Optional)
              </label>
              <span className="font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-secondary">
                GPMS 2.0 · LOGGED PROJECTS
              </span>
            </div>
            <select
              id="gpms-project-select"
              value={gpmsProjectId}
              onChange={(e) => setGpmsProjectId(e.target.value)}
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface px-gutter-md py-gutter-sm font-body text-body-md focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <option value="NONE">None — Standalone Sample Characterization</option>
              <option value="GPMS-2026-104">
                GPMS-2026-104 · H₂-Resistant Sour Service Linepipe (Approved)
              </option>
              <option value="GPMS-2026-089">
                GPMS-2026-089 · Next-Gen UHSS DP980/1180 Formability (Approved)
              </option>
              <option value="GPMS-2026-112">
                GPMS-2026-112 · EAF Scrap Residual Cu/Sn Control (Approved)
              </option>
              <option value="GPMS-2026-127">
                GPMS-2026-127 · Fe-Mn-Al-C Lightweight Automotive Alloy (Approved)
              </option>
            </select>
            {selectedGpmsMeta && (
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  {selectedGpmsMeta.meta}
                </span>
                <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
                  {selectedGpmsMeta.status}
                </span>
              </div>
            )}
          </div>

          {/* Duplicate Test Alert OR Clean Ready Banner */}
          {duplicateMatch ? (
            <div
              role="alert"
              className="bg-light-error-container border border-light-primary rounded p-gutter-lg flex flex-col gap-gutter-md"
            >
              <div className="flex items-start gap-gutter-md">
                <History
                  className="w-6 h-6 text-light-on-error-container shrink-0"
                  aria-hidden="true"
                />
                <div className="flex flex-col gap-gutter-xs flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <h2 className="font-headline text-title-lg text-light-on-error-container">
                      Existing Test Result Found on This Heat ID
                    </h2>
                    <span className="font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded bg-light-surface-container-lowest text-light-primary tabular-nums">
                      {duplicateMatch.date} · {duplicateMatch.sampleId} · {currentStageLabel}
                    </span>
                  </div>
                  <p className="font-body text-body-md text-light-on-error-container">
                    {currentMethodLabel} ({currentStageLabel}) was already completed for Heat ID{' '}
                    {selectedHeat.id} by {duplicateMatch.researcher} (Result:{' '}
                    {duplicateMatch.result}).
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm border-t border-light-outline-variant">
                <div className="flex flex-wrap items-center gap-gutter-md">
                  <button
                    type="button"
                    onClick={handleReuseExisting}
                    className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-light-surface-container-lowest border border-light-primary text-light-primary hover:bg-light-surface-container-low font-label text-label-md transition-colors duration-state-change cursor-pointer"
                  >
                    <Share2 className="w-4 h-4" aria-hidden="true" />
                    <span>Reuse &amp; Share Result with GPMS 2.0 Project</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('heat-detail', selectedHeat.id)}
                    className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-on-error-container underline hover:no-underline cursor-pointer"
                  >
                    <span>View Heat Record</span>
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <label className="inline-flex items-center gap-gutter-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={overrideDuplicate}
                    onChange={(e) => setOverrideDuplicate(e.target.checked)}
                    className="rounded border-light-primary text-light-primary focus:ring-light-primary"
                  />
                  <span className="font-label text-label-md text-light-on-error-container">
                    Proceed with repeat test anyway
                  </span>
                </label>
              </div>
            </div>
          ) : (
            <div className="bg-light-surface-container-low border border-light-outline-variant rounded p-gutter-lg flex items-center gap-gutter-md">
              <BadgeCheck className="w-6 h-6 text-light-secondary shrink-0" aria-hidden="true" />
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-headline text-title-md text-light-on-surface">
                  No Prior Test Recorded for This Heat ID
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Results will automatically link to the unified Heat Identity record upon
                  completion.
                </span>
              </div>
            </div>
          )}

          {/* Justification (required if repeating) */}
          {duplicateMatch && overrideDuplicate && (
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="repeat-reason"
                className="font-label text-label-md text-light-on-surface"
              >
                Repeat Test Justification (Required)
              </label>
              <textarea
                id="repeat-reason"
                rows={2}
                required
                value={repeatReason}
                onChange={(e) => setRepeatReason(e.target.value)}
                placeholder="e.g., Verifying tail-end coil location or post-annealing microstructure shift"
                className="w-full rounded border border-light-outline-variant bg-light-surface text-light-on-surface px-gutter-md py-gutter-sm font-body text-body-md focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              />
            </div>
          )}

          {/* Submit Row */}
          <div className="flex items-center justify-end gap-gutter-md pt-gutter-md border-t border-light-outline-variant">
            <button
              type="button"
              onClick={() => onNavigate('registry')}
              className="px-gutter-lg py-gutter-sm rounded border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className={`px-gutter-xl py-gutter-sm rounded font-label text-label-lg transition-colors duration-state-change ${
                canSubmit
                  ? 'bg-light-primary text-light-on-primary hover:bg-light-primary-container cursor-pointer'
                  : 'bg-light-surface-container-highest text-light-on-surface-variant opacity-60 cursor-not-allowed'
              }`}
            >
              Log Sample Test Request
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-light-surface-container-lowest border border-light-secondary rounded p-gutter-xl flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-lg">
          <div className="flex items-center gap-gutter-md">
            <CheckCircle2 className="w-8 h-8 text-light-secondary shrink-0" aria-hidden="true" />
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Test Request Linked to Heat Identity
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {submittedSummary}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={() => setSubmittedSummary(null)}
              className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low cursor-pointer whitespace-nowrap"
            >
              Log Another
            </button>
            <button
              type="button"
              onClick={() => onNavigate('heat-detail', selectedHeat.id)}
              className="px-gutter-lg py-gutter-sm rounded bg-light-secondary text-light-on-secondary font-label text-label-lg cursor-pointer whitespace-nowrap"
            >
              View Heat Record
            </button>
          </div>
        </div>
      )}
    </LimsShell>
  );
}
