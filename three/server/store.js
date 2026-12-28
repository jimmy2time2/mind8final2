// Everything that must survive a restart, in one SQLite file.
const { DatabaseSync } = require('node:sqlite'), fs = require('node:fs'), path = require('node:path');
module.exports = dir => {
 fs.mkdirSync(dir, { recursive: true }); const db = new DatabaseSync(path.join(dir, 'three.db'));
 db.exec(`PRAGMA journal_mode=WAL;PRAGMA synchronous=FULL;
 CREATE TABLE IF NOT EXISTS seats(sid TEXT PRIMARY KEY,wallet TEXT NOT NULL,proved INTEGER NOT NULL,at INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS makes(id TEXT PRIMARY KEY,at INTEGER NOT NULL,state TEXT NOT NULL DEFAULT 'open',name TEXT,tick TEXT,note TEXT,mint TEXT UNIQUE,secret TEXT,done INTEGER,sent INTEGER,payer TEXT,sig TEXT,up INTEGER NOT NULL DEFAULT 0,full INTEGER NOT NULL DEFAULT 0);
 CREATE TABLE IF NOT EXISTS parts(make TEXT NOT NULL,k INTEGER NOT NULL,kind TEXT NOT NULL,seed INTEGER NOT NULL,wallet TEXT NOT NULL,held REAL NOT NULL DEFAULT 0,at INTEGER NOT NULL,sid TEXT NOT NULL DEFAULT '',PRIMARY KEY(make,k));
 CREATE UNIQUE INDEX IF NOT EXISTS once ON parts(make,wallet) WHERE wallet<>'';CREATE INDEX IF NOT EXISTS mine ON parts(wallet);CREATE INDEX IF NOT EXISTS bykind ON parts(kind);CREATE INDEX IF NOT EXISTS bystate ON makes(state,at);
 CREATE TABLE IF NOT EXISTS news(id INTEGER PRIMARY KEY AUTOINCREMENT,day TEXT NOT NULL,k INTEGER NOT NULL,kind TEXT NOT NULL UNIQUE,data TEXT NOT NULL,src TEXT NOT NULL DEFAULT '',url TEXT NOT NULL DEFAULT '');
 CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY,v TEXT NOT NULL)`);
 db.exec(`CREATE TABLE IF NOT EXISTS points(wallet TEXT NOT NULL,season TEXT NOT NULL,why TEXT NOT NULL,ref TEXT NOT NULL,pts INTEGER NOT NULL,at INTEGER NOT NULL,PRIMARY KEY(wallet,season,why,ref));
 CREATE TABLE IF NOT EXISTS passes(wallet TEXT NOT NULL,season TEXT NOT NULL,at INTEGER NOT NULL,PRIMARY KEY(wallet,season));
 CREATE TABLE IF NOT EXISTS owns(wallet TEXT NOT NULL,item TEXT NOT NULL,season TEXT NOT NULL,at INTEGER NOT NULL,used TEXT NOT NULL DEFAULT '',PRIMARY KEY(wallet,item));
 CREATE TABLE IF NOT EXISTS gifts(id INTEGER PRIMARY KEY AUTOINCREMENT,make TEXT NOT NULL,wallet TEXT NOT NULL,gift TEXT NOT NULL,at INTEGER NOT NULL);CREATE INDEX IF NOT EXISTS given ON gifts(make);
 CREATE TABLE IF NOT EXISTS drops(id INTEGER PRIMARY KEY AUTOINCREMENT,key TEXT NOT NULL UNIQUE,state TEXT NOT NULL,data TEXT NOT NULL,at INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS looks(wallet TEXT PRIMARY KEY,data TEXT NOT NULL,at INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS pays(sig TEXT PRIMARY KEY,wallet TEXT NOT NULL,what TEXT NOT NULL,at INTEGER NOT NULL)`);
 // bg: the background. tried: when its launch was last sent. launch: the creature this pass launched
 for (const [t, c, d] of [['makes', 'bg', "TEXT NOT NULL DEFAULT ''"], ['parts', 'lv', 'INTEGER NOT NULL DEFAULT 0'], ['makes', 'tried', 'INTEGER NOT NULL DEFAULT 0'], ['passes', 'launch', "TEXT NOT NULL DEFAULT ''"]]) if (!db.prepare(`PRAGMA table_info(${t})`).all().some(x => x.name == c)) db.exec(`ALTER TABLE ${t} ADD COLUMN ${c} ${d}`);
 const memo = new Map, q = s => { let p = memo.get(s); if (!p) memo.set(s, p = db.prepare(s)); return p; };
 return { run: (s, ...a) => q(s).run(...a), get: (s, ...a) => q(s).get(...a), all: (s, ...a) => q(s).all(...a), close: () => db.close(),
  kv: k => q('SELECT v FROM kv WHERE k=?').get(k)?.v, setKv: (k, v) => q('INSERT INTO kv VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v').run(k, String(v)),
  tx(f) { db.exec('BEGIN IMMEDIATE'); try { const r = f(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; } } };
};
