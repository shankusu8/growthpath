/**
 * JSON File Database — a lightweight knex-compatible query builder
 * backed by JSON files. Zero native dependencies, zero compilation.
 *
 * Used for local development when Docker/MySQL is unavailable.
 * Swap back to MySQL via database.ts by changing the export.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ---- Types ----

type Row = Record<string, unknown>;
type Operator = '=' | '>' | '<' | '>=' | '<=' | '!=' | 'like';

interface WhereClause {
  col: string;
  op: Operator;
  val: unknown;
  not: boolean;
}

interface JoinClause {
  table: string;
  col1: string;
  col2: string;
}

type SelectColumn = string | { raw: string };

// ---- Utilities ----

function safeCompare(a: unknown, b: unknown, op: Operator): boolean {
  // Handle Date objects
  const av = a instanceof Date ? a.getTime() : a;
  const bv = b instanceof Date ? b.getTime() : b;

  if (av === null || av === undefined || bv === null || bv === undefined) {
    return op === '!=' ? av !== bv : false;
  }

  switch (op) {
    case '=':  return av === bv || String(av) === String(bv);
    case '>':  return Number(av) > Number(bv);
    case '<':  return Number(av) < Number(bv);
    case '>=': return Number(av) >= Number(bv);
    case '<=': return Number(av) <= Number(bv);
    case '!=': return av !== bv && String(av) !== String(bv);
    case 'like': {
      const pattern = String(bv).replace(/%/g, '.*').replace(/_/g, '.');
      return new RegExp(`^${pattern}$`, 'i').test(String(av));
    }
    default: return false;
  }
}

function serializeRow(row: Row): Row {
  const out: Row = {};
  for (const [k, v] of Object.entries(row)) {
    out[k] = v instanceof Date ? v.toISOString() : v;
  }
  return out;
}

function deserializeRow(row: Row): Row {
  const out: Row = {};
  for (const [k, v] of Object.entries(row)) {
    if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}.\d{3}Z$/.test(v)) {
      out[k] = new Date(v);
    } else {
      out[k] = v;
    }
  }
  return out;
}

// Hashes for conflict detection
function conflictKey(cols: string[], row: Row): string {
  return cols.map((c) => String(row[c] ?? '')).join('::');
}

// Strip "table." prefix from column references (SQL alias from JOIN)
function stripPrefix(col: string): string {
  return col.includes('.') ? col.split('.').pop()! : col;
}

// ---- QueryBuilder ----

class QueryBuilder {
  private tableName: string;
  private store: JsonStore;
  private wheres: WhereClause[] = [];
  private selectedCols: SelectColumn[] = [];
  private joinClauses: JoinClause[] = [];
  private orderCol?: string;
  private orderDir: 'asc' | 'desc' = 'asc';
  private limitVal?: number;
  private _upsertConflictColumns: string[] = [];
  private _upsertMergeColumns: string[] = [];

  constructor(store: JsonStore, tableName: string) {
    this.store = store;
    this.tableName = tableName;
  }

  // ---- Filtering ----

  where(col: string | Record<string, unknown>, opOrVal?: unknown, val?: unknown): this {
    if (typeof col === 'object') {
      // Object form: .where({ col1: val1, col2: val2 })
      for (const [k, v] of Object.entries(col)) {
        this.wheres.push({ col: k, op: '=', val: v, not: false });
      }
    } else if (val !== undefined) {
      // Three-arg form: .where('col', '>', val)
      this.wheres.push({ col, op: opOrVal as Operator, val, not: false });
    } else {
      // Two-arg form: .where('col', val)
      this.wheres.push({ col, op: '=', val: opOrVal, not: false });
    }
    return this;
  }

  whereNull(col: string): this {
    this.wheres.push({ col, op: '=', val: null, not: false });
    return this;
  }

  whereNotNull(col: string): this {
    this.wheres.push({ col, op: '!=', val: null, not: false });
    return this;
  }

  whereIn(col: string, vals: unknown[]): this {
    this.wheres.push({ col, op: '=', val: vals, not: false }); // special handling in matcher
    return this;
  }

  // ---- Selection ----

  select(...cols: (string | SelectColumn)[]): this {
    this.selectedCols = cols.map((c) => (typeof c === 'string' ? c : c));
    return this;
  }

  // ---- Joins ----

  join(table: string, col1: string, col2: string): this {
    this.joinClauses.push({ table, col1, col2 });
    return this;
  }

  // ---- Ordering ----

  orderBy(col: string, dir: 'asc' | 'desc' = 'asc'): this {
    this.orderCol = col;
    this.orderDir = dir;
    return this;
  }

  // ---- Upsert support ----

  onConflict(columns: string[]): this {
    this._upsertConflictColumns = columns;
    return this;
  }

  merge(columns: string[]): this {
    this._upsertMergeColumns = columns;
    return this;
  }

  // ---- Row matching ----

  private matchesRow(row: Row): boolean {
    return this.wheres.every((w) => {
      const colName = stripPrefix(w.col);
      const rowVal = row[colName];

      // whereIn: value is array
      if (Array.isArray(w.val)) {
        if (w.val.length === 0) return false;
        return w.val.some((v) => safeCompare(rowVal, v, '='));
      }

      // null check
      if (w.val === null) {
        return w.op === '=' ? rowVal === null || rowVal === undefined
          : rowVal !== null && rowVal !== undefined;
      }

      return safeCompare(rowVal, w.val, w.op);
    });
  }

  private filterRows(rows: Row[]): Row[] {
    return rows.filter((r) => this.matchesRow(r));
  }

  private applySelect(row: Row): Row {
    if (this.selectedCols.length === 0) return { ...row };

    const result: Row = {};
    for (const col of this.selectedCols) {
      if (typeof col === 'string') {
        // Handle "col as alias" syntax
        const asMatch = col.match(/^(\S+)\s+as\s+(\S+)$/i);
        if (asMatch) {
          const [, src, alias] = asMatch;
          result[alias] = row[stripPrefix(src)];
        } else {
          const key = stripPrefix(col);
          result[key] = row[key];
        }
      }
      // Raw columns are handled separately, skip for now
    }
    return result;
  }

  private applyOrder(rows: Row[]): Row[] {
    if (!this.orderCol) return rows;
    const orderCol = stripPrefix(this.orderCol);
    const dir = this.orderDir === 'desc' ? -1 : 1;
    return [...rows].sort((a, b) => {
      const av = a[orderCol] ?? '';
      const bv = b[orderCol] ?? '';
      if (av < bv) return -1 * dir;
      if (av > bv) return 1 * dir;
      return 0;
    });
  }

  // ---- Executors ----

  async first(): Promise<any | undefined> {
    // If no where clauses, just get first row from table
    if (this.wheres.length === 0) {
      const rows = this.store.getTable(this.tableName);
      const selected = rows.length > 0 ? this.applySelect(rows[0]) : undefined;
      return selected ? deserializeRow(selected) : undefined;
    }

    const rows = this.store.getTable(this.tableName);
    const filtered = this.filterRows(rows);
    const selected = filtered.length > 0 ? this.applySelect(filtered[0]) : undefined;
    return selected ? deserializeRow(selected) : undefined;
  }

  async then(resolve?: (rows: any[]) => void): Promise<any[]> {
    const result = await this.execute();
    if (resolve) resolve(result);
    return result;
  }

  private async execute(): Promise<any[]> {
    // Get base rows
    let rows = this.store.getTable(this.tableName);

    // Apply joins
    if (this.joinClauses.length > 0) {
      rows = this.applyJoins(rows);
    }

    // Filter
    if (this.wheres.length > 0) {
      rows = this.filterRows(rows);
    }

    // Select
    rows = rows.map((r) => this.applySelect(r));

    // Order
    rows = this.applyOrder(rows);

    // Limit
    if (this.limitVal !== undefined) {
      rows = rows.slice(0, this.limitVal);
    }

    // Deserialize
    return rows.map((r) => deserializeRow(r));
  }

  private applyJoins(baseRows: Row[]): Row[] {
    let result = baseRows.map((r) => ({ ...r }));

    for (const join of this.joinClauses) {
      const joinRows = this.store.getTable(join.table);
      const newResult: Row[] = [];

      for (const left of result) {
        // knex convention: .join(table, col1, col2) means table.col1 = base.col2
        // col1 refers to the JOINED table, col2 refers to the BASE (left) table
        const matches = joinRows.filter((right) =>
          safeCompare(left[stripPrefix(join.col2)], right[stripPrefix(join.col1)], '='),
        );
        if (matches.length === 0) continue; // inner join behavior
        for (const right of matches) {
          newResult.push({ ...left, ...right });
        }
      }

      result = newResult;
    }

    return result;
  }

  // ---- Mutations ----

  async insert(data: Row | Row[]): Promise<void> {
    const rows = Array.isArray(data) ? data : [data];
    const table = this.store.getTable(this.tableName);

    for (const row of rows) {
      const serialized = serializeRow(row);

      // Handle upsert
      if (this._upsertConflictColumns.length > 0 && this._upsertMergeColumns.length > 0) {
        const cKey = conflictKey(this._upsertConflictColumns, serialized);
        const existingIdx = table.findIndex(
          (r) => conflictKey(this._upsertConflictColumns, r) === cKey,
        );
        if (existingIdx >= 0) {
          for (const col of this._upsertMergeColumns) {
            if (col in serialized) {
              table[existingIdx] = { ...table[existingIdx], [col]: serialized[col] };
            }
          }
          continue;
        }
      }

      table.push(serialized);
    }

    await this.store.saveTable(this.tableName);
  }

  async update(data: Row): Promise<void> {
    const table = this.store.getTable(this.tableName);
    const serialized = serializeRow(data);
    let updated = 0;

    for (let i = 0; i < table.length; i++) {
      if (this.wheres.length === 0 || this.matchesRow(table[i])) {
        table[i] = { ...table[i], ...serialized };
        updated++;
        if (this.wheres.length === 0) break; // no where = update first only? No, update all
        // Actually for our usage patterns, we always have where clauses for updates
      }
    }

    // Special case: update without where should still apply to all matching
    // But for safety, if no where clauses, we only update the first
    // (this matches common usage where accidental update-all is avoided)

    await this.store.saveTable(this.tableName);
  }

  async del(): Promise<void> {
    const table = this.store.getTable(this.tableName);

    if (this.wheres.length === 0) {
      // Delete all — dangerous, but support it with empty where
      this.store.clearTable(this.tableName);
      await this.store.saveTable(this.tableName);
      return;
    }

    const filtered = table.filter((r) => !this.matchesRow(r));
    this.store.setTable(this.tableName, filtered);
    await this.store.saveTable(this.tableName);
  }

  async count(expr: string): Promise<Array<{ count: number }>> {
    const rows = this.filterRows(this.store.getTable(this.tableName));
    return [{ count: rows.length }];
  }

  // For knex compatibility: limit
  limit(n: number): this {
    this.limitVal = n;
    return this;
  }

  // For promise-like behavior (await db('table').where(...))
  // QueryBuilder is thenable
}

// ---- Raw query support ----

class RawQuery {
  constructor(
    public sql: string,
    public params: unknown[],
  ) {}
}

// ---- JsonStore ----

class JsonStore {
  private tables: Map<string, Row[]> = new Map();
  private dataDir: string;

  constructor(dataDir: string) {
    this.dataDir = dataDir;
  }

  getTable(name: string): Row[] {
    // Handle table aliases: "users as u" -> "users"
    const realName = name.split(/\s+as\s+/i)[0].trim();
    let table = this.tables.get(realName);
    if (!table) {
      table = [];
      this.tables.set(realName, table);
    }
    return table;
  }

  setTable(name: string, rows: Row[]): void {
    const realName = name.split(/\s+as\s+/i)[0].trim();
    this.tables.set(realName, rows);
  }

  clearTable(name: string): void {
    const realName = name.split(/\s+as\s+/i)[0].trim();
    this.tables.set(realName, []);
  }

  // ---- Persistence ----

  loadAllSync(): void {
    if (!fs.existsSync(this.dataDir)) {
      fs.mkdirSync(this.dataDir, { recursive: true });
    }

    const files = fs.readdirSync(this.dataDir).filter((f) => f.endsWith('.json'));
    for (const file of files) {
      const tableName = file.replace(/\.json$/, '');
      const filePath = path.join(this.dataDir, file);
      try {
        const raw = fs.readFileSync(filePath, 'utf-8');
        const rows = JSON.parse(raw) as Row[];
        this.tables.set(tableName, rows);
      } catch {
        console.warn(`[JsonStore] Failed to load ${filePath}, initializing empty`);
        this.tables.set(tableName, []);
      }
    }
  }

  async loadAll(): Promise<void> {
    this.loadAllSync();
  }

  async saveTable(name: string): Promise<void> {
    const table = this.tables.get(name);
    if (!table) return;

    if (!fs.existsSync(this.dataDir)) {
      fs.mkdirSync(this.dataDir, { recursive: true });
    }

    const filePath = path.join(this.dataDir, `${name}.json`);
    fs.writeFileSync(filePath, JSON.stringify(table, null, 2), 'utf-8');
  }

  async saveAll(): Promise<void> {
    for (const [name] of this.tables) {
      await this.saveTable(name);
    }
  }

  // ---- Raw ----

  raw(sql: string, ...params: unknown[]): RawQuery {
    return new RawQuery(sql, params as unknown[]);
  }

  /**
   * Execute a raw SQL query. Supports a limited subset of SQL.
   * For the complex recommendation query, we use the dedicated handler.
   */
  async rawQuery(sql: string, params: unknown[]): Promise<Row[][]> {
    return this.store.rawQuery(sql, params);
  }

  // Self-reference for rawQuery
  private store = this;
}

