const GraphService = require('../services/graphService');

exports.getGraph = (req, res) => {
  try {
    res.json(GraphService.getGraph());
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.importGraph = (req, res) => {
  try {
    const data = req.body;
    if (!data.nodes || !data.edges) {
      return res.status(400).json({ error: 'JSON debe tener "nodes" y "edges"' });
    }
    const graph = GraphService.importGraph(data);
    res.json({ ok: true, nodesCount: graph.nodes.length, edgesCount: graph.edges.length });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
