/**
 * Dijkstra – ruta de costo mínimo origen → destino.
 * @param {Object} graph  { nodes: [...], edges: [...] }
 * @param {string} originId
 * @param {string} destinationId
 * @returns {{ path: string[], cost: number, nodesVisited: number }}
 */
function dijkstra(graph, originId, destinationId) {
  const { nodes, edges } = graph;

  // Construir lista de adyacencia
  const adj = {};
  nodes.forEach(n => { adj[n.id] = []; });
  edges.forEach(e => {
    adj[e.source_id].push({ to: e.target_id, weight: e.distance });
    if (e.bidirectional) {
      adj[e.target_id].push({ to: e.source_id, weight: e.distance });
    }
  });

  const dist = {};
  const prev = {};
  const visited = new Set();
  nodes.forEach(n => { dist[n.id] = Infinity; prev[n.id] = null; });
  dist[originId] = 0;

  // Min-heap simple con array (suficiente para grafos pequeños)
  const queue = [{ id: originId, d: 0 }];

  while (queue.length) {
    queue.sort((a, b) => a.d - b.d);
    const { id: u } = queue.shift();
    if (visited.has(u)) continue;
    visited.add(u);
    if (u === destinationId) break;

    for (const { to, weight } of (adj[u] || [])) {
      const alt = dist[u] + weight;
      if (alt < dist[to]) {
        dist[to] = alt;
        prev[to] = u;
        queue.push({ id: to, d: alt });
      }
    }
  }

  // Reconstruir camino
  const path = [];
  let cur = destinationId;
  while (cur) {
    path.unshift(cur);
    cur = prev[cur];
  }

  const reachable = path.length > 1 || path[0] === originId;
  return {
    path: reachable ? path : [],
    cost: reachable ? dist[destinationId] : Infinity,
    nodesVisited: visited.size,
  };
}

module.exports = dijkstra;
