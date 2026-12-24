import React, { useState } from 'react';
import {
  ArrowRight,
  Box,
  CheckCircle2,
  Factory,
  FlaskConical,
  Hexagon,
  Microscope,
  Recycle,
  X,
} from 'lucide-react';
import { AppView } from '../types/lims';
import { STITCH_IMAGES } from '../data/seedData';
import { useLims } from '../context/LimsContext';
import { SafeImage } from '../components/SafeImage';

interface HomeShowcaseProps {
  onNavigate: (view: AppView) => void;
}

type LabTabKey = 'char' | 'comp' | 'pilot' | 'decarb';

const LAB_TABS: Array<{
  key: LabTabKey;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
  cards: Array<{ kicker: string; title: string; description: string }>;
}> = [
  {
    key: 'char',
    label: 'Characterization',
    Icon: Microscope,
    cards: [
      {
        kicker: 'FE-SEM / EBSD / EDX',
        title: 'Electron Microscopy Suite',
        description:
          'Crystallographic texture mapping, grain boundary misorientation, and elemental phase partitioning down to 10 nm.',
      },
      {
        kicker: 'XRD / AES',
        title: 'Surface & Coating Analysis',
        description:
          'Auger electron spectroscopy and X-ray diffraction for tinplate FeSn₂ intermetallics, MagiZinc®, and oxide interfaces.',
      },
      {
        kicker: 'DIC / PLANE-STRAIN',
        title: 'Formability & Fracture Rigs',
        description:
          'Full-scale plane-strain bendability testing with digital image correlation to detect punch separation in UHSS.',
      },
    ],
  },
  {
    key: 'comp',
    label: 'Computational Metallurgy',
    Icon: Box,
    cards: [
      {
        kicker: 'VORONOI RVE',
        title: 'Micromechanical Homogenization',
        description:
          '2D and 3D representative volume elements predicting macroscopic yield surfaces from hard-and-soft phase morphology.',
      },
      {
        kicker: 'HIGH-STRAIN FEM',
        title: 'Tailored Work-Hardening Models',
        description:
          'Physically based strain-rate and temperature hardening descriptions extending low-strain lab data to stamping simulations.',
      },
      {
        kicker: 'CALPHAD / TMCP',
        title: 'Phase Transformation Kinetics',
        description:
          'Thermodynamic modeling of NbC precipitation, recrystallization kinetics, and continuous annealing line sensitivity.',
      },
    ],
  },
  {
    key: 'pilot',
    label: 'Pilot Scale-Up',
    Icon: Factory,
    cards: [
      {
        kicker: 'VIM / VACUUM MELT',
        title: 'Experimental Alloy Casting',
        description:
          'Controlled-atmosphere ingot casting for custom microalloyed chemistries and trace residual doping studies.',
      },
      {
        kicker: '600–700 °C COILING',
        title: 'Pilot Hot & Cold Rolling',
        description:
          'Multi-pass thermomechanical deformation and continuous annealing simulators replicating plant line schedules.',
      },
      {
        kicker: 'COATING LINE',
        title: 'Functional & PV Substrates',
        description:
          'Pilot-line validation for thin-film photovoltaic steel substrates, electrolytic tinplate, and corrosion-barrier coatings.',
      },
    ],
  },
  {
    key: 'decarb',
    label: 'Circular Decarbonization',
    Icon: Recycle,
    cards: [
      {
        kicker: '> 70% H₂ GAS',
        title: 'Molten Slag Hydrogen Harvesting',
        description:
          '10-tonne pilot demonstration capturing sensible heat from molten slag to generate hydrogen-rich process gas.',
      },
      {
        kicker: 'Cu / Sn / Cr / Ni',
        title: 'Recycled Scrap Residual Control',
        description:
          'Quantifying copper-rich cluster strengthening and oxidation kinetics at 1,180 °C for high-scrap EAF steelmaking.',
      },
      {
        kicker: 'BENEFICIATION',
        title: 'Raw Material Envelope',
        description:
          'High-alumina iron ore slime beneficiation (< 1.5% Al₂O₃) and low-coke submerged arc furnace ferro-alloy routes.',
      },
    ],
  },
];

