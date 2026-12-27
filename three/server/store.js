// Everything that must survive a restart, in one SQLite file.
const { DatabaseSync } = require('node:sqlite'), fs = require('node:fs'), path = require('node:path');
module.exports = dir => {
 fs.mkdirSync(dir, { recursive: true }); const db = new DatabaseSync(path.join(dir, 'three.db'));
 db.exec(`PRAGMA journal_mode=WAL;PRAGMA synchronous=FULL;
 CREATE TABLE IF NOT EXISTS seats(sid TEXT PRIMARY KEY,wallet TEXT NOT NULL,proved INTEGER NOT NULL,at INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS makes(id TEXT PRIMARY KEY,at INTEGER NOT NULL,state TEXT NOT NULL DEFAULT 'open',name TEXT,tick TEXT,note TEXT,mint TEXT UNIQUE,secret TEXT,done INTEGER,sent INTEGER,payer TEXT,sig TEXT,up INTEGER NOT NULL DEFAULT 0,full INTEGER NOT NULL DEFAULT 0);
 CREATE TABLE IF NOT EXISTS parts(make TEXT NOT NULL,k INTEGER NOT NULL,kind TEXT NOT NULL,seed INTEGER NOT NULL,wallet TEXT NOT NULL,held REAL NOT NULL DEFAULT 0,at INTEGER NOT NULL,sid TEXT NOT NULL DEFAULT '',PRIMARY KEY(make,k));
 CREATE UNIQUE INDEX IF NOT EXISTS once ON parts(make,wallet) WHERE wallet<>'';CREATE INDEX IF NOT EXISTS mine ON parts(wallet);CREATE INDEX IF NOT EXISTS bystate ON makes(state,at);
 CREATE TABLE IF NOT EXISTS news(id INTEGER PRIMARY KEY AUTOINCREMENT,day TEXT NOT NULL,k INTEGER NOT NULL,kind TEXT NOT NULL UNIQUE,data TEXT NOT NULL,src TEXT NOT NULL DEFAULT '',url TEXT NOT NULL DEFAULT '');
 CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY,v TEXT NOT NULL)`);
 const memo = new Map, q = s => { let p = memo.get(s); if (!p) memo.set(s, p = db.prepare(s)); return p; };
 return { run: (s, ...a) => q(s).run(...a), get: (s, ...a) => q(s).get(...a), all: (s, ...a) => q(s).all(...a), close: () => db.close(),
  kv: k => q('SELECT v FROM kv WHERE k=?').get(k)?.v, setKv: (k, v) => q('INSERT INTO kv VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v').run(k, String(v)),
  tx(f) { db.exec('BEGIN IMMEDIATE'); try { const r = f(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; } } };
};
