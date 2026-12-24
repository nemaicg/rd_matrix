import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  ArchiveDataset,
  HeatRecord,
  InquiryRecord,
  LimsState,
  MisSource,
  TestRecordItem,
} from '../types/lims';
import { GPMS_PROJECT_CATALOG, INITIAL_LIMS_STATE } from '../data/seedData';

const STORAGE_KEY = 'matrix_lims_state_v1';

interface NewTestRequestPayload {
  misSource: MisSource;
  heatId: string;
  sampleId: string;
  stageKey: string;
  stageLabel: string;
  groupKey: string;
  groupLabel: string;
  methodKey: string;
  methodLabel: string;
  gpmsProjectId: string;
  isRepeat: boolean;
  justification?: string;
  externalInstitution?: string;
  externalRef?: string;
  cchpCaseId?: string;
  cchpCoilNo?: string;
}

interface NewPilotMeltPayload {
  id: string;
  grade: string;
  furnaceLabel: string;
  aim: string;
  chemistry: Array<{ label: string; value: string }>;
}

interface LimsContextValue {
  state: LimsState;
  getHeatById: (id: string) => HeatRecord | undefined;
  addTestRequest: (payload: NewTestRequestPayload) => void;
  reuseExistingTest: (heatId: string, gpmsProjectId: string, methodLabel: string) => void;
  addPilotMeltHeat: (payload: NewPilotMeltPayload) => void;
  shareHeatWithProject: (heatId: string, projectId: string, researcher: string) => void;
  stageArchive: (heatId: string, archiveId: string) => void;
  approveEnvelope: (gradeKey: string) => void;
  addInquiry: (payload: Omit<InquiryRecord, 'id' | 'createdAt'>) => void;
  resetDemoData: () => void;
}

const LimsContext = createContext<LimsContextValue | undefined>(undefined);

function loadInitialState(): LimsState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_LIMS_STATE;
    const parsed = JSON.parse(raw) as Partial<LimsState>;
    if (!parsed || !Array.isArray(parsed.heats) || parsed.heats.length === 0) {
      return INITIAL_LIMS_STATE;
    }
    return {
      ...INITIAL_LIMS_STATE,
      ...parsed,
    };
  } catch {
    return INITIAL_LIMS_STATE;
  }
}

