// ── Elementos ──
const display   = document.getElementById('display');
const minInput  = document.getElementById('minVal');
const maxInput  = document.getElementById('maxVal');
const sortBtn   = document.getElementById('sortBtn');
const clearBtn  = document.getElementById('clearBtn');
const historyEl = document.getElementById('history');
const errorMsg  = document.getElementById('errorMsg');
const qtyMinus  = document.getElementById('qtyMinus');
const qtyPlus   = document.getElementById('qtyPlus');
const qtyValEl  = document.getElementById('qtyVal');

// ── Estado ──
let qty       = 1;
let isRolling = false;
let rollTimer = null;
let history   = [];

// ── Quantidade ──
qtyMinus.addEventListener('click', () => {
  if (qty > 1) { qty--; qtyValEl.textContent = qty; }
});

qtyPlus.addEventListener('click', () => {
  if (qty < 5) { qty++; qtyValEl.textContent = qty; }
});

// ── Número aleatório ──
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// ── Validação ──
function validate() {
  const min = parseInt(minInput.value);
  const max = parseInt(maxInput.value);

  if (isNaN(min) || isNaN(max)) {
    showError('Preencha os campos mínimo e máximo.');
    return null;
  }
  if (min > max) {
    showError('O número mínimo não pode ser maior que o máximo.');
    return null;
  }
  clearError();
  return { min, max };
}

function showError(msg) {
  errorMsg.textContent = msg;
}

function clearError() {
  errorMsg.textContent = '';
}

// ── Animação de rolagem ──
function startRolling(min, max) {
  display.classList.add('rolling');
  display.classList.remove('pop');

  rollTimer = setInterval(() => {
    if (qty === 1) {
      display.textContent = randomInt(min, max);
    } else {
      const nums = Array.from({ length: qty }, () => randomInt(min, max));
      display.textContent = nums.join('   ');
    }
  }, 80);
}

function stopRolling(results) {
  clearInterval(rollTimer);
  display.classList.remove('rolling');
  display.innerHTML = '';

  if (results.length === 1) {
    display.textContent = results[0];
  } else {
    results.forEach(n => {
      const span = document.createElement('span');
      span.className = 'multi-num';
      span.textContent = n;
      display.appendChild(span);
    });
  }

  // Dispara animação de "pop"
  display.classList.remove('pop');
  void display.offsetWidth; // força reflow para reiniciar a animação
  display.classList.add('pop');
}

// ── Sortear ──
function sortear() {
  if (isRolling) return;

  const range = validate();
  if (!range) return;

  const { min, max } = range;

  isRolling = true;
  sortBtn.disabled = true;
  sortBtn.textContent = 'Sorteando...';

  startRolling(min, max);

  setTimeout(() => {
    const results = Array.from({ length: qty }, () => randomInt(min, max));

    stopRolling(results);
    addToHistory(results);

    isRolling = false;
    sortBtn.disabled = false;
    sortBtn.textContent = '🎲 Sortear';
  }, 800);
}

// ── Histórico ──
function addToHistory(numbers) {
  const label = numbers.length === 1
    ? String(numbers[0])
    : numbers.join(', ');

  history.unshift(label);
  if (history.length > 15) history.pop();

  renderHistory();
}

function renderHistory() {
  historyEl.innerHTML = '';

  if (history.length === 0) {
    historyEl.innerHTML = '<span class="history-empty">Nenhum sorteio realizado ainda</span>';
    return;
  }

  history.forEach(entry => {
    const chip = document.createElement('span');
    chip.className = 'history-chip';
    chip.textContent = entry;
    historyEl.appendChild(chip);
  });
}

// ── Limpar ──
function limpar() {
  history = [];
  display.textContent = '?';
  display.classList.remove('rolling', 'pop');
  clearError();
  renderHistory();
}

// ── Eventos ──
sortBtn.addEventListener('click', sortear);
clearBtn.addEventListener('click', limpar);

// Atalho: tecla Espaço sorteia
document.addEventListener('keydown', (e) => {
  const tag = document.activeElement.tagName;
  if (e.code === 'Space' && tag !== 'INPUT' && tag !== 'BUTTON') {
    e.preventDefault();
    sortear();
  }
  if (e.code === 'Enter' && tag !== 'INPUT') {
    sortear();
  }
});