/**
 * map.js – inicialización y control de Leaflet.
 */
const MapCtrl = (() => {
  // Centro Zacatecas
  const CENTER = [22.771, -102.583];
  const ZOOM   = 9;
  const BOUNDS = L.latLngBounds([21.0, -104.2], [24.5, -101.0]);

  let map, nodeLayer, edgeLayer, resultLayer;
  let nodes = [], edges = [];
  let onNodeClick = null;

  // ── Iconos ────────────────────────────────
  function makeIcon(color, selected = false) {
    const size = selected ? 16 : 11;
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${size + 4}' height='${size + 4}'>
      <circle cx='${(size + 4) / 2}' cy='${(size + 4) / 2}' r='${size / 2}'
              fill='${color}' stroke='#0f1117' stroke-width='2'/>
    </svg>`;
    return L.divIcon({
      className: '',
      html: `<img src="data:image/svg+xml,${encodeURIComponent(svg)}" />`,
      iconSize: [size + 4, size + 4],
      iconAnchor: [(size + 4) / 2, (size + 4) / 2],
    });
  }

  function nodeColor(type) {
    return type === 'city' ? '#4f8ef7' : '#8891aa';
  }

  // ── Init ──────────────────────────────────
  function init() {
    map = L.map('map', {
      center: CENTER,
      zoom: ZOOM,
      minZoom: 7,
      maxZoom: 16,
      maxBounds: BOUNDS,
      maxBoundsViscosity: 0.85,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '© <a href="https://carto.com/">CARTO</a> © <a href="https://www.openstreetmap.org/copyright">OSM</a>',
      subdomains: 'abcd',
      maxZoom: 19,
    }).addTo(map);

    nodeLayer   = L.layerGroup().addTo(map);
    edgeLayer   = L.layerGroup().addTo(map);
    resultLayer = L.layerGroup().addTo(map);
  }

  // ── Render graph ──────────────────────────
  function renderGraph(data) {
    nodes = data.nodes;
    edges = data.edges;
    nodeLayer.clearLayers();
    edgeLayer.clearLayers();
    resultLayer.clearLayers();

    // Aristas
    edges.forEach(e => {
      const src = nodes.find(n => n.id === e.source_id);
      const tgt = nodes.find(n => n.id === e.target_id);
      if (!src || !tgt) return;
      L.polyline([[src.lat, src.lng], [tgt.lat, tgt.lng]], {
        color: 'rgba(79,142,247,.45)',
        weight: 2,
        dashArray: '5 4',
      }).addTo(edgeLayer)
        .bindTooltip(`${e.label || e.id} · ${e.distance} km`, { sticky: true, className: 'leaflet-tooltip-dark' });
    });

    // Nodos
    nodes.forEach(n => {
      const marker = L.marker([n.lat, n.lng], { icon: makeIcon(nodeColor(n.type)) })
        .addTo(nodeLayer)
        .bindPopup(`
          <div class="node-popup-name">${n.name}</div>
          <div class="node-popup-type">${n.type}</div>
          <div class="node-popup-desc">${n.description || ''}</div>
        `);

      marker.on('click', () => {
        if (onNodeClick) onNodeClick(n.id);
      });
    });
  }

  // ── Highlight result ──────────────────────
  function showPath(path, colorStr = '#30d990') {
    resultLayer.clearLayers();
    if (!path || path.length < 2) return;
    const coords = path.map(id => {
      const n = nodes.find(x => x.id === id);
      return n ? [n.lat, n.lng] : null;
    }).filter(Boolean);

    L.polyline(coords, { color: colorStr, weight: 5, opacity: .85, lineJoin: 'round' })
      .addTo(resultLayer);

    // Resaltar nodos del path
    path.forEach((id, i) => {
      const n = nodes.find(x => x.id === id);
      if (!n) return;
      const col = i === 0 ? '#4f8ef7' : i === path.length - 1 ? '#30d990' : colorStr;
      L.circleMarker([n.lat, n.lng], {
        radius: 8, color: '#0f1117', weight: 2, fillColor: col, fillOpacity: 1,
      }).addTo(resultLayer).bindTooltip(n.name, { permanent: false });
    });
  }

  function showMSTEdges(mstEdges, color = '#f9a825') {
    resultLayer.clearLayers();
    mstEdges.forEach(e => {
      const src = nodes.find(n => n.id === e.from);
      const tgt = nodes.find(n => n.id === e.to);
      if (!src || !tgt) return;
      L.polyline([[src.lat, src.lng], [tgt.lat, tgt.lng]], {
        color, weight: 5, opacity: .85,
      }).addTo(resultLayer);
      [src, tgt].forEach(n => {
        L.circleMarker([n.lat, n.lng], {
          radius: 7, color: '#0f1117', weight: 2, fillColor: color, fillOpacity: 1,
        }).addTo(resultLayer).bindTooltip(n.name);
      });
    });
  }

  function clearResult() {
    resultLayer.clearLayers();
  }

  function highlightNode(id, selected = true) {
    nodeLayer.eachLayer(layer => {
      const n = nodes.find(x =>
        layer.getLatLng &&
        Math.abs(layer.getLatLng().lat - x.lat) < 0.0001 &&
        x.id === id
      );
      if (n) layer.setIcon(makeIcon(selected ? '#30d990' : nodeColor(n.type), selected));
    });
  }

  function setOnNodeClick(fn) { onNodeClick = fn; }

  function getNodeById(id) { return nodes.find(n => n.id === id); }

  function flyToNode(id) {
    const n = getNodeById(id);
    if (n) map.flyTo([n.lat, n.lng], 11, { duration: 1 });
  }

  return { init, renderGraph, showPath, showMSTEdges, clearResult, highlightNode, setOnNodeClick, getNodeById, flyToNode };
})();