export function LimsProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<LimsState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const getHeatById = (id: string) => state.heats.find((h) => h.id === id);

  const todayIso = () => new Date().toISOString().slice(0, 10);

  const addTestRequest = (payload: NewTestRequestPayload) => {
    const isChar =
      payload.groupKey === 'prod-char' ||
      payload.groupKey === 'external-lab' ||
      payload.groupKey === 'prod-dev';

    const newTest: TestRecordItem = {
      id: `t-${Date.now()}`,
      category: isChar ? 'characterization' : 'performance',
      methodKey: payload.methodKey,
      stageKey: payload.stageKey,
      title: payload.methodLabel.split(' (')[0],
      subtitle:
        payload.groupKey === 'external-lab'
          ? `External Lab · ${payload.externalInstitution || 'IIT Madras'} (${payload.externalRef || 'EXT-2026'})`
          : payload.groupLabel,
      sampleId:
        payload.sampleId === 'NEW'
          ? `SMP-${payload.heatId.slice(-4)}-${Math.floor(10 + Math.random() * 89)}`
          : payload.sampleId,
      stage: payload.cchpCaseId
        ? `${payload.stageLabel} · CCHP ${payload.cchpCaseId}`
        : payload.stageLabel,
      result: payload.isRepeat
        ? `Repeat requested · ${payload.justification || 'Verification run'}`
        : 'Queued for lab analysis',
      researcher: 'Dr. A. Pathak',
      date: todayIso(),
      status: 'QUEUED',
      isRepeat: payload.isRepeat,
      justification: payload.justification,
      externalInstitution: payload.externalInstitution,
      externalRef: payload.externalRef,
      cchpCaseId: payload.cchpCaseId,
      gpmsProjectId: payload.gpmsProjectId !== 'NONE' ? payload.gpmsProjectId : undefined,
    };

    setState((prev) => {
      const updatedHeats = prev.heats.map((h) => {
        if (h.id !== payload.heatId) return h;
        const alreadyHasSample = h.samples.some((s) => s.id === newTest.sampleId);
        const samples = alreadyHasSample
          ? h.samples
          : [
              ...h.samples,
              {
                id: newTest.sampleId,
                title: payload.cchpCaseId
                  ? 'Customer Downstream CCHP Sample'
                  : 'New Lab Test Coupon',
                description: `${payload.stageLabel} · Assigned to ${payload.groupLabel}.`,
                isCchp: Boolean(payload.cchpCaseId),
              },
            ];
        return {
          ...h,
          status: 'in-progress' as const,
          linkedSampleCount: samples.length,
          totalTests: h.totalTests + 1,
          samples,
          tests: [newTest, ...h.tests],
        };
      });

      const newPipelineRow = {
        id: `sp-${Date.now()}`,
        sample: newTest.sampleId,
        heatId: payload.heatId,
        heatLabel: `${payload.heatId} (${payload.misSource})`,
        stage: payload.stageLabel,
        equip: `${newTest.title} · ${payload.groupLabel}`,
        tat: '0.1d / 3.0d',
        status:
          payload.groupKey === 'external-lab'
            ? ('EXTERNAL LAB' as const)
            : ('QUEUED' as const),
        group: payload.groupLabel,
      };

      const newWorkbenchRow = {
        id: `wb-${Date.now()}`,
        type: payload.isRepeat ? ('repeat' as const) : ('test' as const),
        gpms: payload.gpmsProjectId !== 'NONE' ? payload.gpmsProjectId : 'STANDALONE',
        sample: newTest.sampleId,
        heatId: payload.heatId,
        heatLabel: `${payload.heatId} (${payload.misSource})`,
        prep: payload.cchpCaseId ? `CCHP ${payload.cchpCaseId} · Coil ${payload.cchpCoilNo || 'Linked'}` : 'Queued for specimen prep',
        test: `${payload.isRepeat ? 'REPEAT RUN' : 'NEW REQUEST'} · ${newTest.title}`,
        result: payload.isRepeat
          ? `Repeat logged · ${payload.justification || 'Authorized override'}`
          : 'Awaiting instrument run',
        actionLabel: 'View Record',
        targetView: 'heat-detail' as const,
      };

      return {
        ...prev,
        heats: updatedHeats,
        samplePipeline: [newPipelineRow, ...prev.samplePipeline],
        workbenchItems: [newWorkbenchRow, ...prev.workbenchItems],
      };
    });
  };

  const reuseExistingTest = (heatId: string, gpmsProjectId: string, methodLabel: string) => {
    setState((prev) => {
      const updatedHeats = prev.heats.map((h) => {
        if (h.id !== heatId) return h;
        const projKey = gpmsProjectId !== 'NONE' ? gpmsProjectId : 'GPMS-2026-104';
        const exists = h.sharedProjects.some((p) => p.projectId === projKey);
        if (exists) return h;
        const catalogItem = GPMS_PROJECT_CATALOG[projKey];
        return {
          ...h,
          sharedProjects: [
            ...h.sharedProjects,
            {
              id: `sh-${Date.now()}`,
              projectId: projKey,
              title: catalogItem?.title || 'Shared R&D Project',
              researcher: 'Dr. A. Pathak',
              scope: `Reused · ${methodLabel.split(' (')[0]}`,
              linkedDate: todayIso(),
            },
          ],
        };
      });

      return {
        ...prev,
        duplicateTestsPrevented: prev.duplicateTestsPrevented + 1,
        heats: updatedHeats,
      };
    });
  };

  const addPilotMeltHeat = (payload: NewPilotMeltPayload) => {
    setState((prev) => {
      if (prev.heats.some((h) => h.id === payload.id)) {
        return prev;
      }
      const newHeat: HeatRecord = {
        id: payload.id,
        mis: 'RND',
        grade: payload.grade,
        program: 'R-series special pilot melt',
        fullTitle: payload.grade,
        subtitle: `R&D Pilot Melting (${payload.furnaceLabel}) · Product Development Group experimental melt registered on ${todayIso()}.`,
        plant: `${payload.furnaceLabel.split(' (')[0]} · R&D Pilot`,
        furnace: payload.furnaceLabel,
        castDate: todayIso(),
        status: 'in-progress',
        linkedSampleCount: 1,
        completedTests: 0,
        totalTests: 1,
        searchTokens: `${payload.id} ${payload.grade} ${payload.furnaceLabel} r&d pilot melt`.toLowerCase(),
        objective: payload.aim,
        chemistry: payload.chemistry,
        tests: [],
        samples: [
          {
            id: `SMP-${payload.id.slice(-5)}-01`,
            title: 'As-Cast Pilot Ingot Coupon',
            description: `Target melt from ${payload.furnaceLabel}. Ready for rolling & Gleeble simulation.`,
          },
        ],
        sharedProjects: [],
        archives: [],
      };
      return {
        ...prev,
        heats: [newHeat, ...prev.heats],
      };
    });
  };

  const shareHeatWithProject = (heatId: string, projectId: string, researcher: string) => {
    const cleanResearcher = researcher.trim() || 'Dr. P. Sen';
    const catalog = GPMS_PROJECT_CATALOG[projectId];
    setState((prev) => ({
      ...prev,
      heats: prev.heats.map((h) => {
        if (h.id !== heatId) return h;
        return {
          ...h,
          sharedProjects: [
            ...h.sharedProjects,
            {
              id: `sh-${Date.now()}`,
              projectId,
              title: catalog?.title || 'GPMS 2.0 Collaboration Project',
              researcher: cleanResearcher,
              scope: 'Shared · Full Heat ID Dataset',
              linkedDate: todayIso(),
            },
          ],
        };
      }),
    }));
  };

  const stageArchive = (heatId: string, archiveId: string) => {
    setState((prev) => ({
      ...prev,
      heats: prev.heats.map((h) => {
        if (h.id !== heatId) return h;
        return {
          ...h,
          archives: h.archives.map((a): ArchiveDataset => {
            if (a.id !== archiveId) return a;
            return { ...a, state: 'STAGED FOR ANALYSIS', stageable: false };
          }),
        };
      }),
    }));
  };

  const approveEnvelope = (gradeKey: string) => {
    setState((prev) => ({
      ...prev,
      approvedEnvelopes: {
        ...prev.approvedEnvelopes,
        [gradeKey]: todayIso(),
      },
    }));
  };

  const addInquiry = (payload: Omit<InquiryRecord, 'id' | 'createdAt'>) => {
    setState((prev) => ({
      ...prev,
      inquiries: [
        {
          id: `inq-${Date.now()}`,
          createdAt: todayIso(),
          ...payload,
        },
        ...prev.inquiries,
      ],
    }));
  };

  const resetDemoData = () => {
    setState(INITIAL_LIMS_STATE);
  };

  return (
    <LimsContext.Provider
      value={{
        state,
        getHeatById,
        addTestRequest,
        reuseExistingTest,
        addPilotMeltHeat,
        shareHeatWithProject,
        stageArchive,
        approveEnvelope,
        addInquiry,
        resetDemoData,
      }}
    >
      {children}
    </LimsContext.Provider>
  );
}

export function useLims() {
  const ctx = useContext(LimsContext);
  if (!ctx) throw new Error('useLims must be used inside LimsProvider');
  return ctx;
}
