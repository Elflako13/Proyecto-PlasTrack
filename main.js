// ── State ──
let fnType = 'constante';
let chartInstance = null;

// ── Scroll reveal ──
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.observe-me').forEach(el => observer.observe(el));

// ── Beach selector ──
document.getElementById('playa').addEventListener('change', function() {
  document.getElementById('custom-rate-group').style.display =
    this.value === 'custom' ? 'block' : 'none';
});

// ── Function type ──
function setFn(el, type) {
  document.querySelectorAll('.radio-btn').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
  fnType = type;
  document.getElementById('slope-group').style.display =
    type === 'lineal' ? 'block' : 'none';
}

// ── Calculate ──
function calcular() {
  const playaSelect = document.getElementById('playa');
  let k0 = playaSelect.value === 'custom'
    ? parseFloat(document.getElementById('custom-rate').value) || 0
    : parseFloat(playaSelect.value) || 0;

  const a = parseFloat(document.getElementById('dia-inicio').value) || 0;
  const b = parseFloat(document.getElementById('dia-fin').value) || 30;
  const m = parseFloat(document.getElementById('slope').value) || 0.5;

  if (!k0) { alert('Por favor selecciona una playa o ingresa una tasa.'); return; }
  if (b <= a) { alert('El día final debe ser mayor al inicial.'); return; }

  let total = 0, formula = '';

  if (fnType === 'constante') {
    total = k0 * (b - a);
    formula = `∫ₐᵇ ${k0} dt = ${k0}·(${b}−${a}) = ${total.toFixed(1)} kg`;
  } else if (fnType === 'lineal') {
    // ∫(mx + k0) from a to b = m/2*(b²-a²) + k0*(b-a)
    total = (m / 2) * (b * b - a * a) + k0 * (b - a);
    formula = `∫ₐᵇ (${m}t + ${k0}) dt = ${total.toFixed(1)} kg`;
  } else {
    // Sinusoidal: k0 * (1 + 0.3*sin(2π*t/7)) — weekly pattern
    const steps = 1000;
    const dt = (b - a) / steps;
    for (let i = 0; i < steps; i++) {
      const t = a + (i + 0.5) * dt;
      total += k0 * (1 + 0.3 * Math.sin(2 * Math.PI * t / 7)) * dt;
    }
    formula = `∫ₐᵇ ${k0}·(1 + 0.3·sin(2πt/7)) dt ≈ ${total.toFixed(1)} kg`;
  }

  // Show result
  const resultBox = document.getElementById('result-box');
  resultBox.classList.add('show');
  document.getElementById('result-num').textContent = total.toFixed(1);
  document.getElementById('result-label').textContent =
    `Acumulación total entre día ${a} y día ${b}`;
  document.getElementById('result-formula').textContent = formula;

  // Recommendation
  const threshold = 200;
  const rec = document.getElementById('result-rec');
  if (total >= threshold) {
    rec.innerHTML = `⚠️ <strong>¡Jornada recomendada!</strong> Se proyectan ${total.toFixed(0)} kg — supera el umbral de ${threshold} kg.`;
    rec.style.color = '#c0392b';
  } else {
    const daysLeft = Math.ceil((threshold - total) / k0);
    rec.innerHTML = `✅ Nivel manejable. Próxima jornada óptima en aprox. <strong>${daysLeft} días más</strong>.`;
    rec.style.color = '#2d7a4f';
  }

  drawChart(a, b, k0, m);
}

function drawChart(a, b, k0, m) {
  const placeholder = document.getElementById('chart-placeholder');
  const canvas = document.getElementById('myChart');
  placeholder.style.display = 'none';
  canvas.style.display = 'block';

  const labels = [], rateData = [], accumData = [];
  const steps = Math.min(b - a, 90);
  const dt = (b - a) / steps;
  let cum = 0;

  for (let i = 0; i <= steps; i++) {
    const t = a + i * dt;
    let rate;
    if (fnType === 'constante') rate = k0;
    else if (fnType === 'lineal') rate = m * t + k0;
    else rate = k0 * (1 + 0.3 * Math.sin(2 * Math.PI * t / 7));

    if (i > 0) cum += rate * dt;
    labels.push(`Día ${Math.round(t)}`);
    rateData.push(+rate.toFixed(2));
    accumData.push(+cum.toFixed(2));
  }

  if (chartInstance) chartInstance.destroy();

  chartInstance = new Chart(canvas, {
    data: {
      labels,
      datasets: [
        {
          type: 'line',
          label: 'Tasa (kg/día)',
          data: rateData,
          borderColor: '#1a8fa0',
          backgroundColor: 'rgba(26,143,160,0.08)',
          fill: true,
          tension: 0.4,
          pointRadius: 0,
          yAxisID: 'y1',
        },
        {
          type: 'line',
          label: 'Acumulado (kg)',
          data: accumData,
          borderColor: '#e85d3a',
          backgroundColor: 'rgba(232,93,58,0.06)',
          fill: false,
          tension: 0.4,
          pointRadius: 0,
          borderDash: [5, 3],
          yAxisID: 'y2',
        }
      ]
    },
    options: {
      responsive: true,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { labels: { font: { family: 'DM Mono' }, color: '#3a5568', boxWidth: 16 } },
        tooltip: {
          backgroundColor: '#0d1f2d',
          titleFont: { family: 'DM Mono', size: 11 },
          bodyFont: { family: 'Lora', size: 12 },
        }
      },
      scales: {
        x: {
          ticks: {
            font: { family: 'DM Mono', size: 9 },
            color: '#94b8c4',
            maxTicksLimit: 10,
          },
          grid: { color: 'rgba(148,184,196,0.1)' }
        },
        y1: {
          type: 'linear', position: 'left',
          title: { display: true, text: 'kg/día', font: { family: 'DM Mono', size: 10 }, color: '#1a8fa0' },
          ticks: { font: { family: 'DM Mono', size: 9 }, color: '#94b8c4' },
          grid: { color: 'rgba(148,184,196,0.1)' }
        },
        y2: {
          type: 'linear', position: 'right',
          title: { display: true, text: 'kg acum.', font: { family: 'DM Mono', size: 10 }, color: '#e85d3a' },
          ticks: { font: { family: 'DM Mono', size: 9 }, color: '#94b8c4' },
          grid: { drawOnChartArea: false }
        }
      }
    }
  });
}

// Hide canvas initially
document.getElementById('myChart').style.display = 'none';
