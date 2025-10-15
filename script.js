let chart = null;

function calcularTotales() {
    const ingresosRows = document.querySelectorAll('#ingresosTable tbody tr');
    let totalIngresos = 0;
    
    ingresosRows.forEach(row => {
        const horas = parseFloat(row.querySelector('.horas').value) || 0;
        const tarifa = parseFloat(row.querySelector('.tarifa').value) || 0;
        const propina = parseFloat(row.querySelector('.propina').value) || 0;
        const total = (horas * tarifa) + propina;
        
        row.querySelector('.total-ingreso').textContent = total.toFixed(2) + '€';
        totalIngresos += total;
    });

    // Calcular Gastos Mensuales automáticamente
    const numSemanas = parseInt(document.getElementById('numSemanas').value) || 4;
    const gastosMensuales = (totalIngresos * 0.33) + (20 * numSemanas) + 100;
    
    document.getElementById('semanasText').textContent = numSemanas;

    // Calcular otras categorías
    const gastosRows = document.querySelectorAll('#gastosTable tbody tr');
    const categorias = {
        'Gastos Grandes': 0,
        'Cartera': 0,
        'Cenas/Almuerzos': 0,
        'Inversión': 0
    };

    gastosRows.forEach(row => {
        const cantidad = parseFloat(row.querySelector('.cantidad-gasto').value) || 0;
        const categoria = row.querySelector('.categoria').value;
        categorias[categoria] += cantidad;
    });

    const totalOtrosGastos = Object.values(categorias).reduce((a, b) => a + b, 0);
    const disponible = totalIngresos - gastosMensuales;
    const ahorroFinal = disponible - totalOtrosGastos;

    // Calcular saldo de cartera
    const saldoInicialCartera = parseFloat(document.getElementById('saldoInicialCartera').value) || 0;
    const saldoCarteraRestante = saldoInicialCartera - categorias['Cartera'];

    document.getElementById('totalIngresos').textContent = totalIngresos.toFixed(2) + '€';
    document.getElementById('gastosMensuales').textContent = gastosMensuales.toFixed(2) + '€';
    document.getElementById('disponible').textContent = disponible.toFixed(2) + '€';
    
    document.getElementById('catGrandes').textContent = categorias['Gastos Grandes'].toFixed(2) + '€';
    document.getElementById('catCartera').textContent = categorias['Cartera'].toFixed(2) + '€';
    document.getElementById('saldoCarteraRestante').textContent = saldoCarteraRestante.toFixed(2) + '€';
    document.getElementById('catCenas').textContent = categorias['Cenas/Almuerzos'].toFixed(2) + '€';
    document.getElementById('catInversion').textContent = categorias['Inversión'].toFixed(2) + '€';
    document.getElementById('totalOtrosGastos').textContent = totalOtrosGastos.toFixed(2) + '€';
    document.getElementById('ahorroFinal').textContent = ahorroFinal.toFixed(2) + '€';

    actualizarGrafico(gastosMensuales, categorias, ahorroFinal);
}

function actualizarGrafico(gastosMensuales, categorias, ahorro) {
    const ctx = document.getElementById('gastosChart').getContext('2d');
    
    const data = {
        labels: ['Gastos Mensuales (Auto)', ...Object.keys(categorias), 'Ahorro'],
        datasets: [{
            data: [gastosMensuales, ...Object.values(categorias), Math.max(0, ahorro)],
            backgroundColor: [
                '#dc3545',
                '#764ba2',
                '#f093fb',
                '#4facfe',
                '#43e97b',
                '#28a745'
            ]
        }]
    };

    if (chart) {
        chart.destroy();
    }

    chart = new Chart(ctx, {
        type: 'doughnut',
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'right',
                },
                title: {
                    display: false
                }
            }
        }
    });
}

function addIngresoRow() {
    const tbody = document.querySelector('#ingresosTable tbody');
    const newRow = tbody.rows[0].cloneNode(true);
    newRow.querySelectorAll('input').forEach(input => {
        if (input.type === 'date') input.value = '';
        else if (input.classList.contains('horas')) input.value = '9';
        else input.value = '';
    });
    tbody.appendChild(newRow);
    attachEventListeners();
}

function addGastoRow() {
    const tbody = document.querySelector('#gastosTable tbody');
    const newRow = tbody.rows[0].cloneNode(true);
    newRow.querySelectorAll('input').forEach(input => input.value = '');
    tbody.appendChild(newRow);
    attachEventListeners();
}

function deleteRow(btn) {
    const row = btn.closest('tr');
    const tbody = row.parentElement;
    if (tbody.rows.length > 1) {
        row.remove();
        calcularTotales();
    }
}

function attachEventListeners() {
    document.querySelectorAll('input, select').forEach(element => {
        element.removeEventListener('input', calcularTotales);
        element.addEventListener('input', calcularTotales);
    });
}

attachEventListeners();
calcularTotales();
