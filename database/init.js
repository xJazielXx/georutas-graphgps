const { initDb } = require('./db');
const config = require('../config');
const path = require('path');
const fs = require('fs');

(async () => {
  const db = await initDb();

  db.exec(`
    CREATE TABLE IF NOT EXISTS nodes (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      lat REAL NOT NULL,
      lng REAL NOT NULL,
      type TEXT DEFAULT 'waypoint',
      description TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS edges (
      id TEXT PRIMARY KEY,
      source_id TEXT NOT NULL,
      target_id TEXT NOT NULL,
      distance REAL NOT NULL,
      time REAL DEFAULT 0,
      cost REAL DEFAULT 0,
      bidirectional INTEGER DEFAULT 1,
      label TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS executions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      algorithm TEXT NOT NULL,
      origin_id TEXT,
      destination_id TEXT,
      total_cost REAL,
      nodes_visited INTEGER,
      exec_time_ms REAL,
      result_json TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime'))
    );
  `);

  const nodeCount = db.prepare('SELECT COUNT(*) as c FROM nodes').get().c;

  if (nodeCount === 0) {
    const nodes = [
      ['ZAC', 'Zacatecas Capital',       22.7709, -102.5832, 'city',     'Capital del estado'],
      ['GUA', 'Guadalupe',               22.7522, -102.5157, 'city',     'Municipio conurbado'],
      ['VIL', 'Villanueva',              21.9667, -102.8833, 'waypoint', 'Municipio sur'],
      ['JER', 'Jerez de García Salinas', 22.6500, -102.9833, 'city',     'Ciudad Joyel'],
      ['FRE', 'Fresnillo',               23.1667, -102.8667, 'city',     'Ciudad minera'],
      ['SOM', 'Sombrerete',              23.6333, -103.6333, 'waypoint', 'Pueblo mágico'],
      ['NOG', 'Nochistlán',              21.3667, -102.8500, 'waypoint', 'Sur del estado'],
      ['TLT', 'Tlaltenango',             21.7833, -103.3000, 'waypoint', 'Municipio cañonero'],
      ['RIO', 'Río Grande',              23.8167, -103.0333, 'waypoint', 'Norte del estado'],
      ['CAL', 'Calera de V.R.',          22.9000, -102.7000, 'waypoint', 'Corredor industrial'],
    ];

    const edges = [
      ['ZAC-GUA', 'ZAC', 'GUA',  6.2,  8.0,  1.0, 1, 'Zac–Guadalupe'],
      ['ZAC-CAL', 'ZAC', 'CAL', 26.0, 22.0,  3.5, 1, 'Zac–Calera'],
      ['ZAC-JER', 'ZAC', 'JER', 56.0, 45.0,  7.0, 1, 'Zac–Jerez'],
      ['ZAC-VIL', 'ZAC', 'VIL', 93.0, 75.0, 12.0, 1, 'Zac–Villanueva'],
      ['CAL-FRE', 'CAL', 'FRE', 50.0, 40.0,  6.5, 1, 'Calera–Fresnillo'],
      ['FRE-SOM', 'FRE', 'SOM', 97.0, 80.0, 13.0, 1, 'Fresnillo–Sombrerete'],
      ['FRE-RIO', 'FRE', 'RIO', 76.0, 62.0, 10.0, 1, 'Fresnillo–Río Grande'],
      ['SOM-RIO', 'SOM', 'RIO', 54.0, 44.0,  7.5, 1, 'Sombrerete–Río Grande'],
      ['JER-VIL', 'JER', 'VIL', 82.0, 68.0, 10.5, 1, 'Jerez–Villanueva'],
      ['JER-TLT', 'JER', 'TLT', 60.0, 50.0,  8.0, 1, 'Jerez–Tlaltenango'],
      ['VIL-NOG', 'VIL', 'NOG', 70.0, 58.0,  9.0, 1, 'Villanueva–Nochistlán'],
      ['VIL-TLT', 'VIL', 'TLT', 90.0, 72.0, 11.5, 1, 'Villanueva–Tlaltenango'],
      ['GUA-CAL', 'GUA', 'CAL', 30.0, 25.0,  4.0, 1, 'Guadalupe–Calera'],
    ];

    nodes.forEach(([id, name, lat, lng, type, description]) => {
      db.prepare('INSERT OR IGNORE INTO nodes (id,name,lat,lng,type,description) VALUES (?,?,?,?,?,?)').run(id,name,lat,lng,type,description);
    });
    edges.forEach(([id,src,tgt,dist,time,cost,bid,label]) => {
      db.prepare('INSERT OR IGNORE INTO edges (id,source_id,target_id,distance,time,cost,bidirectional,label) VALUES (?,?,?,?,?,?,?,?)').run(id,src,tgt,dist,time,cost,bid,label);
    });

    console.log('✅ Base de datos inicializada con grafo de Zacatecas.');
  } else {
    console.log('ℹ️  Base de datos ya existente, sin cambios.');
  }
})();
