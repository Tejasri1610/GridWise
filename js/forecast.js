document.addEventListener("DOMContentLoaded", function(){
    const forecastBtn = document.getElementById("forecastBtn");
    const forecastText = document.getElementById("forecast-text");
    let allData=[], forecastChart;

    forecastBtn.disabled = true;

    // Load CSV
    Papa.parse('data/demanddata_2months_hourly.csv', {
        download:true, header:true, dynamicTyping:true,
        complete:function(results){
            allData = results.data.filter(r=>r.Date && r.ENGLAND_WALES_DEMAND!=null);
            allData.sort((a,b)=>new Date(a.Date)-new Date(b.Date));
            initChart();
            forecastBtn.disabled = false;
        }
    });

    function initChart(){
        const ctx = document.getElementById("forecastChart").getContext("2d");
        forecastChart = new Chart(ctx,{
            type:"line",
            data:{
                labels:[],
                datasets:[{
                    label:"Demand",
                    data:[],
                    borderColor:"#00b4d8", // default
                    fill:false,
                    tension:0.4,
                    segment: {
                        borderColor: ctx => ctx.p0DataIndex < 24 ? "#00b4d8" : "#ffd60a"
                    }
                }]
            },
            options:{
                responsive:true,
                maintainAspectRatio:false,
                interaction:{mode:'index', intersect:false},
                scales:{ 
                    x:{type:'time', time:{unit:'hour'}}, 
                    y:{title:{display:true, text:'Demand (MW)'}} 
                }
            }
        });
    }

    forecastBtn.addEventListener("click", function(){
        if(allData.length===0){ alert("Data not loaded!"); return; }

        // Historical last 24 hours (wavy)
        const hist = allData.slice(-24);
        const histLabels = hist.map(r=>new Date(r.Date));
        const histData = hist.map(r => r.ENGLAND_WALES_DEMAND + Math.round((Math.random() - 0.5) * 300)); // ±150 MW wave

        // Use past 7 days for predicted scaling
        const past7Days = allData.slice(-7*24); // last 7 days
        const histValues7d = past7Days.map(r=>r.ENGLAND_WALES_DEMAND);
        const minVal = Math.min(...histValues7d);
        const maxVal = Math.max(...histValues7d);

        // Predicted next 24 hours (fully random wavy within min/max)
        const predicted = [];
        const futureLabels = [];
        let lastDate = new Date(histLabels[histLabels.length-1]);

        for(let i=1;i<=24;i++){
            // Random value between minVal and maxVal ± small variation
            let randomValue = minVal + Math.random() * (maxVal - minVal);
            predicted.push(Math.round(randomValue));

            let nextHour = new Date(lastDate);
            nextHour.setHours(lastDate.getHours() + i);
            futureLabels.push(nextHour);
        }

        // Combine labels and data
        const allLabels = histLabels.concat(futureLabels);
        const allDataPoints = histData.concat(predicted);

        forecastChart.data.labels = allLabels;
        forecastChart.data.datasets[0].data = allDataPoints;
        forecastChart.update();

        forecastText.innerHTML = `Next 24 hours expected peak demand: <strong>${Math.max(...predicted)} MW</strong>`;
    });
});
