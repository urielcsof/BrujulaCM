'use strict';

const fs = require('fs');
const path = require('path');

class DesktopLocalDatabase {
  constructor(userDataDir) {
    this.userDataDir = userDataDir;
    fs.mkdirSync(userDataDir, { recursive: true });
    this.sqlitePath = path.join(userDataDir, 'brujula-cm.sqlite');
    this.jsonFallbackPath = path.join(userDataDir, 'brujula-cm-db.json');
    this.mode = 'json-file';
    this.db = null;

    this._init();
  }

  _init() {
    try {
      const { DatabaseSync } = require('node:sqlite');
      this.db = new DatabaseSync(this.sqlitePath);
      this.db.exec(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS strategies (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          payload TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_strategies_updated_at
          ON strategies (updated_at DESC);
      `);
      this.mode = 'sqlite';
    } catch {
      this.mode = 'json-file';
      if (!fs.existsSync(this.jsonFallbackPath)) {
        fs.writeFileSync(this.jsonFallbackPath, JSON.stringify([], null, 2), 'utf8');
      }
    }
  }

  getInfo() {
    return {
      engine: this.mode === 'sqlite' ? 'SQLite local (Escritorio)' : 'Archivo local JSON (Escritorio)',
      dbPath: this.mode === 'sqlite' ? this.sqlitePath : this.jsonFallbackPath,
      isDesktopElectron: true,
    };
  }

  _readJsonStore() {
    try {
      const raw = fs.readFileSync(this.jsonFallbackPath, 'utf8');
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  _writeJsonStore(records) {
    const tmp = `${this.jsonFallbackPath}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(records, null, 2), 'utf8');
    fs.renameSync(tmp, this.jsonFallbackPath);
  }

  list() {
    if (this.mode === 'sqlite' && this.db) {
      const stmt = this.db.prepare(
        'SELECT id, title, created_at, updated_at, payload FROM strategies ORDER BY updated_at DESC'
      );
      const rows = stmt.all();
      return rows.map((row) => ({
        id: row.id,
        title: row.title,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        data: JSON.parse(row.payload),
      }));
    }

    return this._readJsonStore().sort((a, b) =>
      String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''))
    );
  }

  get(id) {
    if (typeof id !== 'string' || !id.trim()) return null;

    if (this.mode === 'sqlite' && this.db) {
      const stmt = this.db.prepare(
        'SELECT id, title, created_at, updated_at, payload FROM strategies WHERE id = ?'
      );
      const row = stmt.get(id);
      if (!row) return null;
      return {
        id: row.id,
        title: row.title,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        data: JSON.parse(row.payload),
      };
    }

    return this._readJsonStore().find((item) => item.id === id) || null;
  }

  save(record) {
    if (!record || typeof record.id !== 'string' || !record.data) {
      throw new Error('Registro de estrategia inválido.');
    }

    const now = new Date().toISOString();
    const cleanRecord = {
      id: record.id,
      title: String(record.title || record.data?.context?.brandName || 'Sin nombre de marca').trim() || 'Sin nombre de marca',
      createdAt: record.createdAt || now,
      updatedAt: record.updatedAt || now,
      data: record.data,
    };

    if (this.mode === 'sqlite' && this.db) {
      const stmt = this.db.prepare(`
        INSERT INTO strategies (id, title, created_at, updated_at, payload)
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          title = excluded.title,
          updated_at = excluded.updated_at,
          payload = excluded.payload
      `);
      stmt.run(
        cleanRecord.id,
        cleanRecord.title,
        cleanRecord.createdAt,
        cleanRecord.updatedAt,
        JSON.stringify(cleanRecord.data)
      );
      return cleanRecord;
    }

    const records = this._readJsonStore();
    const idx = records.findIndex((item) => item.id === cleanRecord.id);
    if (idx >= 0) {
      records[idx] = cleanRecord;
    } else {
      records.push(cleanRecord);
    }
    this._writeJsonStore(records);
    return cleanRecord;
  }

  remove(id) {
    if (typeof id !== 'string' || !id.trim()) return false;

    if (this.mode === 'sqlite' && this.db) {
      const stmt = this.db.prepare('DELETE FROM strategies WHERE id = ?');
      stmt.run(id);
      return true;
    }

    const records = this._readJsonStore().filter((item) => item.id !== id);
    this._writeJsonStore(records);
    return true;
  }

  importBulk(records) {
    if (!Array.isArray(records)) return 0;
    let count = 0;
    for (const rec of records) {
      if (rec && typeof rec.id === 'string' && rec.data) {
        this.save(rec);
        count += 1;
      }
    }
    return count;
  }

  close() {
    if (this.db && typeof this.db.close === 'function') {
      this.db.close();
    }
  }
}

module.exports = { DesktopLocalDatabase };
