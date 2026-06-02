/**
 * Prim – árbol de expansión mínima desde un nodo inicial.
 * @param {Object} graph  { nodes: [...], edges: [...] }
 * @param {string} startId
 * @returns {{ mstEdges: Array, totalCost: number, nodesVisited: number }}
 */
function prim(graph, startId) {
  const { nodes, edges } = graph;

  const adj = {};
  nodes.forEach(n => { adj[n.id] = []; });
  edges.forEach(e => {
    adj[e.source_id].push({ to: e.target_id, weight: e.distance, edgeId: e.id });
    if (e.bidirectional) {
      adj[e.target_id].push({ to: e.source_id, weight: e.distance, edgeId: e.id });
    }
  });

  const inMST = new Set();
  const mstEdges = [];
  let totalCost = 0;

  inMST.add(startId);

  while (inMST.size < nodes.length) {
    let bestEdge = null;
    let bestWeight = Infinity;

    for (const u of inMST) {
      for (const { to, weight, edgeId } of (adj[u] || [])) {
        if (!inMST.has(to) && weight < bestWeight) {
          bestWeight = weight;
          bestEdge = { from: u, to, weight, edgeId };
        }
      }
    }

    if (!bestEdge) break; // grafo desconectado

    inMST.add(bestEdge.to);
    mstEdges.push(bestEdge);
    totalCost += bestEdge.weight;
  }

  return { mstEdges, totalCost, nodesVisited: inMST.size };
}

module.exports = prim;
