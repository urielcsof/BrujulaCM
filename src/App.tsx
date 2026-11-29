import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, FileText, WifiOff } from 'lucide-react';
import { DatabaseLibraryModal } from './components/DatabaseLibraryModal';
import { DesktopInstallModal } from './components/DesktopInstallModal';
import { AppView, Header } from './components/Header';
import { ReportView } from './components/ReportView';
import { StepSidebar } from './components/StepSidebar';
import { StepActionPlan } from './components/steps/StepActionPlan';
import { StepAttention } from './components/steps/StepAttention';
import { StepContext } from './components/steps/StepContext';
import { StepDiagnosis } from './components/steps/StepDiagnosis';
import { StepObjective } from './components/steps/StepObjective';
import { StepReview } from './components/steps/StepReview';
import { StepStrategy } from './components/steps/StepStrategy';
import { createEmptyStrategy, EXAMPLE_STRATEGY } from './data/presets';
import {
  DatabaseEngineInfo,
  deleteStrategy,
  generateStrategyId,
  importStrategiesBulk,
  initializeLocalDatabase,
  listStrategies,
  normalizeStrategyData,
  openDesktopDataFolder,
  saveStrategy,
  setSavedActiveStrategyId,
  StoredStrategyRecord,
} from './db/localDb';
import { useOnlineStatus, usePWAInstall } from './hooks/usePWAInstall';
import { StepId, StrategyData, WORKFLOW_STEPS } from './types/strategy';
import { exportStrategyToExcel } from './utils/exportExcel';
import { exportStrategyToPdf } from './utils/exportPdf';
import { countCompletedSteps, getStepCompletion } from './utils/formulas';

