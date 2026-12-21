// Illustrative dashboard covers for the three example projects.
function dashboard(type) {
  const sales=type==='Sales', churn=type==='Churn';
  const colors = sales ? ['#c6ddff','#2762f7','#8aafff','#16c3bd'] : churn ?
    ['#e3dcff','#7852ec','#baa8fb','#ff9b65'] : ['#c2eee7','#009688','#69d0bc','#ffc14d'];
  const [bg,accent,light,alt]=colors;
  const heading=sales?'Sales Overview':churn?'Customer Retention':'Delivery Overview';
  const stats=sales?[['Total Sales','$2.30M'],['Profit','$286K'],['Orders','5,009']]:
    churn?[['Customers','7,043'],['Churn rate','26.5%'],['Avg. tenure','32 mo']]:
    [['Deliveries','12,490'],['On time','91.8%'],['Avg. time','32 min']];
  const panel=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="white" stroke="#e6ecf4"/>`;
  const label=(x,y,s,size=8,fill='#182641',weight=700)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="${weight}">${s}</text>`;
  const data=[32,21,22,34,44,38,29,39,54,64,53,51,59,47,51,72,65,74,81];
  const line=data.map((d,i)=>[75+10.7*i,220-d*.84].join(',')).join(' ');
  return `<svg class="dashboard" aria-hidden="true" viewBox="0 0 420 236" font-family="Arial,sans-serif">
    <rect width="420" height="236" fill="${bg}"/>
    <path d="M-50 150 154-70M310 300 500 80" stroke="#fff" stroke-opacity=".18" stroke-width="100"/>
    <g class="report">
      <rect x="26" y="26" width="368" height="245" rx="10" fill="#f7f9fd"/>
      <path fill="${accent}" d="M36 26H54V250H26V36Q26 26 36 26Z"/>
      <path stroke="white" stroke-width="3" d="M35 49v-6m5 6V40m5 9V37"/>
      ${[0,1,2,3,4].map(i=>`<rect x="36" y="${72+i*24}" width="8" height="8" rx="2" fill="white" opacity="${i?.45:1}"/>`).join('')}
      ${label(66,51,heading,13)}
      ${panel(324,38,58,16)}${label(331,49,'All regions  ▾',7)}
      ${stats.map(([s,n],i)=>`<g transform="translate(${66+i*108},65)">
        ${panel(0,0,100,45)}${label(9,15,s,7,'#77849b')}${label(9,34,n,14)}
        <polyline points="60,33 65,29 70,32 75,24 82,27 88,19 93,20" stroke="${i===1?alt:accent}" fill="none" stroke-width="1.8"/>
      </g>`).join('')}
      ${panel(66,118,212,112)}${label(76,135,sales?'Revenue trend':churn?'Churn by tenure':'Orders by hour',9)}
      ${[151,167,183,199,215].map(y=>`<path stroke="#e2e9f1" stroke-dasharray="2 2" d="M75 ${y}h194"/>`).join('')}
      ${sales?`<polygon points="75,215 ${line} 268,215" fill="${accent}" opacity=".12"/><polyline points="${line}" fill="none" stroke="${accent}" stroke-width="2.5" stroke-linejoin="round"/><path d="M75 210l25-10 20 2 20-13 22 8 22-15 18 5 27-15 18 9 21-6" stroke="${alt}" stroke-width="2" fill="none"/>`:
        (churn?[82,65,62,45,47,36,30,28,25,20,18,15]:[16,22,35,54,69,48,41,36,54,75,65,39]).map((d,i)=>`<rect x="${79+i*16}" y="${215-d*.8}" width="10" height="${d*.8}" rx="2" fill="${i%3?accent:light}"/>`).join('')}
      ${panel(286,118,96,112)}${label(296,135,sales?'Sales by region':churn?'Contract type':'Order status',9)}
      <g fill="none" stroke-width="12" transform="rotate(-90 334 182)">
        <circle cx="334" cy="182" r="27" stroke="${light}"/>
        <circle cx="334" cy="182" r="27" stroke="${accent}" stroke-dasharray="95 180"/>
        <circle cx="334" cy="182" r="27" stroke="${alt}" stroke-dasharray="36 180" stroke-dashoffset="-96"/>
      </g>
    </g></svg>`;
}
