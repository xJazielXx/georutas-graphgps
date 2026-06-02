/**
 * api.js – wrapper ligero para las llamadas al backend.
 */
const API = (() => {
  const base = '';

  async function get(url) {
    const r = await fetch(base + url);
    if (!r.ok) throw new Error(await r.text());
    return r.json();
  }

  async function post(url, body) {
    const r = await fetch(base + url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!r.ok) throw new Error(await r.text());
    return r.json();
  }

  return {
    getGraph:   ()                        => get('/api/graph'),
    importGraph: (data)                   => post('/api/graph/import', data),
    dijkstra:   (originId, destinationId) => post('/api/algorithms/dijkstra', { originId, destinationId }),
    prim:       (startId)                 => post('/api/algorithms/prim', { startId }),
    kruskal:    ()                        => post('/api/algorithms/kruskal', {}),
    history:    ()                        => get('/api/algorithms/history'),
  };
})();
