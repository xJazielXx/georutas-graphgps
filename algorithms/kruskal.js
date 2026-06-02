/**
 * Kruskal – árbol/bosque de expansión mínima.
 * @param {Object} graph  { nodes: [...], edges: [...] }
 * @returns {{ mstEdges: Array, totalCost: number, nodesVisited: number }}
 */
function kruskal(graph) {
  const { nodes, edges } = graph;

  // Union-Find
  const parent = {};
  const rank = {};
  nodes.forEach(n => { parent[n.id] = n.id; rank[n.id] = 0; });

  function find(x) {
    if (parent[x] !== x) parent[x] = find(parent[x]);
    return parent[x];
  }
  function union(x, y) {
    const px = find(x), py = find(y);
    if (px === py) return false;
    if (rank[px] < rank[py]) parent[px] = py;
    else if (rank[px] > rank[py]) parent[py] = px;
    else { parent[py] = px; rank[px]++; }
    return true;
  }

  // Aristas únicas ordenadas por peso
  const sorted = edges
    .flatMap(e => {
      const base = { from: e.source_id, to: e.target_id, weight: e.distance, edgeId: e.id };
      return e.bidirectional ? [base] : [base];
    })
    .sort((a, b) => a.weight - b.weight);

  const mstEdges = [];
  let totalCost = 0;
  const inMST = new Set();

  for (const edge of sorted) {
    if (union(edge.from, edge.to)) {
      mstEdges.push(edge);
      totalCost += edge.weight;
      inMST.add(edge.from);
      inMST.add(edge.to);
    }
  }

  return { mstEdges, totalCost, nodesVisited: inMST.size };
}

module.exports = kruskal;