export default function App() {
  const [records, setRecords] = useState<StoredStrategyRecord[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [data, setData] = useState<StrategyData>(() => createEmptyStrategy());
  const [dbInfo, setDbInfo] = useState<DatabaseEngineInfo>({
    engine: 'IndexedDB local (Offline)',
    isDesktopElectron: false,
  });
  const [dbReady, setDbReady] = useState(false);

  const [activeView, setActiveView] = useState<AppView>('wizard');
  const [currentStep, setCurrentStep] = useState<StepId>('context');
  const [showDatabaseModal, setShowDatabaseModal] = useState(false);
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const saveTimerRef = useRef<number | null>(null);
  const activeRecordMetaRef = useRef<{ id: string; createdAt: string }>({
    id: '',
    createdAt: new Date().toISOString(),
  });

  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const isOnline = useOnlineStatus();

  const showNotice = (msg: string) => {
    setNotice(msg);
  };

  // Initialize offline local database (SQLite on Electron or IndexedDB in browser/PWA)
  useEffect(() => {
    let mounted = true;
    initializeLocalDatabase()
      .then(({ records: loaded, activeRecord, info }) => {
        if (!mounted) return;
        setRecords(loaded);
        setActiveId(activeRecord.id);
        setData(activeRecord.data);
        setDbInfo(info);
        activeRecordMetaRef.current = {
          id: activeRecord.id,
          createdAt: activeRecord.createdAt,
        };
        setDbReady(true);
      })
      .catch(() => {
        if (!mounted) return;
        setDbReady(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Debounced auto-save to local offline database on any data change
  useEffect(() => {
    if (!dbReady || !activeId) return;

    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }

    saveTimerRef.current = window.setTimeout(() => {
      const recordToSave: StoredStrategyRecord = {
        id: activeId,
        title: data.context.brandName.trim() || 'Sin nombre de marca',
        createdAt: activeRecordMetaRef.current.createdAt,
        updatedAt: new Date().toISOString(),
        data,
      };

      saveStrategy(recordToSave)
        .then((saved) => {
          setRecords((prev) => {
            const exists = prev.some((r) => r.id === saved.id);
            const updated = exists
              ? prev.map((r) => (r.id === saved.id ? saved : r))
              : [saved, ...prev];
            return [...updated].sort((a, b) =>
              b.updatedAt.localeCompare(a.updatedAt)
            );
          });
        })
        .catch(() => {
          // Ignore transient write errors
        });
    }, 250);

    return () => {
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, [data, activeId, dbReady]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const statuses = useMemo(() => getStepCompletion(data), [data]);
  const completedCount = useMemo(() => countCompletedSteps(statuses), [statuses]);

  const currentStepIndex = WORKFLOW_STEPS.findIndex((s) => s.id === currentStep);
  const currentStepMeta = WORKFLOW_STEPS[currentStepIndex];

  const activateRecord = (record: StoredStrategyRecord) => {
    setActiveId(record.id);
    setData(record.data);
    activeRecordMetaRef.current = {
      id: record.id,
      createdAt: record.createdAt,
    };
    setSavedActiveStrategyId(record.id);
  };

  const handleSelectRecord = (id: string) => {
    const found = records.find((r) => r.id === id);
    if (!found) return;
    activateRecord(found);
    setCurrentStep('context');
    showNotice(`Estrategia «${found.title}» cargada desde la base local.`);
  };

  const handleCreateNewStrategy = async () => {
    const now = new Date().toISOString();
    const freshData = createEmptyStrategy();
    const freshRecord: StoredStrategyRecord = {
      id: generateStrategyId(),
      title: 'Nueva estrategia',
      createdAt: now,
      updatedAt: now,
      data: freshData,
    };
    const saved = await saveStrategy(freshRecord);
    const updatedList = await listStrategies();
    setRecords(updatedList);
    activateRecord(saved);
    setCurrentStep('context');
    setActiveView('wizard');
    showNotice('Nueva estrategia creada en la base de datos local.');
  };

  const handleCreateExampleRecord = async () => {
    const now = new Date().toISOString();
    const exampleData: StrategyData = {
      ...EXAMPLE_STRATEGY,
      updatedAt: now,
    };
    const exampleRecord: StoredStrategyRecord = {
      id: generateStrategyId(),
      title: exampleData.context.brandName,
      createdAt: now,
      updatedAt: now,
      data: exampleData,
    };
    const saved = await saveStrategy(exampleRecord);
    const updatedList = await listStrategies();
    setRecords(updatedList);
    activateRecord(saved);
    showNotice('Caso práctico «Consultora de Talleres de IA» guardado en tu base local.');
  };

  const handleDuplicateRecord = async (source: StoredStrategyRecord) => {
    const now = new Date().toISOString();
    const copyName = `${source.data.context.brandName.trim() || source.title} (Copia)`;
    const clonedData: StrategyData = {
      ...normalizeStrategyData(source.data),
      updatedAt: now,
      context: {
        ...source.data.context,
        brandName: copyName,
      },
    };
    const clonedRecord: StoredStrategyRecord = {
      id: generateStrategyId(),
      title: copyName,
      createdAt: now,
      updatedAt: now,
      data: clonedData,
    };
    const saved = await saveStrategy(clonedRecord);
    const updatedList = await listStrategies();
    setRecords(updatedList);
    activateRecord(saved);
    showNotice(`Se duplicó «${copyName}».`);
  };

  const handleDeleteRecord = async (id: string) => {
    await deleteStrategy(id);
    const updatedList = await listStrategies();
    if (updatedList.length === 0) {
      await handleCreateNewStrategy();
      return;
    }
    setRecords(updatedList);
    if (id === activeId) {
      activateRecord(updatedList[0]);
    }
    showNotice('Estrategia eliminada de la base de datos local.');
  };

  const handleExportDatabaseBackup = async () => {
    const all = await listStrategies();
    const payload = {
      app: 'Brujula CM',
      version: 1,
      exportedAt: new Date().toISOString(),
      strategies: all,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const stamp = new Date().toISOString().split('T')[0];
    link.href = url;
    link.download = `brujula-cm-base-datos-${stamp}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showNotice(`Respaldo completo exportado (${all.length} estrategias).`);
  };

  const handleImportDatabaseBackup = (file: File) => {
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        let importedRecords: StoredStrategyRecord[] = [];

        if (Array.isArray(parsed?.strategies)) {
          importedRecords = parsed.strategies;
        } else if (Array.isArray(parsed)) {
          importedRecords = parsed;
        } else if (parsed && parsed.context) {
          const now = new Date().toISOString();
          importedRecords = [
            {
              id: generateStrategyId(),
              title: parsed.context.brandName || 'Estrategia importada',
              createdAt: now,
              updatedAt: now,
              data: normalizeStrategyData(parsed as Partial<StrategyData>),
            },
          ];
        }

        if (importedRecords.length === 0) {
          showNotice('El archivo no contiene estrategias válidas.');
          return;
        }

        const count = await importStrategiesBulk(importedRecords);
        const refreshed = await listStrategies();
        setRecords(refreshed);
        if (refreshed[0]) {
          activateRecord(refreshed[0]);
        }
        showNotice(`Se importaron ${count} estrategias en tu base de datos local.`);
      } catch {
        showNotice('El archivo seleccionado no es un respaldo JSON válido.');
      }
    };
    reader.readAsText(file);
  };

  const handleSelectStep = (step: StepId) => {
    setCurrentStep(step);
    setActiveView('wizard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrevStep = () => {
    if (currentStepIndex > 0) {
      handleSelectStep(WORKFLOW_STEPS[currentStepIndex - 1].id);
    }
  };

  const handleNextStep = () => {
    if (currentStepIndex < WORKFLOW_STEPS.length - 1) {
      handleSelectStep(WORKFLOW_STEPS[currentStepIndex + 1].id);
    } else {
      setActiveView('report');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleExportPdf = () => {
    exportStrategyToPdf(data);
    showNotice('Reporte descargado en formato PDF.');
  };

  const handleExportExcel = () => {
    exportStrategyToExcel(data);
    showNotice('Reporte descargado en formato Excel (.xlsx).');
  };

  const updateSection = <K extends keyof StrategyData>(
    key: K,
    value: StrategyData[K]
  ) => {
    setData((prev) => ({
      ...prev,
      [key]: value,
      updatedAt: new Date().toISOString(),
    }));
  };

  const isDesktopInstalled = isInstalled || dbInfo.isDesktopElectron;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFB] text-slate-900">
      <Header
        activeView={activeView}
        savedCount={records.length}
        isDesktopInstalled={isDesktopInstalled}
        onChangeView={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenDatabase={() => setShowDatabaseModal(true)}
        onOpenInstall={() => setShowInstallModal(true)}
        onQuickExportPdf={handleExportPdf}
      />

      {activeView === 'wizard' ? (
        <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col lg:flex-row">
          <StepSidebar
            currentStep={currentStep}
            statuses={statuses}
            completedCount={completedCount}
            brandName={data.context.brandName}
            savedCount={records.length}
            dbInfo={dbInfo}
            isDesktopInstalled={isDesktopInstalled}
            onSelectStep={handleSelectStep}
            onOpenDatabase={() => setShowDatabaseModal(true)}
            onOpenInstall={() => setShowInstallModal(true)}
            onCreateNewStrategy={handleCreateNewStrategy}
            onLoadExample={handleCreateExampleRecord}
          />

          <main className="flex-1 min-w-0 px-4 py-7 sm:px-8 lg:px-12 lg:py-10">
            <div className="mx-auto max-w-4xl">
              {/* Step editorial header */}
              <div className="mb-8 border-b border-slate-200 pb-6">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-semibold text-blue-700 tabular-nums">
                    Paso {currentStepMeta.index} de 0{WORKFLOW_STEPS.length}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Entregable: {currentStepMeta.deliverable}</span>
                </div>
                <h1 className="mt-2 text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900 text-balance">
                  {currentStepMeta.title}
                </h1>
                <p className="mt-2 max-w-2xl text-sm text-slate-600 leading-relaxed">
                  {currentStepMeta.subtitle}
                </p>
              </div>

              {/* Active step form */}
              <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
                {currentStep === 'context' && (
                  <StepContext
                    value={data.context}
                    onChange={(next) => updateSection('context', next)}
                  />
                )}
                {currentStep === 'diagnosis' && (
                  <StepDiagnosis
                    value={data.diagnosis}
                    onChange={(next) => updateSection('diagnosis', next)}
                  />
                )}
                {currentStep === 'objective' && (
                  <StepObjective
                    data={data}
                    value={data.objective}
                    onChange={(next) => updateSection('objective', next)}
                  />
                )}
                {currentStep === 'strategy' && (
                  <StepStrategy
                    data={data}
                    value={data.strategy}
                    onChange={(next) => updateSection('strategy', next)}
                  />
                )}
                {currentStep === 'actionPlan' && (
                  <StepActionPlan
                    data={data}
                    value={data.actionPlan}
                    onChange={(next) => updateSection('actionPlan', next)}
                  />
                )}
                {currentStep === 'attention' && (
                  <StepAttention
                    value={data.attention}
                    onChange={(next) => updateSection('attention', next)}
                  />
                )}
                {currentStep === 'review' && (
                  <StepReview
                    data={data}
                    value={data.review}
                    onChange={(next) => updateSection('review', next)}
                  />
                )}
              </div>

              {/* Bottom step navigation */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={handlePrevStep}
                  disabled={currentStepIndex === 0}
                  className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Paso anterior
                </button>

                <div className="flex items-center gap-3">
                  {currentStepIndex < WORKFLOW_STEPS.length - 1 ? (
                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
                    >
                      Siguiente: {WORKFLOW_STEPS[currentStepIndex + 1].shortTitle}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="inline-flex items-center gap-2 rounded-md bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap"
                    >
                      <FileText className="h-4 w-4" aria-hidden="true" />
                      Generar reporte estratégico
                    </button>
                  )}
                </div>
              </div>
            </div>
          </main>
        </div>
      ) : (
        <main className="flex-1">
          <ReportView
            data={data}
            completedSteps={completedCount}
            totalSteps={WORKFLOW_STEPS.length}
            onBackToWizard={() => setActiveView('wizard')}
            onEditStep={handleSelectStep}
            onExportPdf={handleExportPdf}
            onExportExcel={handleExportExcel}
            onLoadExample={handleCreateExampleRecord}
          />
        </main>
      )}

      {/* Multi-brand Local Offline Database Manager */}
      <DatabaseLibraryModal
        open={showDatabaseModal}
        records={records}
        activeId={activeId}
        dbInfo={dbInfo}
        onClose={() => setShowDatabaseModal(false)}
        onSelectRecord={handleSelectRecord}
        onCreateNew={handleCreateNewStrategy}
        onCreateExample={handleCreateExampleRecord}
        onDuplicateRecord={handleDuplicateRecord}
        onDeleteRecord={handleDeleteRecord}
        onExportDatabaseBackup={handleExportDatabaseBackup}
        onImportDatabaseBackup={handleImportDatabaseBackup}
        onOpenDataFolder={() => {
          openDesktopDataFolder();
        }}
      />

      {/* Standalone Desktop Install & Native Installer Modal */}
      <DesktopInstallModal
        open={showInstallModal}
        onClose={() => setShowInstallModal(false)}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        isIOS={isIOS}
        dbInfo={dbInfo}
        onTriggerPWAInstall={install}
      />

      {/* Offline indicator (only visible when disconnected) */}
      {!isOnline && (
        <div
          role="status"
          className="no-print fixed bottom-5 left-5 z-40 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-900 shadow-sm"
        >
          <WifiOff className="h-3.5 w-3.5 text-amber-700 shrink-0" aria-hidden="true" />
          Sin conexión — Trabajando con base de datos local
        </div>
      )}

      {/* Quiet transient feedback toast */}
      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-5 right-5 z-40 rounded-lg border border-slate-200 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-md"
        >
          {notice}
        </div>
      )}
    </div>
  );
}
