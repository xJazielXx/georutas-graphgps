const { getDb } = require('../database/db');

const NodeModel = {
  getAll() {
    return getDb().prepare('SELECT * FROM nodes ORDER BY name').all();
  },
  getById(id) {
    return getDb().prepare('SELECT * FROM nodes WHERE id = ?').get(id);
  },
  insert(node) {
    return getDb().prepare(
      'INSERT OR REPLACE INTO nodes (id, name, lat, lng, type, description) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(node.id, node.name, node.lat, node.lng, node.type || 'waypoint', node.description || '');
  },
  deleteAll() {
    return getDb().prepare('DELETE FROM nodes').run();
  },
};

module.exports = NodeModel;
