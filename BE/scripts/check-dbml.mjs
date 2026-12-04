import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
const require = createRequire(join(process.env.DBML_CORE_DIR ?? process.cwd(), 'noop.js'));
const { Parser } = require('@dbml/core');
const file = process.argv[2] ?? new URL('../docs/database/nexus.dbml', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const db = new Parser().parse(readFileSync(file, 'utf8'), 'dbmlv2');
const refs = db.schemas.flatMap((s) => s.refs);
const kinds = {};
for (const r of refs) { const k = r.endpoints.map((e) => e.relation).join('-'); kinds[k] = (kinds[k] ?? 0) + 1; }
const one = refs.filter((r) => r.endpoints.every((e) => e.relation === '1')).map((r) => r.endpoints.map((e) => e.tableName + '.' + e.fieldNames).join(' - '));
console.log(JSON.stringify({ tables: db.schemas.flatMap((s) => s.tables).length, refs: refs.length, relationKinds: kinds, oneToOne: one }, null, 1));
