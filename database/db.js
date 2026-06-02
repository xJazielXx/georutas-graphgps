const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');
const config = require('../config');

const dbPath = path.resolve(config.dbPath);

let _db = null;

function getDb() {
  if (_db) return _db;
  throw new Error('DB no inicializada. Llama a initDb() primero.');
}

async function initDb() {
  const SQL = await initSqlJs();
  if (fs.existsSync(dbPath)) {
    const fileBuffer = fs.readFileSync(dbPath);
    _db = new SQL.Database(fileBuffer);
  } else {
    _db = new SQL.Database();
  }

  // Monkey-patch para imitar la API de better-sqlite3
  _db.pragma = () => {};

  const originalPrepare = _db.prepare.bind(_db);

  _db.prepare = function(sql) {
    return {
      _sql: sql,
      run(...args) {
        const flatArgs = args.flat();
        _db.run(sql, flatArgs);
        save();
        return { changes: 1 };
      },
      get(...args) {
        const flatArgs = args.flat();
        const stmt = originalPrepare(sql);
        stmt.bind(flatArgs);
        if (stmt.step()) {
          const row = stmt.getAsObject();
          stmt.free();
          return row;
        }
        stmt.free();
        return undefined;
      },
      all(...args) {
        const flatArgs = args.flat();
        const results = [];
        const stmt = originalPrepare(sql);
        stmt.bind(flatArgs);
        while (stmt.step()) results.push(stmt.getAsObject());
        stmt.free();
        return results;
      },
    };
  };

  _db.exec2 = _db.exec.bind(_db);
  _db.exec = function(sql) {
    _db.exec2(sql);
    save();
  };

  _db.transaction = function(fn) {
    return function() {
      _db.exec2('BEGIN');
      try {
        fn();
        _db.exec2('COMMIT');
        save();
      } catch (e) {
        _db.exec2('ROLLBACK');
        throw e;
      }
    };
  };

  return _db;
}

function save() {
  if (!_db) return;
  const data = _db.export();
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(dbPath, Buffer.from(data));
}

module.exports = { getDb, initDb, save };
