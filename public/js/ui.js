/**
 * ui.js – helpers de interfaz (toast, selects, historial, chips).
 */
const UI = (() => {
  let toastTimer = null;

  function toast(msg, type = 'info', ms = 3000) {
    const el = document.getElementById('alertToast');
    el.textContent = msg;
    el.className = `alert-toast ${type} show`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), ms);
  }

  function populateSelects(nodes) {
    const selO = document.getElementById('selOrigin');
    const selD = document.getElementById('selDestination');
    [selO, selD].forEach((sel, idx) => {
      const prev = sel.value;
      sel.innerHTML = '<option value="">— Elige nodo —</option>';
      nodes.forEach(n => {
        const opt = document.createElement('option');
        opt.value = n.id;
        opt.textContent = n.name;
        sel.appendChild(opt);
      });
      if (prev) sel.value = prev;
      if (!sel.value && idx === 0 && nodes[0]) sel.value = nodes[0].id;
      if (!sel.value && idx === 1 && nodes[1]) sel.value = nodes[1].id;
    });
  }

  function showResult(data, algo) {
    const panel = document.getElementById('resultPanel');
    panel.style.display = '';

    document.getElementById('resCost').textContent =
      data.cost !== undefined
        ? (data.cost === Infinity ? '∞' : (+data.cost).toFixed(1))
        : (+data.totalCost).toFixed(1);

    document.getElementById('resNodes').textContent = data.nodesVisited ?? '—';
    document.getElementById('resTime').textContent  = data.execTimeMs !== undefined ? data.execTimeMs : '—';

    // Path chips (solo Dijkstra)
    const pathEl = document.getElementById('resPath');
    pathEl.innerHTML = '';
    if (data.path) {
      data.path.forEach(id => {
        const chip = document.createElement('span');
        chip.className = 'path-chip';
        chip.textContent = id;
        pathEl.appendChild(chip);
      });
    }
  }

  function renderHistory(items) {
    const list = document.getElementById('historyList');
    list.innerHTML = '';
    if (!items.length) {
      list.innerHTML = '<p style="font-size:12px;color:var(--c-muted)">Sin ejecuciones aún.</p>';
      return;
    }
    items.slice(0, 10).forEach(item => {
      const div = document.createElement('div');
      div.className = 'history-item';
      const cost = item.total_cost !== null ? (+item.total_cost).toFixed(1) + ' km' : '—';
      div.innerHTML = `
        <div class="history-algo">${item.algorithm}</div>
        <div class="history-meta">${cost} · ${item.nodes_visited ?? '—'} nodos · ${item.created_at}</div>
      `;
      list.appendChild(div);
    });
  }

  function setSelectionBadge(visible, text = '') {
    const badge = document.getElementById('selectionBadge');
    badge.style.display = visible ? 'flex' : 'none';
    if (text) document.getElementById('badgeText').textContent = text;
  }

  return { toast, populateSelects, showResult, renderHistory, setSelectionBadge };
})();
