let balance = Number(localStorage.getItem("balance")) || 0;
let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
let debts = JSON.parse(localStorage.getItem("debts")) || [];
let golds = JSON.parse(localStorage.getItem("golds")) || [];
let limit = Number(localStorage.getItem("limit")) || 0;
let selectedDate = "";
let chartInstance = null;

function setBalance(){
balance = Number(document.getElementById("balanceInput").value);
localStorage.setItem("balance", balance);
updateAll();
}

function createCalendar(){
const calendar = document.getElementById("calendar");
calendar.innerHTML = "";

const now = new Date();
const year = now.getFullYear();
const month = now.getMonth();
const daysInMonth = new Date(year, month + 1, 0).getDate();

for(let day=1; day<=daysInMonth; day++){
const div = document.createElement("div");
div.classList.add("day");

const dailyTotal = expenses
.filter(e => {
const d = new Date(e.date);
return d.getDate() === day && d.getMonth() === month;
})
.reduce((s,e)=>s+e.amount,0);

if(dailyTotal > 500) div.classList.add("high");
else if(dailyTotal > 0) div.classList.add("mid");
else div.classList.add("low");

div.innerText = day;
div.onclick = () => selectDate(year, month, day);
calendar.appendChild(div);
}
}

function selectDate(y,m,d){
selectedDate = `${y}-${String(m+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
document.getElementById("selectedDate").innerText = selectedDate;
}

function addExpense(){
if(!selectedDate){
alert("Lütfen takvimden gün seçin");
return;
}
const amount = Number(document.getElementById("expenseAmount").value);
if(amount<=0) return;

expenses.push({date:selectedDate, amount});
localStorage.setItem("expenses", JSON.stringify(expenses));
updateAll();
}

function addDebt(){
const name = document.getElementById("debtName").value;
const amount = Number(document.getElementById("debtAmount").value);
if(amount<=0) return;

debts.push({name, amount});
localStorage.setItem("debts", JSON.stringify(debts));
updateAll();
}

function addGold(){
const gram = Number(document.getElementById("goldGram").value);
const price = Number(document.getElementById("goldPrice").value);
if(gram<=0 || price<=0) return;

golds.push({gram, price, date:new Date().toISOString().slice(0,10)});
localStorage.setItem("golds", JSON.stringify(golds));
updateAll();
}

function setLimit(){
limit = Number(document.getElementById("limitInput").value);
localStorage.setItem("limit", limit);
}

function updateAll(){
const totalExpense = expenses.reduce((s,e)=>s+e.amount,0);
const totalDebt = debts.reduce((s,d)=>s+d.amount,0);
const totalGold = golds.reduce((s,g)=>s+g.gram,0);

document.getElementById("totalExpense").innerText = totalExpense;
document.getElementById("totalDebt").innerText = totalDebt;
document.getElementById("totalGold").innerText = totalGold;
document.getElementById("remaining").innerText =
balance - totalExpense - totalDebt;

if(limit>0 && totalExpense>limit){
alert("⚠️ Aylık harcama limitini aştın!");
limit = 0;
localStorage.setItem("limit",0);
}

drawChart(totalExpense, totalDebt, totalGold);
createCalendar();
}

function drawChart(exp, debt, gold){
const ctx = document.getElementById("chart");
if(chartInstance) chartInstance.destroy();

chartInstance = new Chart(ctx, {
type: "bar",
data: {
labels: ["Harcama", "Borç", "Altın (gr)"],
datasets: [{
data: [exp, debt, gold],
backgroundColor: ["#8b0000","#ff9800","#d4af37"]
}]
},
options:{responsive:true}
});
}

function exportCSV(){
let csv="Tarih,Harcama\n";
expenses.forEach(e=>csv+=`${e.date},${e.amount}\n`);
const blob=new Blob([csv],{type:"text/csv"});
const a=document.createElement("a");
a.href=URL.createObjectURL(blob);
a.download="harcamalar.csv";
a.click();
}

function exportPDF(){
const pdf = new jspdf.jsPDF();
pdf.text("Finans Raporu",20,20);
pdf.text(`Toplam Harcama: ${document.getElementById("totalExpense").innerText} TL`,20,40);
pdf.text(`Toplam Borç: ${document.getElementById("totalDebt").innerText} TL`,20,50);
pdf.text(`Kalan Para: ${document.getElementById("remaining").innerText} TL`,20,60);
pdf.save("finans-rapor.pdf");
}

const tips=[
"Bugün dışarıdan kahve almayarak tasarruf edebilirsin",
"İhtiyacın olmayan ürünü sepete ekleme",
"Küçük harcamalar büyük fark yaratır",
"Alışverişe listeyle çık"
];

document.getElementById("tip").innerText =
tips[Math.floor(Math.random()*tips.length)];

createCalendar();
updateAll();
