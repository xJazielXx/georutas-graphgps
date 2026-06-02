/**
 * app.js – controlador principal de la aplicación.
 */
(async () => {
  // ── Init mapa ────────────────────────────
  MapCtrl.init();

  let currentAlgo    = 'dijkstra';
  let lastResult     = null;
  let selectingNode  = null; // 'origin' | 'destination' | null
  let mapClickMode   = false;

  // ── Cargar grafo ─────────────────────────
  async function loadGraph() {
    try {
      const graph = await API.getGraph();
      MapCtrl.renderGraph(graph);
      UI.populateSelects(graph.nodes);
    } catch (e) {
      UI.toast('Error al cargar el grafo: ' + e.message, 'error');
    }
  }

  // ── Historial ────────────────────────────
  async function loadHistory() {
    try {
      const h = await API.history();
      UI.renderHistory(h);
    } catch { /* silencioso */ }
  }

  await loadGraph();
  await loadHistory();

  // ── Chips de algoritmo ───────────────────
  document.querySelectorAll('#algoChips .chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('#algoChips .chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      currentAlgo = chip.dataset.algo;
    });
  });

  // ── Clic en nodo del mapa ────────────────
  MapCtrl.setOnNodeClick(id => {
    if (!mapClickMode) return;
    const selO = document.getElementById('selOrigin');
    const selD = document.getElementById('selDestination');

    if (selectingNode === 'origin') {
      selO.value = id;
      selectingNode = 'destination';
      UI.setSelectionBadge(true, `Selecciona destino (haciendo clic en el mapa)`);
      MapCtrl.highlightNode(id, true);
    } else if (selectingNode === 'destination') {
      selD.value = id;
      selectingNode = null;
      mapClickMode  = false;
      UI.setSelectionBadge(false);
      MapCtrl.highlightNode(id, true);
    }
  });

  // ── Ejecutar algoritmo ───────────────────
  document.getElementById('btnRun').addEventListener('click', async () => {
    const originId      = document.getElementById('selOrigin').value;
    const destinationId = document.getElementById('selDestination').value;

    MapCtrl.clearResult();

    try {
      let result;

      if (currentAlgo === 'dijkstra') {
        if (!originId || !destinationId) {
          return UI.toast('Selecciona origen y destino', 'error');
        }
        result = await API.dijkstra(originId, destinationId);
        if (!result.path || result.path.length === 0) {
          UI.toast('No hay camino entre los nodos seleccionados', 'error');
        } else {
          MapCtrl.showPath(result.path, '#30d990');
          MapCtrl.flyToNode(result.path[0]);
        }

      } else if (currentAlgo === 'prim') {
        if (!originId) return UI.toast('Selecciona un nodo de inicio', 'error');
        result = await API.prim(originId);
        MapCtrl.showMSTEdges(result.mstEdges, '#f9a825');

      } else if (currentAlgo === 'kruskal') {
        result = await API.kruskal();
        MapCtrl.showMSTEdges(result.mstEdges, '#f9a825');
      }

      lastResult = { ...result, algo: currentAlgo };
      UI.showResult(result, currentAlgo);
      UI.toast(`${currentAlgo.charAt(0).toUpperCase() + currentAlgo.slice(1)} completado`, 'success');
      await loadHistory();

    } catch (e) {
      UI.toast('Error: ' + e.message, 'error');
    }
  });

  // ── Exportar resultado ───────────────────
  document.getElementById('btnExport').addEventListener('click', () => {
    if (!lastResult) return UI.toast('Ejecuta un algoritmo primero', 'info');
    const blob = new Blob([JSON.stringify(lastResult, null, 2)], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `${lastResult.algo}_result.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  // ── Importar grafo JSON ──────────────────
  document.getElementById('fileInput').addEventListener('change', async e => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      await API.importGraph(data);
      UI.toast('Grafo importado correctamente', 'success');
      await loadGraph();
    } catch (err) {
      UI.toast('Error al importar: ' + err.message, 'error');
    }
    e.target.value = '';
  });

  document.getElementById('uploadZone').addEventListener('click', () => {
    document.getElementById('fileInput').click();
  });

  // ── Selects → resaltar nodo ──────────────
  ['selOrigin', 'selDestination'].forEach(id => {
    document.getElementById(id).addEventListener('change', e => {
      if (e.target.value) MapCtrl.flyToNode(e.target.value);
    });
  });

  // ── Refresh ──────────────────────────────
  document.getElementById('btnRefresh').addEventListener('click', () => {
    MapCtrl.clearResult();
    document.getElementById('resultPanel').style.display = 'none';
    lastResult = null;
  });

  // ── Mobile sidebar ────────────────────────
  const sidebar = document.getElementById('sidebar');
  document.getElementById('menuBtn').addEventListener('click', () => sidebar.classList.add('open'));
  document.getElementById('sidebarClose').addEventListener('click', () => sidebar.classList.remove('open'));

  document.getElementById('bnavPanel').addEventListener('click', () => {
    sidebar.classList.toggle('open');
    document.getElementById('bnavMap').classList.remove('active');
    document.getElementById('bnavPanel').classList.toggle('active');
  });

  document.getElementById('bnavMap').addEventListener('click', () => {
    sidebar.classList.remove('open');
    document.getElementById('bnavPanel').classList.remove('active');
    document.getElementById('bnavMap').classList.add('active');
  });
})();
