import { createEmptyStrategy } from '../data/presets';
import { StrategyData } from '../types/strategy';

export interface StoredStrategyRecord {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  data: StrategyData;
}

export interface DatabaseEngineInfo {
  engine: string;
  dbPath?: string;
  isDesktopElectron: boolean;
}

interface DesktopDbBridge {
  info: () => Promise<DatabaseEngineInfo>;
  list: () => Promise<StoredStrategyRecord[]>;
  get: (id: string) => Promise<StoredStrategyRecord | null>;
  save: (record: StoredStrategyRecord) => Promise<StoredStrategyRecord>;
  remove: (id: string) => Promise<boolean>;
  importBulk: (records: StoredStrategyRecord[]) => Promise<number>;
  openDataFolder: () => Promise<boolean>;
}

declare global {
  interface Window {
    desktopDb?: DesktopDbBridge;
  }
}

const IDB_NAME = 'BrujulaCM_LocalDB';
const IDB_VERSION = 1;
const STORE_NAME = 'strategies';
const LEGACY_LOCALSTORAGE_KEY = 'brujula_cm_strategy_v1';
const ACTIVE_ID_KEY = 'brujula_cm_active_id_v1';

export function normalizeStrategyData(raw: Partial<StrategyData> | undefined): StrategyData {
  const base = createEmptyStrategy();
  if (!raw) return base;
  return {
    ...base,
    ...raw,
    context: { ...base.context, ...raw.context },
    diagnosis: { ...base.diagnosis, ...raw.diagnosis },
    objective: {
      ...base.objective,
      ...raw.objective,
      guardrail: {
        ...base.objective.guardrail,
        ...(raw.objective?.guardrail ?? {}),
      },
    },
    strategy: { ...base.strategy, ...raw.strategy },
    actionPlan: {
      ...base.actionPlan,
      ...raw.actionPlan,
      checklist: {
        ...base.actionPlan.checklist,
        ...(raw.actionPlan?.checklist ?? {}),
      },
    },
    attention: { ...base.attention, ...raw.attention },
    review: { ...base.review, ...raw.review },
  };
}

export function generateStrategyId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `cm-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function getDesktopBridge(): DesktopDbBridge | null {
  if (typeof window !== 'undefined' && window.desktopDb) {
    return window.desktopDb;
  }
  return null;
}

function openIndexedDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB no está disponible en este navegador.'));
      return;
    }

    const request = indexedDB.open(IDB_NAME, IDB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('updatedAt', 'updatedAt', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('No se pudo abrir la base de datos local.'));
  });
}

async function idbList(): Promise<StoredStrategyRecord[]> {
  const db = await openIndexedDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.getAll();
    req.onsuccess = () => {
      const items = (req.result as StoredStrategyRecord[]).map((item) => ({
        ...item,
        data: normalizeStrategyData(item.data),
      }));
      items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      resolve(items);
    };
    req.onerror = () => reject(req.error);
    tx.oncomplete = () => db.close();
  });
}

async function idbSave(record: StoredStrategyRecord): Promise<StoredStrategyRecord> {
  const db = await openIndexedDb();
  const normalized: StoredStrategyRecord = {
    ...record,
    title:
      (record.title || record.data.context.brandName || 'Sin nombre de marca').trim() ||
      'Sin nombre de marca',
    data: normalizeStrategyData(record.data),
  };

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put(normalized);
    tx.oncomplete = () => {
      db.close();
      resolve(normalized);
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

async function idbRemove(id: string): Promise<boolean> {
  const db = await openIndexedDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => {
      db.close();
      resolve(true);
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export async function getDatabaseInfo(): Promise<DatabaseEngineInfo> {
  const bridge = getDesktopBridge();
  if (bridge) {
    return bridge.info();
  }
  return {
    engine: 'IndexedDB local (Offline)',
    isDesktopElectron: false,
  };
}

export async function listStrategies(): Promise<StoredStrategyRecord[]> {
  const bridge = getDesktopBridge();
  if (bridge) {
    const rows = await bridge.list();
    return rows.map((row) => ({
      ...row,
      data: normalizeStrategyData(row.data),
    }));
  }
  return idbList();
}

export async function saveStrategy(record: StoredStrategyRecord): Promise<StoredStrategyRecord> {
  const clean: StoredStrategyRecord = {
    ...record,
    title:
      (record.data.context.brandName || record.title || 'Sin nombre de marca').trim() ||
      'Sin nombre de marca',
    updatedAt: new Date().toISOString(),
    data: {
      ...record.data,
      updatedAt: new Date().toISOString(),
    },
  };

  const bridge = getDesktopBridge();
  if (bridge) {
    return bridge.save(clean);
  }
  return idbSave(clean);
}

export async function deleteStrategy(id: string): Promise<boolean> {
  const bridge = getDesktopBridge();
  if (bridge) {
    return bridge.remove(id);
  }
  return idbRemove(id);
}

export async function importStrategiesBulk(records: StoredStrategyRecord[]): Promise<number> {
  const valid = records
    .filter((r) => r && typeof r.id === 'string' && r.data)
    .map((r) => ({
      id: r.id,
      title: (r.title || r.data.context?.brandName || 'Estrategia importada').trim(),
      createdAt: r.createdAt || new Date().toISOString(),
      updatedAt: r.updatedAt || new Date().toISOString(),
      data: normalizeStrategyData(r.data),
    }));

  const bridge = getDesktopBridge();
  if (bridge) {
    return bridge.importBulk(valid);
  }

  for (const rec of valid) {
    await idbSave(rec);
  }
  return valid.length;
}

export async function openDesktopDataFolder(): Promise<boolean> {
  const bridge = getDesktopBridge();
  if (bridge) {
    return bridge.openDataFolder();
  }
  return false;
}

export function getSavedActiveStrategyId(): string | null {
  try {
    return window.localStorage.getItem(ACTIVE_ID_KEY);
  } catch {
    return null;
  }
}

export function setSavedActiveStrategyId(id: string): void {
  try {
    window.localStorage.setItem(ACTIVE_ID_KEY, id);
  } catch {
    // Ignore storage restriction
  }
}

/**
 * Loads all strategies from the local offline database.
 * If empty and a legacy localStorage draft exists, migrates it automatically.
 * If still empty, initializes a first blank strategy record.
 */
export async function initializeLocalDatabase(): Promise<{
  records: StoredStrategyRecord[];
  activeRecord: StoredStrategyRecord;
  info: DatabaseEngineInfo;
}> {
  const info = await getDatabaseInfo();
  let records = await listStrategies();

  if (records.length === 0) {
    let migratedData: StrategyData | null = null;
    try {
      const legacyRaw = window.localStorage.getItem(LEGACY_LOCALSTORAGE_KEY);
      if (legacyRaw) {
        migratedData = normalizeStrategyData(JSON.parse(legacyRaw) as Partial<StrategyData>);
      }
    } catch {
      migratedData = null;
    }

    const now = new Date().toISOString();
    const initialData = migratedData ?? createEmptyStrategy();
    const firstRecord: StoredStrategyRecord = {
      id: generateStrategyId(),
      title: initialData.context.brandName.trim() || 'Nueva estrategia',
      createdAt: now,
      updatedAt: now,
      data: initialData,
    };

    const saved = await saveStrategy(firstRecord);
    records = [saved];
  }

  const preferredId = getSavedActiveStrategyId();
  const activeRecord =
    records.find((r) => r.id === preferredId) ?? records[0];

  setSavedActiveStrategyId(activeRecord.id);

  return { records, activeRecord, info };
}