export function HomeShowcase({ onNavigate }: HomeShowcaseProps) {
  const { addInquiry } = useLims();
  const [activeTab, setActiveTab] = useState<LabTabKey>('char');
  const [modalOpen, setModalOpen] = useState(false);
  const [inquirySubmitted, setInquirySubmitted] = useState(false);
  const [program, setProgram] = useState('Joint R&D Co-Development');
  const [email, setEmail] = useState('');
  const [scope, setScope] = useState('');

  const openInquiry = (trackName?: string) => {
    setProgram(trackName || 'Joint R&D Co-Development');
    setInquirySubmitted(false);
    setModalOpen(true);
  };

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addInquiry({ program, email, scope });
    setInquirySubmitted(true);
    setEmail('');
    setScope('');
  };

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const currentTab = LAB_TABS.find((t) => t.key === activeTab) || LAB_TABS[0];

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Top Site Navigation */}
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-page-margin py-gutter-md flex items-center justify-between gap-gutter-lg">
          <button
            type="button"
            onClick={() => scrollTo('top')}
            className="flex items-center gap-gutter-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary rounded text-left cursor-pointer shrink-0"
          >
            <div className="w-9 h-9 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <Hexagon className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-title-lg text-light-on-surface leading-none whitespace-nowrap">
                MaTRIx
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">
                TATA STEEL R&amp;D
              </span>
            </div>
          </button>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-gutter-xl">
            <button
              type="button"
              onClick={() => scrollTo('programs')}
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
            >
              Research Programs
            </button>
            <button
              type="button"
              onClick={() => scrollTo('characterization')}
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
            >
              Instrumentation
            </button>
            <button
              type="button"
              onClick={() => scrollTo('partners')}
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
            >
              MaterialNEXT
            </button>
            <button
              type="button"
              onClick={() => scrollTo('centres')}
              className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
            >
              Global Centres
            </button>
          </nav>

          <div className="flex items-center gap-gutter-md shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="hidden sm:inline-flex items-center font-label text-label-lg text-light-secondary hover:text-light-tertiary transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              LIMS Portal
            </button>
            <button
              type="button"
              onClick={() => openInquiry()}
              className="inline-flex items-center justify-center gap-gutter-sm bg-light-primary text-light-on-primary hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary px-gutter-lg py-gutter-sm rounded transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="font-label text-label-lg">Request Lab Testing</span>
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Full-Bleed Industrial Hero */}
        <section className="relative bg-dark-surface text-dark-on-surface overflow-hidden">
          <SafeImage
            src={STITCH_IMAGES.heroBuilding}
            alt="Tata Steel Jamshedpur R&D — Dr. J.J. Irani Center for R&D and Research & Control Laboratory building"
            className="absolute inset-0 w-full h-full object-cover object-center"
            fallbackTitle="Dr. J.J. Irani Center for R&D · Jamshedpur"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-dark-surface via-dark-surface/90 to-dark-surface/45"
            aria-hidden="true"
          />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-page-margin py-16 md:py-section-lg flex flex-col gap-12 md:gap-section">
            <div className="max-w-2xl flex flex-col gap-gutter-lg">
              <div className="flex items-center gap-gutter-sm">
                <span
                  role="status"
                  className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-dark-surface-container-high border border-dark-outline-variant text-dark-on-surface"
                >
                  <span className="font-mono text-mono-sm">
                    ISO/IEC 17025 · JAMSHEDPUR &amp; EUROPE
                  </span>
                </span>
              </div>

              <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-dark-on-surface text-balance">
                Atomic precision to plant-scale steel.
              </h1>

              <p className="font-body text-body-lg text-dark-on-surface-variant text-pretty max-w-prose">
                MaTRIx unites sub-micron characterization, multiscale computational metallurgy,
                and pilot rolling lines to co-develop hydrogen-ready, ultra-high-strength, and
                circular steels with industrial partners.
              </p>

              <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-sm">
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="inline-flex items-center justify-center gap-gutter-sm bg-light-primary text-light-on-primary hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-primary px-gutter-lg py-gutter-md rounded transition-colors duration-state-change cursor-pointer"
                >
                  <span className="font-label text-label-lg">Open LIMS Operations Portal</span>
                </button>

                <button
                  type="button"
                  onClick={() => scrollTo('characterization')}
                  className="inline-flex items-center justify-center gap-gutter-sm bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant hover:bg-dark-surface-container-highest focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-secondary px-gutter-lg py-gutter-md rounded transition-colors duration-state-change cursor-pointer"
                >
                  <FlaskConical className="w-4 h-4" aria-hidden="true" />
                  <span className="font-label text-label-lg">View Lab Capabilities</span>
                </button>
              </div>
            </div>

            {/* Key Telemetry Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-lg pt-gutter-xl border-t border-dark-outline-variant max-w-3xl">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-headline text-headline-lg text-dark-on-surface tabular-nums">
                  1,000+
                </span>
                <span className="font-body text-body-sm text-dark-on-surface-variant">
                  Metallurgists &amp; process researchers
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-headline text-headline-lg text-dark-on-surface tabular-nums">
                  &gt; 900 MPa
                </span>
                <span className="font-body text-body-sm text-dark-on-surface-variant">
                  Validated automotive UHSS grades
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-headline text-headline-lg text-dark-on-surface tabular-nums">
                  4 Centres
                </span>
                <span className="font-body text-body-sm text-dark-on-surface-variant">
                  Jamshedpur, IJmuiden, Rotherham, Teesside
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Sticky Sub-Navigation */}
        <nav
          aria-label="Section navigation"
          className="sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-page-margin py-gutter-md flex items-center justify-between gap-gutter-lg overflow-x-auto">
            <div className="flex items-center gap-gutter-lg">
              <button
                type="button"
                onClick={() => scrollTo('programs')}
                className="font-label text-label-lg text-light-primary whitespace-nowrap cursor-pointer"
              >
                01 Flagship Breakthroughs
              </button>
              <button
                type="button"
                onClick={() => scrollTo('characterization')}
                className="font-label text-label-lg text-light-on-surface-variant hover:text-light-on-surface whitespace-nowrap transition-colors duration-state-change cursor-pointer"
              >
                02 Lab &amp; Pilot Suite
              </button>
              <button
                type="button"
                onClick={() => scrollTo('partners')}
                className="font-label text-label-lg text-light-on-surface-variant hover:text-light-on-surface whitespace-nowrap transition-colors duration-state-change cursor-pointer"
              >
                03 Co-Development
              </button>
            </div>
            <div className="hidden lg:flex items-center gap-gutter-sm shrink-0">
              <span
                role="status"
                aria-label="Pilot lines operational"
                className="inline-block w-2.5 h-2.5 rounded-full bg-light-secondary"
              />
              <span className="font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">
                PILOT LINES ACTIVE · Q4 TRIAL SLOTS OPEN
              </span>
            </div>
          </div>
        </nav>

        {/* Alternating 2-Column Research Program Rows */}
        <section
          id="programs"
          className="max-w-7xl mx-auto px-4 sm:px-page-margin py-16 md:py-section-lg flex flex-col gap-16 md:gap-section-lg"
        >
          <div className="max-w-2xl flex flex-col gap-gutter-md">
            <span className="font-mono text-mono-md text-light-secondary">
              FLAGSHIP BREAKTHROUGHS
            </span>
            <h2 className="font-headline text-display-md-mobile md:text-display-md text-light-on-surface text-balance">
              Engineered from microstructure to commercial coil.
            </h2>
          </div>

          {/* Program Row 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span className="font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-primary">
                  2025 R&amp;D 100 AWARD
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  API 5L X65 / X70
                </span>
              </div>
              <h3 className="font-headline text-headline-lg text-light-on-surface text-balance">
                Hydrogen-Resistant Pipeline Steel
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty max-w-prose">
                Designed for high-pressure gaseous hydrogen transport, this grade combines acicular
                and polygonal ferrite with niobium-rich nanoscale precipitates that trap diffusing
                hydrogen and suppress embrittlement.
              </p>

              <div className="grid grid-cols-2 gap-gutter-md pt-gutter-md border-t border-light-outline-variant">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                    NbC Nanotraps
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Controlled precipitation
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                    Plant-Scale
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Hot-rolled to pipe form
                  </span>
                </div>
              </div>

              <div className="pt-gutter-sm">
                <button
                  type="button"
                  onClick={() => openInquiry('Hydrogen-Resistant Pipeline Steel')}
                  className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:text-light-primary-container transition-colors duration-state-change cursor-pointer"
                >
                  <span>Request Grade Qualification Data</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded overflow-hidden border border-light-outline-variant bg-light-surface-container-lowest">
                <SafeImage
                  src={STITCH_IMAGES.microstructureEbsd}
                  alt="Dual-phase and acicular ferrite steel microstructure imaged via polarized metallography"
                  className="w-full h-96 object-cover"
                  fallbackTitle="EBSD Microstructure · API 5L X70"
                />
              </div>
            </div>
          </div>

          {/* Program Row 2 (Reversed) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-6 lg:order-2 flex flex-col gap-gutter-lg">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span className="font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-secondary">
                  AUTOMOTIVE &amp; CIRCULARITY
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  UTS &gt; 900 MPa
                </span>
              </div>
              <h3 className="font-headline text-headline-lg text-light-on-surface text-balance">
                Multiphase UHSS &amp; Scrap Metallurgy
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty max-w-prose">
                Coupling Voronoi micromechanical homogenization with plane-strain bendability rigs
                to eliminate strain inhomogeneity in dual-phase and martensitic steels—while
                tolerating higher recycled scrap residuals.
              </p>

              <div className="grid grid-cols-2 gap-gutter-md pt-gutter-md border-t border-light-outline-variant">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                    &gt; 85% Reduction
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Cold-rolled equiaxed ferrite
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                    30–100% Scrap
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    BOF &amp; EAF impurity models
                  </span>
                </div>
              </div>

              <div className="pt-gutter-sm">
                <button
                  type="button"
                  onClick={() => openInquiry('Multiphase UHSS & Scrap Metallurgy')}
                  className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-secondary hover:text-light-tertiary transition-colors duration-state-change cursor-pointer"
                >
                  <span>Schedule Pilot Rolling Trial</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 lg:order-1">
              <div className="rounded overflow-hidden border border-light-outline-variant bg-light-surface-container-lowest">
                <SafeImage
                  src={STITCH_IMAGES.pilotRollingMill}
                  alt="Laboratory pilot hot-rolling mill processing heated steel strip"
                  className="w-full h-96 object-cover"
                  fallbackTitle="Pilot Hot-Rolling Mill"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Instrumentation & Research Pillars Explorer */}
        <section
          id="characterization"
          className="bg-light-surface-container-low border-y border-light-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-page-margin py-16 md:py-section-lg flex flex-col gap-gutter-xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-lg">
              <div className="max-w-2xl flex flex-col gap-gutter-sm">
                <span className="font-mono text-mono-md text-light-primary">
                  INTEGRATED LAB INFRASTRUCTURE
                </span>
                <h2 className="font-headline text-display-md-mobile md:text-display-md text-light-on-surface text-balance">
                  Four pillars under one roof.
                </h2>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant max-w-md text-pretty">
                Select a laboratory domain to inspect available analytical instruments, simulation
                tools, and pilot-scale facilities.
              </p>
            </div>

            <div className="flex flex-col gap-gutter-xl">
              <div
                role="tablist"
                aria-label="Laboratory domains"
                className="inline-flex flex-wrap items-center gap-gutter-sm border-b border-light-outline-variant pb-gutter-sm"
              >
                {LAB_TABS.map((tab) => {
                  const active = tab.key === activeTab;
                  const Icon = tab.Icon;
                  return (
                    <button
                      key={tab.key}
                      role="tab"
                      type="button"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.key)}
                      className={`inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded font-label text-label-lg transition-colors duration-state-change cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-light-secondary text-light-on-secondary'
                          : 'bg-transparent text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface'
                      }`}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div
                role="tabpanel"
                className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch"
              >
                {currentTab.cards.map((card) => (
                  <article
                    key={card.title}
                    className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md"
                  >
                    <header className="flex flex-col gap-gutter-xs">
                      <span className="font-mono text-mono-sm text-light-secondary">
                        {card.kicker}
                      </span>
                      <h3 className="font-headline text-headline-sm text-light-on-surface">
                        {card.title}
                      </h3>
                    </header>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {card.description}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Jamshedpur Heritage & Three R&D Divisions */}
        <section
          id="heritage"
          className="max-w-7xl mx-auto px-4 sm:px-page-margin pt-16 md:pt-section-lg"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-6">
              <div className="rounded overflow-hidden border border-light-outline-variant bg-light-surface-container-lowest">
                <SafeImage
                  src={STITCH_IMAGES.metallurgyLab}
                  alt="Tata Steel R&D MaTRIx integrated metallurgy and scanning electron microscopy laboratory"
                  className="w-full h-96 object-cover object-center"
                  fallbackTitle="Tata Steel R&D MaTRIx Lab"
                />
                <div className="px-gutter-md py-gutter-sm bg-light-surface-container-low border-t border-light-outline-variant flex items-center justify-between gap-gutter-sm">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">
                    DR. J.J. IRANI CENTER FOR R&amp;D · JAMSHEDPUR
                  </span>
                  <span className="font-mono text-mono-sm text-light-primary">EST. 1937</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span className="font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-primary">
                  FOUNDED 1937
                </span>
                <span className="font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-secondary">
                  BIS LIMS LAB ID: 5182706
                </span>
              </div>

              <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
                Three divisions advancing steel across India &amp; South East Asia.
              </h2>

              <p className="font-body text-body-md text-light-on-surface-variant text-pretty max-w-prose">
                Set up in 1937 at Jamshedpur as the Research and Control Laboratory—now anchored at
                the Dr. J.J. Irani Center for R&amp;D and adjacent Scientific Services
                (Burmamines)—MaTRIx LIMS coordinates sample chain of custody, ISO/IEC 17025 testing,
                and BIS-recognized certification.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md pt-gutter-md border-t border-light-outline-variant">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-mono text-mono-sm text-light-secondary">DIVISION 01</span>
                  <span className="font-label text-label-md text-light-on-surface">
                    Research &amp; Development
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    MCJ, Corrosion Labs, Pilot Lines &amp; IP Cell
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-mono text-mono-sm text-light-secondary">DIVISION 02</span>
                  <span className="font-label text-label-md text-light-on-surface">
                    Scientific Services
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    RAC #1–#3, Metallography, Mechanical &amp; CRMT
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-mono text-mono-sm text-light-secondary">DIVISION 03</span>
                  <span className="font-label text-label-md text-light-on-surface">
                    Refractory Tech Group
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    High-temperature lining &amp; vessel life
                  </span>
                </div>
              </div>

              <div className="pt-gutter-xs flex flex-wrap items-center justify-between gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:text-light-primary-container transition-colors duration-state-change cursor-pointer"
                >
                  <span>Open MaTRIx LIMS Operations Portal</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  INTRANET · AD SSO RESTRICTED
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* MaterialNEXT & Partner Co-Development Strip */}
        <section
          id="partners"
          className="max-w-7xl mx-auto px-4 sm:px-page-margin py-16 md:py-section-lg"
        >
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-xl md:p-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-7 flex flex-col gap-gutter-md">
              <span className="font-mono text-mono-md text-light-primary">
                OPEN INNOVATION &amp; OEM CO-DEVELOPMENT
              </span>
              <h2 className="font-headline text-headline-lg text-light-on-surface text-balance">
                Co-develop grades or book accredited lab testing.
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty max-w-prose">
                Through MaterialNEXT and our Tata Steel Advanced Materials Research Centres
                (TSAMRC), we partner with automotive OEMs, energy pipeline operators, and academic
                institutes from proof-of-concept to plant certification.
              </p>
            </div>
            <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-gutter-md">
              <button
                type="button"
                onClick={() => openInquiry('Joint R&D Co-Development')}
                className="inline-flex items-center justify-center gap-gutter-sm bg-light-primary text-light-on-primary hover:bg-light-primary-container px-gutter-lg py-gutter-md rounded transition-colors duration-state-change cursor-pointer"
              >
                <span className="font-label text-label-lg">Request Lab Testing</span>
              </button>
              <button
                type="button"
                onClick={() => scrollTo('centres')}
                className="inline-flex items-center justify-center gap-gutter-sm bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:border-light-outline hover:bg-light-surface-container-low px-gutter-lg py-gutter-md rounded transition-colors duration-state-change cursor-pointer"
              >
                <span className="font-label text-label-lg">Locate Research Centres</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Global Research Centres Footer */}
      <footer
        id="centres"
        className="bg-light-surface-container-lowest border-t border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-page-margin py-section flex flex-col gap-gutter-xl">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-gutter-xl">
            <div className="flex flex-col gap-gutter-sm">
              <span className="font-headline text-title-lg text-light-on-surface">
                Tata Steel R&amp;D MaTRIx
              </span>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Integrated material research, characterization, and scale-up across India, the
                Netherlands, and the United Kingdom.
              </p>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-light-primary">JAMSHEDPUR, INDIA</span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Central R&amp;D Campus &amp; Pilot Lines
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-light-secondary">
                IJMUIDEN, NETHERLANDS
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                European Technology Centre
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-light-secondary">
                ROTHERHAM &amp; TEESSIDE, UK
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Advanced Steels &amp; Coating Labs
              </span>
            </div>
          </div>
          <div className="pt-gutter-lg border-t border-light-outline-variant flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Tata Steel Limited · Integrated R&amp;D MaTRIx
            </span>
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              ISO/IEC 17025 ACCREDITED TESTING
            </span>
          </div>
        </div>
      </footer>

      {/* Lab Testing & Co-Development Inquiry Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-dark-surface/70 flex items-center justify-center p-gutter-lg"
          role="dialog"
          aria-modal="true"
          aria-labelledby="inquiry-modal-title"
        >
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded max-w-lg w-full p-gutter-xl flex flex-col gap-gutter-lg">
            <div className="flex items-start justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-mono text-mono-sm text-light-primary">
                  LAB TESTING &amp; CO-DEVELOPMENT
                </span>
                <h2
                  id="inquiry-modal-title"
                  className="font-headline text-headline-md text-light-on-surface"
                >
                  Request MaTRIx Evaluation
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close inquiry dialog"
                className="inline-flex items-center justify-center w-10 h-10 bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:border-light-outline rounded cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {!inquirySubmitted ? (
              <form onSubmit={handleInquirySubmit} className="flex flex-col gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="inquiry-program"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    Research Track / Facility
                  </label>
                  <input
                    id="inquiry-program"
                    type="text"
                    value={program}
                    onChange={(e) => setProgram(e.target.value)}
                    className="w-full rounded border border-light-outline-variant bg-light-surface text-light-on-surface px-gutter-md py-gutter-sm font-body text-body-md focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  />
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="inquiry-org"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    Organization &amp; Contact Email
                  </label>
                  <input
                    id="inquiry-org"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="engineering@partner-oem.com"
                    className="w-full rounded border border-light-outline-variant bg-light-surface text-light-on-surface px-gutter-md py-gutter-sm font-body text-body-md focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  />
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="inquiry-scope"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    Target Alloy Grade or Test Standard
                  </label>
                  <textarea
                    id="inquiry-scope"
                    rows={3}
                    value={scope}
                    onChange={(e) => setScope(e.target.value)}
                    placeholder="e.g., EBSD grain size analysis, API 5L X70 hydrogen permeation, or pilot annealing trial"
                    className="w-full rounded border border-light-outline-variant bg-light-surface text-light-on-surface px-gutter-md py-gutter-sm font-body text-body-md focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  />
                </div>
                <div className="flex items-center justify-end gap-gutter-md pt-gutter-sm">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-gutter-lg py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container cursor-pointer"
                  >
                    Send Testing Brief
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex flex-col gap-gutter-md py-gutter-md">
                <div className="flex items-center gap-gutter-sm text-light-secondary">
                  <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                  <span className="font-headline text-title-lg text-light-on-surface">
                    Testing Brief Logged
                  </span>
                </div>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Your specification request has been routed to the MaTRIx characterization and
                  pilot-line coordination desk.
                </p>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-gutter-lg py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
