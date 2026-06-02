const dijkstra = require('../algorithms/dijkstra');
const prim     = require('../algorithms/prim');
const kruskal  = require('../algorithms/kruskal');

// Grafo de prueba sencillo
const graph = {
  nodes: [
    { id: 'A' }, { id: 'B' }, { id: 'C' }, { id: 'D' }, { id: 'E' },
  ],
  edges: [
    { id: 'AB', source_id: 'A', target_id: 'B', distance: 4, bidirectional: 1 },
    { id: 'AC', source_id: 'A', target_id: 'C', distance: 2, bidirectional: 1 },
    { id: 'BC', source_id: 'B', target_id: 'C', distance: 1, bidirectional: 1 },
    { id: 'BD', source_id: 'B', target_id: 'D', distance: 5, bidirectional: 1 },
    { id: 'CD', source_id: 'C', target_id: 'D', distance: 8, bidirectional: 1 },
    { id: 'DE', source_id: 'D', target_id: 'E', distance: 2, bidirectional: 1 },
    { id: 'CE', source_id: 'C', target_id: 'E', distance: 10, bidirectional: 1 },
  ],
};

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  ✅ ${name}`);
    passed++;
  } catch (e) {
    console.log(`  ❌ ${name}: ${e.message}`);
    failed++;
  }
}

function assert(condition, msg) {
  if (!condition) throw new Error(msg || 'Assertion failed');
}

console.log('\n🧪 Tests de Algoritmos – GeoRutas GraphGPS\n');

console.log('── Dijkstra ──');
test('Ruta A→E costo mínimo = 10', () => {
  const r = dijkstra(graph, 'A', 'E');
  assert(r.cost === 10, `Costo fue ${r.cost}`);
});
test('Ruta A→E path contiene A y E', () => {
  const r = dijkstra(graph, 'A', 'E');
  assert(r.path[0] === 'A' && r.path[r.path.length - 1] === 'E');
});
test('Ruta A→A costo = 0', () => {
  const r = dijkstra(graph, 'A', 'A');
  assert(r.cost === 0, `Costo fue ${r.cost}`);
});

console.log('\n── Prim ──');
test('MST desde A tiene 4 aristas', () => {
  const r = prim(graph, 'A');
  assert(r.mstEdges.length === 4, `Aristas: ${r.mstEdges.length}`);
});
test('MST costo total = 10', () => {
  const r = prim(graph, 'A');
  assert(r.totalCost === 10, `Costo: ${r.totalCost}`);
});
test('MST visita todos los nodos', () => {
  const r = prim(graph, 'A');
  assert(r.nodesVisited === 5, `Nodos: ${r.nodesVisited}`);
});

console.log('\n── Kruskal ──');
test('Kruskal produce 4 aristas', () => {
  const r = kruskal(graph);
  assert(r.mstEdges.length === 4, `Aristas: ${r.mstEdges.length}`);
});
test('Kruskal costo total = 10', () => {
  const r = kruskal(graph);
  assert(r.totalCost === 10, `Costo: ${r.totalCost}`);
});
test('Primera arista de Kruskal es la más ligera (BC=1)', () => {
  const r = kruskal(graph);
  assert(r.mstEdges[0].weight === 1, `Peso: ${r.mstEdges[0].weight}`);
});

console.log(`\n📊 Resultado: ${passed} pasados, ${failed} fallados\n`);
process.exit(failed > 0 ? 1 : 0);
