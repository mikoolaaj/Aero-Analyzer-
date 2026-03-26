const G = 9.81;
const RHO = 1.225;
const VISC = 0.000015;

let chart;
const fields = ['m', 's', 'b', 'cl', 'v', 'cd0'];
const dom = {};
fields.forEach(f => dom[f] = document.getElementById(f));

function update() {
    const val = {
        m: parseFloat(dom.m.value),
        s: parseFloat(dom.s.value),
        b: parseFloat(dom.b.value),
        cl: parseFloat(dom.cl.value),
        v: parseFloat(dom.v.value),
        cd0: parseFloat(dom.cd0.value)
    };

    // UI Labels
    document.getElementById('v-m').innerText = val.m.toFixed(3);
    document.getElementById('v-s').innerText = val.s.toFixed(3);
    document.getElementById('v-b').innerText = val.b.toFixed(2);
    document.getElementById('v-cl').innerText = val.cl.toFixed(2);
    document.getElementById('v-v').innerText = val.v.toFixed(1);
    document.getElementById('v-cd0').innerText = val.cd0.toFixed(3);

    // Obliczenia
    const Weight = val.m * G;
    const Lift = 0.5 * RHO * Math.pow(val.v, 2) * val.s * val.cl;
    const StallV = Math.sqrt((2 * Weight) / (RHO * val.s * val.cl));
    const AR = Math.pow(val.b, 2) / val.s;
    const Cdi = Math.pow(val.cl, 2) / (Math.PI * AR * 0.82);
    const Glide = val.cl / (val.cd0 + Cdi);
    const Re = (val.v * (val.s / val.b)) / VISC;

    // Wyniki
    document.getElementById('r-lift').innerText = Lift.toFixed(2);
    document.getElementById('r-stall').innerText = StallV.toFixed(1);
    document.getElementById('r-glide').innerText = Glide.toFixed(1);
    document.getElementById('r-re').innerText = Math.round(Re).toLocaleString();
    document.getElementById('r-load').innerText = (val.m / val.s).toFixed(2);
    document.getElementById('r-cdi').innerText = Cdi.toFixed(4);
    document.getElementById('r-ar').innerText = AR.toFixed(1);

    const status = document.getElementById('status-box');
    if (val.v < StallV) {
        status.innerText = "PRZECIĄGNIĘCIE";
        status.style.color = "#ef4444";
        status.style.borderColor = "#ef4444";
    } else {
        status.innerText = "SYSTEM GOTOWY";
        status.style.color = "#3b82f6";
        status.style.borderColor = "#27272a";
    }

    renderChart(val, Weight, StallV, Lift, Cdi);
}

function renderChart(val, weight, stallV, lift, cdi) {
    const speeds = Array.from({length: 41}, (_, i) => i);
    
    // Dane dla wielu linii
    const liftData = speeds.map(v => 0.5 * RHO * Math.pow(v, 2) * val.s * val.cl);
    const dragData = speeds.map(v => 0.5 * RHO * Math.pow(v, 2) * val.s * (val.cd0 + cdi));
    const weightData = Array(41).fill(weight);
    const glideData = speeds.map(v => (0.5 * RHO * Math.pow(v, 2) * val.s * val.cl) / weight * 5); // Skalowana linia sprawności

    if (chart) {
        chart.data.datasets[0].data = liftData;
        chart.data.datasets[1].data = dragData;
        chart.data.datasets[2].data = weightData;
        chart.data.datasets[3].data = glideData;
        chart.data.datasets[4].data = [{x: val.v, y: lift}];
        chart.update('none');
    } else {
        const ctx = document.getElementById('mainChart').getContext('2d');
        chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: speeds,
                datasets: [
                    { label: 'Siła Nośna (N)', data: liftData, borderColor: '#3b82f6', borderWidth: 3, pointRadius: 0, tension: 0.3 },
                    { label: 'Opór Całkowity (N)', data: dragData, borderColor: '#71717a', borderWidth: 2, pointRadius: 0, tension: 0.3 },
                    { label: 'Ciężar (N)', data: weightData, borderColor: '#ef4444', borderDash: [5, 5], borderWidth: 1, pointRadius: 0 },
                    { label: 'Wsp. Sprawności', data: glideData, borderColor: '#10b981', borderDash: [2, 2], borderWidth: 1, pointRadius: 0 },
                    { label: 'Punkt Pracy', data: [{x: val.v, y: lift}], backgroundColor: '#fff', pointRadius: 6, type: 'scatter' }
                ]
            },
            options: {
                responsive: true, maintainAspectRatio: false,
                scales: {
                    x: { type: 'linear', grid: { color: '#27272a' }, ticks: { color: '#71717a' } },
                    y: { grid: { color: '#27272a' }, ticks: { color: '#71717a' }, beginAtZero: true }
                },
                plugins: {
                    legend: { position: 'top', labels: { color: '#71717a', font: { size: 10 }, usePointStyle: true } }
                }
            }
        });
    }
}

fields.forEach(f => dom[f].addEventListener('input', update));
update();