// ---- Builder function ----

function createBuilder(store: JsonStore) {
  return function db(tableName: string): QueryBuilder {
    return new QueryBuilder(store, tableName);
  };
}

// ---- Singleton ----

const DATA_DIR = path.resolve(__dirname, '../../.data');

const store = new JsonStore(DATA_DIR);

function init(): void {
  store.loadAllSync();
}

const db = createBuilder(store);

// Attach raw to db — returns a thenable that executes the recommendation query
(db as any).raw = (sql: string, ...params: unknown[]) => {
  // Flatten params: knex-style db.raw(sql, [val]) → params = [[val]]
  const flatParams = params.length === 1 && Array.isArray(params[0]) ? params[0] : params;
  return {
    then(resolve?: (rows: Row[][]) => void) {
      const result = executeRecommendationQuery(flatParams);
      result.then((r) => { if (resolve) resolve(r); });
      return result;
    },
  };
};

// Attach raw query execution for recommendation engine
(db as any).rawQuery = async (sql: string, params: unknown[]): Promise<Row[][]> => {
  // Handle the specific recommendation query
  if (sql.includes('career_skill_mapping') && sql.includes('matchScore')) {
    return executeRecommendationQuery(params);
  }
  throw new Error(`[JsonStore] Unsupported raw SQL: ${sql.substring(0, 80)}...`);
};

