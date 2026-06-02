const dijkstra = require('../algorithms/dijkstra');
const prim     = require('../algorithms/prim');
const kruskal  = require('../algorithms/kruskal');
const GraphService   = require('./graphService');
const ExecutionModel = require('../models/ExecutionModel');

const AlgorithmService = {
  runDijkstra(originId, destinationId) {
    const graph = GraphService.getGraph();
    const t0 = performance.now();
    const result = dijkstra(graph, originId, destinationId);
    const execTimeMs = +(performance.now() - t0).toFixed(3);

    ExecutionModel.insert({
      algorithm: 'dijkstra',
      originId, destinationId,
      totalCost: result.cost === Infinity ? null : result.cost,
      nodesVisited: result.nodesVisited,
      execTimeMs,
      result,
    });

    return { ...result, execTimeMs };
  },

  runPrim(startId) {
    const graph = GraphService.getGraph();
    const t0 = performance.now();
    const result = prim(graph, startId);
    const execTimeMs = +(performance.now() - t0).toFixed(3);

    ExecutionModel.insert({
      algorithm: 'prim',
      originId: startId,
      totalCost: result.totalCost,
      nodesVisited: result.nodesVisited,
      execTimeMs,
      result,
    });

    return { ...result, execTimeMs };
  },

  runKruskal() {
    const graph = GraphService.getGraph();
    const t0 = performance.now();
    const result = kruskal(graph);
    const execTimeMs = +(performance.now() - t0).toFixed(3);

    ExecutionModel.insert({
      algorithm: 'kruskal',
      totalCost: result.totalCost,
      nodesVisited: result.nodesVisited,
      execTimeMs,
      result,
    });

    return { ...result, execTimeMs };
  },
};

module.exports = AlgorithmService;
