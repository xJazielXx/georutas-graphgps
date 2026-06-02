const AlgorithmService = require('../services/algorithmService');
const ExecutionModel   = require('../models/ExecutionModel');

exports.dijkstra = (req, res) => {
  try {
    const { originId, destinationId } = req.body;
    if (!originId || !destinationId) {
      return res.status(400).json({ error: 'Faltan originId y destinationId' });
    }
    res.json(AlgorithmService.runDijkstra(originId, destinationId));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.prim = (req, res) => {
  try {
    const { startId } = req.body;
    if (!startId) return res.status(400).json({ error: 'Falta startId' });
    res.json(AlgorithmService.runPrim(startId));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.kruskal = (req, res) => {
  try {
    res.json(AlgorithmService.runKruskal());
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.history = (req, res) => {
  try {
    res.json(ExecutionModel.getAll());
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