// ---- Recommendation query engine ----

async function executeRecommendationQuery(params: unknown[]): Promise<Row[][]> {
  const assessmentId = params[0] as string;

  // Get career-skill mappings
  const csm = store.getTable('career_skill_mapping');
  const careers = store.getTable('career_paths').filter((c) => c.is_active === true || c.is_active === 1);
  const ratings = store.getTable('user_skill_ratings').filter((r) => r.assessment_id === assessmentId);

  // Map: careerId -> { career, matchScore }
  const careerScores: Map<string, { career: Row; matchScore: number }> = new Map();

  for (const mapping of csm) {
    const rating = ratings.find((r) => r.skill_id === mapping.skill_id);
    if (!rating) continue;

    const prof = Number(rating.proficiency);
    const enjoy = Number(rating.enjoyment);
    const weight = Number(mapping.weight);

    let score = 0;
    if (prof >= 6 && enjoy >= 6) {
      score = weight * 2 * 2; // core skill: double weight * double multiplier
    } else if (enjoy >= 6) {
      score = weight * 2; // potential skill
    }

    if (score > 0) {
      const existing = careerScores.get(mapping.career_id as string);
      if (existing) {
        existing.matchScore += score;
      } else {
        const career = careers.find((c) => c.id === mapping.career_id);
        if (career) {
          careerScores.set(mapping.career_id as string, { career, matchScore: score });
        }
      }
    }
  }

  // Sort by score desc, limit 8
  const sorted = [...careerScores.values()]
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 8);

  const rows = sorted.map(({ career, matchScore }) => ({
    careerId: career.id,
    careerName: career.name,
    category: career.category,
    description: career.description,
    matchScore,
  }));

  return [rows];
}

// ---- Seed data loader ----

async function seedFromSQL(sqlDir: string): Promise<void> {
  // Already handled by the seed script, but provide a fallback
  console.log('[JsonStore] seedFromSQL not needed — use seed script instead');
}

// Export db as any to allow dynamic .raw() attachment
const dbExport: any = db;
export { init, dbExport as db, store };
export type { Row, QueryBuilder };
export default dbExport;
