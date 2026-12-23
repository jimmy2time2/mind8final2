// Everything that must survive a restart, in one SQLite file.
const {DatabaseSync}=require('node:sqlite'),fs=require('node:fs'),path=require('node:path');
module.exports=dir=>{fs.mkdirSync(dir,{recursive:true});const db=new DatabaseSync(path.join(dir,'computer.db'));
 db.exec(`PRAGMA journal_mode=WAL;PRAGMA synchronous=FULL;
 CREATE TABLE IF NOT EXISTS lines(i INTEGER PRIMARY KEY AUTOINCREMENT,who TEXT NOT NULL,text TEXT NOT NULL,sid TEXT NOT NULL DEFAULT '',at INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS coins(id TEXT PRIMARY KEY,at INTEGER NOT NULL,data TEXT NOT NULL,maker TEXT NOT NULL DEFAULT '',mint TEXT NOT NULL,secret TEXT,tried INTEGER,tries INTEGER NOT NULL DEFAULT 0,due INTEGER,owner TEXT,sent INTEGER,pct INTEGER NOT NULL DEFAULT 0,state TEXT NOT NULL DEFAULT 'new');
 CREATE TABLE IF NOT EXISTS art(id TEXT PRIMARY KEY,dots BLOB NOT NULL);
 CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY,sid TEXT NOT NULL,kind TEXT NOT NULL,wallet TEXT NOT NULL,lamports INTEGER NOT NULL,treasury TEXT NOT NULL,ink INTEGER NOT NULL DEFAULT 0,bot TEXT NOT NULL DEFAULT '',ref TEXT NOT NULL,sig TEXT UNIQUE,state TEXT NOT NULL DEFAULT 'open',at INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS passes(id TEXT PRIMARY KEY,sid TEXT NOT NULL,wallet TEXT NOT NULL,kind TEXT NOT NULL,left INTEGER NOT NULL,used INTEGER NOT NULL DEFAULT 0,makes INTEGER NOT NULL DEFAULT 0,wish TEXT,tries INTEGER NOT NULL DEFAULT 0,again INTEGER NOT NULL DEFAULT 0,state TEXT NOT NULL DEFAULT 'paid',at INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS things(id TEXT PRIMARY KEY,at INTEGER NOT NULL,name TEXT NOT NULL,why TEXT NOT NULL,art TEXT NOT NULL,wallet TEXT NOT NULL DEFAULT '',pass TEXT NOT NULL DEFAULT '');
 CREATE TABLE IF NOT EXISTS notes(wallet TEXT PRIMARY KEY,text TEXT NOT NULL,at INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY,v TEXT NOT NULL)`);
 // added later, for databases that are older
 if(!db.prepare('PRAGMA table_info(passes)').all().some(c=>c.name=='gus'))db.exec('ALTER TABLE passes ADD COLUMN gus INTEGER NOT NULL DEFAULT 0');
 const memo=new Map,q=s=>{let p=memo.get(s);if(!p)memo.set(s,p=db.prepare(s));return p};
 return{run:(s,...a)=>q(s).run(...a),get:(s,...a)=>q(s).get(...a),all:(s,...a)=>q(s).all(...a),close:()=>db.close(),
  kv:k=>q('SELECT v FROM kv WHERE k=?').get(k)?.v,setKv:(k,v)=>q('INSERT INTO kv VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v').run(k,String(v)),
  tx(f){db.exec('BEGIN IMMEDIATE');try{const r=f();db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}}}};
