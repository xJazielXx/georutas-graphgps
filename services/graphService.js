const NodeModel = require('../models/NodeModel');
const EdgeModel = require('../models/EdgeModel');

const GraphService = {
  getGraph() {
    return {
      nodes: NodeModel.getAll(),
      edges: EdgeModel.getAll(),
    };
  },

  importGraph(data) {
    const { getDb } = require('../database/db');
    const db = getDb();
    const txn = db.transaction(() => {
      EdgeModel.deleteAll();
      NodeModel.deleteAll();
      data.nodes.forEach(n => NodeModel.insert(n));
      data.edges.forEach(e => EdgeModel.insert(e));
    });
    txn();
    return this.getGraph();
  },
};

module.exports = GraphService;
