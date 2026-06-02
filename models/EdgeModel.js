const { getDb } = require('../database/db');

const EdgeModel = {
  getAll() {
    return getDb().prepare('SELECT * FROM edges').all();
  },
  insert(edge) {
    return getDb().prepare(
      'INSERT OR REPLACE INTO edges (id, source_id, target_id, distance, time, cost, bidirectional, label) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(
      edge.id, edge.sourceId, edge.targetId,
      edge.distance, edge.time || 0, edge.cost || 0,
      edge.bidirectional !== undefined ? edge.bidirectional : 1,
      edge.label || ''
    );
  },
  deleteAll() {
    return getDb().prepare('DELETE FROM edges').run();
  },
};

module.exports = EdgeModel;
