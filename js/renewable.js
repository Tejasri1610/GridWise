// ===== renewable.js =====

// Make sure you include PapaParse in your HTML:
// <script src="https://cdnjs.cloudflare.com/ajax/libs/PapaParse/5.4.1/papaparse.min.js"></script>

const dataPath = 'data/demanddata_2months_hourly.csv';


Papa.parse(dataPath, {
    download: true,
    header: true,
    dynamicTyping: true,
    complete: function(results) {
        const data = results.data;

        // --- Aggregate totals for renewable pie chart ---
        let totalWind = 0, totalSolar = 0, totalOther = 0;
        data.forEach(row => {
            totalWind += row.Wind_Generation || 0;
            totalSolar += row.Solar_Generation || 0;
            totalOther += row.Other_Renewables || 0;
        });

        // Pie chart: Renewable Contribution
        const ctxPie = document.getElementById('pieChart');
        new Chart(ctxPie, {
            type: 'pie',
            data: {
                labels: ['Wind', 'Solar', 'Other'],
                datasets: [{
                    data: [totalWind, totalSolar, totalOther],
                    backgroundColor: ['#00b4d8', '#ffd60a', '#90e0ef']
                }]
            },
            options: { responsive: true }
        });

        // --- Line chart: Interconnector Flow ---
        // Example: use last 7 days (simulated if not in CSV)
        const last7Days = data.slice(-7);
        const labels = last7Days.map(r => r.Date);
        const importFlow = last7Days.map(r => 1200 + Math.random()*300);  // replace with real column if present
        const exportFlow = last7Days.map(r => 1300 + Math.random()*300);  // replace with real column if present

        const ctxFlow = document.getElementById('flowChart');
        new Chart(ctxFlow, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    { label: 'Import (MW)', data: importFlow, borderColor: '#00b4d8', fill: false },
                    { label: 'Export (MW)', data: exportFlow, borderColor: '#ffd60a', fill: false }
                ]
            },
            options: { responsive: true }
        });
    }
});
