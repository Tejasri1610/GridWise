// --- Generate 2-month hourly data (26-08-2025 → 26-10-2025) ---
const allData = [];
const startDate = new Date("2025-08-26T00:00");
const totalHours = 24*62; // 62 days

for(let i=0; i<totalHours; i++){
  let d = new Date(startDate);
  d.setHours(d.getHours()+i);
  allData.push({
    Date: d,
    ENGLAND_WALES_DEMAND: 19000 + Math.floor(Math.random()*5000),
    Wind_Generation: 2000 + Math.floor(Math.random()*1500),
    Solar_Generation: 1000 + Math.floor(Math.random()*800)
  });
}

// --- Chart.js setup ---
const ctx = document.getElementById("dashboardChart").getContext("2d");
const dashboardChart = new Chart(ctx, {
  type: "line",
  data: { labels: [], datasets:[{ label:"Total Demand (MW)", data:[], borderColor:"#00b4d8", fill:false, tension:0.4 }] },
  options: { responsive:true, maintainAspectRatio:false }
});

// --- Apply button ---
document.getElementById("applyBtn").addEventListener("click", function(){
  const startInput = document.getElementById("startDate").value;
  const endInput = document.getElementById("endDate").value;
  const start = startInput ? new Date(startInput) : null;
  const end = endInput ? new Date(endInput) : null;

  // Filter by date only (ignore time)
  const filtered = allData.filter(r => {
    const dOnly = new Date(r.Date.getFullYear(), r.Date.getMonth(), r.Date.getDate());
    const startOnly = start ? new Date(start.getFullYear(), start.getMonth(), start.getDate()) : null;
    const endOnly = end ? new Date(end.getFullYear(), end.getMonth(), end.getDate()) : null;
    return (!startOnly || dOnly >= startOnly) && (!endOnly || dOnly <= endOnly);
  });

  if(filtered.length===0){ alert("No data in selected range!"); return; }

  // Last 24 hours for chart
  const hist = filtered.slice(-24);
  const labels = hist.map(r=>r.Date);
  const data = hist.map(r=>r.ENGLAND_WALES_DEMAND);

  dashboardChart.data.labels = labels;
  dashboardChart.data.datasets[0].data = data;
  dashboardChart.update();

  // KPIs
  const totalDemand = filtered.reduce((sum,r)=>sum+r.ENGLAND_WALES_DEMAND,0);
  const totalRenewable = filtered.reduce((sum,r)=>sum+r.Wind_Generation+r.Solar_Generation,0);
  const percRenewable = ((totalRenewable/totalDemand)*100).toFixed(2);

  const dailyTotals = {};
  filtered.forEach(r=>{
    const day = r.Date.toISOString().split('T')[0];
    dailyTotals[day] = (dailyTotals[day]||0)+r.ENGLAND_WALES_DEMAND;
  });
  const highestDay = Object.keys(dailyTotals).reduce((a,b)=>dailyTotals[a]>dailyTotals[b]?a:b);

  document.getElementById("totalDemandCard").innerText = totalDemand + " MW";
  document.getElementById("percRenewableCard").innerText = percRenewable + " %";
  document.getElementById("highestDayCard").innerText = highestDay;
});
