import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { AppView } from '../types/lims';
import { useLims } from '../context/LimsContext';
import { LimsShell } from '../components/LimsShell';

interface PilotMeltRequestProps {
  onNavigate: (view: AppView, heatId?: string) => void;
}

const FURNACE_OPTIONS = [
  { value: '01', label: '50 kg Vacuum Induction Melting (VIM)' },
  { value: '02', label: '100 kg Air Induction Furnace (AIF)' },
  { value: '03', label: 'Electroslag Remelting (ESR) Ingot' },
];

const INITIAL_CHEM: Record<string, string> = {
  C: '0.055',
  Mn: '1.500',
  Si: '0.220',
  Al: '0.030',
  Nb: '0.045',
  V: '0.020',
  Ti: '0.015',
  Cr: '0.000',
  Ni: '0.000',
  Cu: '0.000',
  S: '0.001',
  P: '0.001',
};

const CHEM_KEYS = ['C', 'Mn', 'Si', 'Al', 'Nb', 'V', 'Ti', 'Cr', 'Ni', 'Cu', 'S', 'P'];

export function PilotMeltRequest({ onNavigate }: PilotMeltRequestProps) {
  const { addPilotMeltHeat } = useLims();
  const [grade, setGrade] = useState('EXP-X70-NbV (H₂-Trap Variant)');
  const [furnaceCode, setFurnaceCode] = useState('01');
  const [aim, setAim] = useState(
    'Evaluate combined Nb-V carbonitride nanoprecipitation on hydrogen trapping efficiency and Charpy toughness at -40 °C prior to LD2 plant scale-up.'
  );
  const [chem, setChem] = useState<Record<string, string>>(INITIAL_CHEM);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const generatedId = `R-20261221-${furnaceCode}`;
  const furnaceLabel =
    FURNACE_OPTIONS.find((f) => f.value === furnaceCode)?.label || FURNACE_OPTIONS[0].label;

  const feBalance = useMemo(() => {
    const sum = CHEM_KEYS.reduce((acc, k) => {
      const n = parseFloat(chem[k]);
      return acc + (Number.isNaN(n) ? 0 : n);
    }, 0);
    return Math.max(0, 100 - sum).toFixed(3);
  }, [chem]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const chemistryList = [
      { label: 'C', value: `${chem.C}%` },
      { label: 'Mn', value: `${chem.Mn}%` },
      { label: 'Si', value: `${chem.Si}%` },
      { label: 'Nb', value: `${chem.Nb}%` },
      { label: 'V', value: `${chem.V}%` },
      { label: 'S', value: `${chem.S}%` },
      { label: 'Fe BAL', value: `${feBalance}%` },
      { label: 'FURNACE', value: furnaceLabel.split(' (')[0] },
    ];
    addPilotMeltHeat({
      id: generatedId,
      grade: grade.trim() || 'EXP-Alloy Variant',
      furnaceLabel,
      aim: aim.trim(),
      chemistry: chemistryList,
    });
    setSubmittedId(generatedId);
  };

  return (
    <LimsShell activeView="pilot-melt" onNavigate={onNavigate} maxWidthClass="max-w-5xl">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg">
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
            R&amp;D Pilot Melting Heat Request
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty max-w-prose">
            Owned by the Product Development Group (Heat Making, Casting, Rolling, Gleeble &amp;
            Dilatometry). A unique R-series Heat Identity with date stamp is generated automatically
            for all downstream sample testing.
          </p>
        </div>

        <div className="shrink-0 bg-light-surface-container-lowest border border-light-outline-variant rounded px-gutter-lg py-gutter-md flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            ASSIGNED R-SERIES HEAT ID
          </span>
          <span className="font-mono text-headline-sm text-light-primary tabular-nums">
            {generatedId}
          </span>
        </div>
      </div>

      {!submittedId ? (
        <form
          onSubmit={handleSubmit}
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-xl"
        >
          {/* Section 1 */}
          <div className="flex flex-col gap-gutter-lg">
            <div className="border-b border-light-outline-variant pb-gutter-sm">
              <h2 className="font-headline text-title-lg text-light-on-surface">
                1. Experimental Grade &amp; Melting Route
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="melt-grade"
                  className="font-label text-label-md text-light-on-surface"
                >
                  Target Steel Grade
                </label>
                <input
                  id="melt-grade"
                  type="text"
                  required
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  placeholder="e.g., EXP-DP1180-Si or Fe-Mn-Al"
                  className="w-full rounded border border-light-outline-variant bg-light-surface text-light-on-surface px-gutter-md py-gutter-sm font-body text-body-md focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="melt-furnace"
                  className="font-label text-label-md text-light-on-surface"
                >
                  R&amp;D Pilot Melting Unit
                </label>
                <select
                  id="melt-furnace"
                  value={furnaceCode}
                  onChange={(e) => setFurnaceCode(e.target.value)}
                  className="w-full rounded border border-light-outline-variant bg-light-surface text-light-on-surface px-gutter-md py-gutter-sm font-body text-body-md focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  {FURNACE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="melt-aim"
                className="font-label text-label-md text-light-on-surface"
              >
                Aim &amp; Metallurgical Objective
              </label>
              <textarea
                id="melt-aim"
                rows={3}
                required
                value={aim}
                onChange={(e) => setAim(e.target.value)}
                placeholder="Describe the target microstructure, mechanical properties, or residual-tolerance hypothesis..."
                className="w-full rounded border border-light-outline-variant bg-light-surface text-light-on-surface px-gutter-md py-gutter-sm font-body text-body-md focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              />
            </div>
          </div>

          {/* Section 2: Target Alloy Chemistry */}
          <div className="flex flex-col gap-gutter-lg">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-sm">
              <h2 className="font-headline text-title-lg text-light-on-surface">
                2. Target Alloy Chemistry (wt.%)
              </h2>
              <span className="font-mono text-mono-md text-light-secondary tabular-nums">
                Fe Balance: {feBalance}%
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-gutter-md">
              {CHEM_KEYS.map((el) => (
                <div key={el} className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor={`chem-${el}`}
                    className="font-mono text-mono-sm text-light-on-surface-variant"
                  >
                    {el} (%)
                  </label>
                  <input
                    id={`chem-${el}`}
                    type="number"
                    step="0.001"
                    min="0"
                    value={chem[el]}
                    onChange={(e) =>
                      setChem((prev) => ({ ...prev, [el]: e.target.value }))
                    }
                    className="w-full rounded border border-light-outline-variant bg-light-surface text-light-on-surface px-gutter-sm py-gutter-sm font-mono text-mono-md tabular-nums focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Submit Row */}
          <div className="flex flex-wrap items-center justify-end gap-gutter-md pt-gutter-md border-t border-light-outline-variant">
            <button
              type="button"
              onClick={() => onNavigate('registry')}
              className="px-gutter-lg py-gutter-sm rounded border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-gutter-xl py-gutter-sm rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg transition-colors duration-state-change cursor-pointer"
            >
              Generate R-Series Heat ID &amp; Submit Melt
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-light-surface-container-lowest border border-light-secondary rounded p-gutter-xl flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-lg">
          <div className="flex items-center gap-gutter-md">
            <CheckCircle2 className="w-8 h-8 text-light-secondary shrink-0" aria-hidden="true" />
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                R&amp;D Pilot Heat Registered:{' '}
                <span className="font-mono text-light-primary tabular-nums">{submittedId}</span>
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Target chemistry and aim have been logged for the pilot melting plant. All future
                sample tests will link to this R-series Heat ID.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('heat-detail', submittedId)}
              className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low cursor-pointer whitespace-nowrap"
            >
              View Heat Record
            </button>
            <button
              type="button"
              onClick={() => onNavigate('test-request', submittedId)}
              className="px-gutter-lg py-gutter-sm rounded bg-light-secondary text-light-on-secondary font-label text-label-lg cursor-pointer whitespace-nowrap"
            >
              Request Sample Test
            </button>
          </div>
        </div>
      )}
    </LimsShell>
  );
}
