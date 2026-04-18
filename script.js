/* ═══════════════════════════════════════════════
   MODELO DE DATOS
═══════════════════════════════════════════════ */
const ROW_LABELS    = ['A', 'B', 'C', 'D', 'E', 'F'];
const SEATS_PER_ROW = 10;

// Matriz: seats[rowIndex][seatIndex] = { id, estado }
const seats = ROW_LABELS.map((_, rowIndex) =>
  Array.from({ length: SEATS_PER_ROW }, (_, col) => ({
    id:     rowIndex * SEATS_PER_ROW + col + 1,
    estado: Math.random() < 0.3   // true = ocupado
  }))
);

let suggestedIds = new Set();

/* ═══════════════════════════════════════════════
   suggest(n)
   Retorna Set con IDs de n asientos consecutivos
   priorizando las filas más cercanas al centro.
═══════════════════════════════════════════════ */
function suggest(n) {
  if (n < 1 || n > SEATS_PER_ROW) return new Set();

  // Centro de la sala (entre índices 2 y 3 para 6 filas)
  const center = (ROW_LABELS.length - 1) / 2; // 2.5

  // Ordenar índices de fila por distancia al centro (menor = mayor prioridad)
  const rowOrder = ROW_LABELS.map((_, i) => i)
    .sort((a, b) => Math.abs(a - center) - Math.abs(b - center));

  for (const rowIndex of rowOrder) {
    const row = seats[rowIndex];
    let count = 0;
    let start = -1;

    for (let col = 0; col < row.length; col++) {
      if (!row[col].estado) {
        if (count === 0) start = col;
        count++;
        if (count === n) {
          const result = new Set();
          for (let j = start; j < start + n; j++) result.add(row[j].id);
          return result;
        }
      } else {
        count = 0;
        start = -1;
      }
    }
  }

  return new Set();
}

/* ═══════════════════════════════════════════════
   RENDER
═══════════════════════════════════════════════ */
function render() {
  const grid = document.getElementById('seat-grid');
  grid.innerHTML = '';

  seats.forEach((row, rowIndex) => {
    const rowEl = document.createElement('div');
    rowEl.className = 'seats-row';

    const label = document.createElement('span');
    label.className = 'row-label';
    label.textContent = ROW_LABELS[rowIndex];
    rowEl.appendChild(label);

    const groupLeft  = document.createElement('div');
    const groupRight = document.createElement('div');
    groupLeft.className = groupRight.className = 'seats-group';

    row.forEach((seat, col) => {
      const btn = document.createElement('button');
      btn.className = 'seat';
      btn.dataset.id = seat.id;
      btn.title = `Fila ${ROW_LABELS[rowIndex]} · Asiento ${col + 1}`;
      btn.textContent = col + 1;

      if (seat.estado) {
        btn.classList.add('occupied');
        btn.disabled = true;
      } else if (suggestedIds.has(seat.id)) {
        btn.classList.add('selected');
      } else {
        btn.classList.add('available');
      }

      col < 5 ? groupLeft.appendChild(btn) : groupRight.appendChild(btn);
    });

    const aisle = document.createElement('div');
    aisle.className = 'aisle';

    rowEl.appendChild(groupLeft);
    rowEl.appendChild(aisle);
    rowEl.appendChild(groupRight);
    grid.appendChild(rowEl);
  });
}

/* ═══════════════════════════════════════════════
   HANDLERS DE BOTONES
═══════════════════════════════════════════════ */
function setStatus(msg, type = 'ok') {
  const el = document.getElementById('statusMsg');
  el.textContent = msg;
  el.className = `status-msg ${type}`;
}

function showToast(title, body) {
  document.getElementById('toastTitle').textContent = title;
  document.getElementById('toastBody').textContent  = body;
  const toast = bootstrap.Toast.getOrCreateInstance(document.getElementById('mainToast'));
  toast.show();
}

function onSuggest() {
  const n = parseInt(document.getElementById('numSeats').value, 10);

  if (isNaN(n) || n < 1) {
    setStatus('Ingrese una cantidad válida (mínimo 1).', 'error');
    return;
  }

  if (n > SEATS_PER_ROW) {
    setStatus(`Máximo ${SEATS_PER_ROW} asientos por reserva.`, 'error');
    suggestedIds = new Set();
    document.getElementById('btnConfirm').disabled = true;
    render();
    return;
  }

  suggestedIds = suggest(n);

  if (suggestedIds.size === 0) {
    setStatus('No hay asientos consecutivos disponibles para esa cantidad.', 'warn');
    document.getElementById('btnConfirm').disabled = true;
  } else {
    const firstId  = [...suggestedIds][0];
    const rowIndex = Math.floor((firstId - 1) / SEATS_PER_ROW);
    const rowLabel = ROW_LABELS[rowIndex];
    setStatus(`Se sugieren ${n} asientos en la fila ${rowLabel}. Confirme su reserva.`, 'ok');
    document.getElementById('btnConfirm').disabled = false;
  }

  render();

  document.getElementById('sala').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function onConfirm() {
  if (suggestedIds.size === 0) return;

  seats.forEach(row =>
    row.forEach(seat => {
      if (suggestedIds.has(seat.id)) seat.estado = true;
    })
  );

  const count = suggestedIds.size;
  suggestedIds = new Set();
  document.getElementById('btnConfirm').disabled = true;
  setStatus('');
  render();

  showToast('Reserva confirmada', `¡Reservaste ${count} asiento${count > 1 ? 's' : ''} exitosamente!`);
}

/* ═══════════════════════════════════════════════
   INIT
═══════════════════════════════════════════════ */
render();
