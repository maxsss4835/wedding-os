const $=x=>document.getElementById(x),KEY="wedding-os-v1";
let db={season:2027,bookings:[]},current=null,month=new Date(2027,0,1);
const PACKAGES={
 "Мить":{hours:"до 6 годин",crew:"1 оператор",items:["Весільний кліп","Авторський фільм до 7 хв"],price:900},
 "Історія":{hours:"до 10 годин",crew:"2 оператори",items:["Весільний кліп","Авторський фільм 10–12 хв","Репортаж церемонії","Тости й привітання"],price:1300,reportage:true},
 "День":{hours:"до 12 годин",crew:"2 оператори",items:["Весільний кліп","Авторський фільм 10–15 хв","Репортаж церемонії","Тости й привітання"],price:1600,reportage:true,locationNote:"Доступний для весіль за межами Києва й області."},
 "Назавжди":{hours:"до 12 годин",crew:"2 оператори",items:["Весільний кліп","Авторський фільм 10–15 хв","Хронологічний фільм 60–90 хв","3 Reels для Instagram"],price:2000,locationNote:"Доступний для весіль за межами Києва й області."}
};
const money=n=>new Intl.NumberFormat("uk-UA",{style:"currency",currency:"UAH",maximumFractionDigits:0}).format(+n||0),
 dateUA=s=>s?new Date(s+"T12:00:00").toLocaleDateString("uk-UA",{day:"2-digit",month:"2-digit",year:"numeric"}):"",
 esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const active=()=>db.bookings.filter(b=>b.status!=="cancelled"&&+String(b.date||"").slice(0,4)===+db.season),
 future=()=>active().filter(b=>b.date>=new Date().toISOString().slice(0,10)).sort((a,b)=>a.date.localeCompare(b.date));
function save(){localStorage.setItem(KEY,JSON.stringify(db));render()}
function go(id){document.querySelectorAll(".view").forEach(x=>x.classList.toggle("active",x.id===id));document.querySelectorAll("nav button").forEach(x=>x.classList.toggle("active",x.dataset.go===id));if(id==="calendar")calendar()}
document.querySelectorAll("[data-go]").forEach(x=>x.onclick=()=>go(x.dataset.go));

function updatePackageInfo(){
 const name=$("pack").value,p=PACKAGES[name],isOther=name==="Інше";
 $("hoursWrap").classList.toggle("show",isOther);
 $("hours").required=isOther;
 $("reportageWrap").classList.toggle("show",!!p?.reportage);
 if(!p?.reportage)$("reportage3").checked=false;
 if(isOther){$("packageInfo").innerHTML='<div class="pkg-name">Індивідуальний пакет</div><div class="pkg-desc">Вкажи погоджену тривалість зйомки та склад послуг у нотатках.</div>';return}
 if(!p)return;
 const items=p.items.map(x=>`<div>• ${esc(x)}</div>`).join("");
 const usd=p.price+($("reportage3").checked?200:0);
 $("packageInfo").innerHTML=`<div class="pkg-name">${esc(name)} · ${esc(p.hours)} · ${esc(p.crew)}</div><div class="pkg-desc">${items}${p.locationNote?`<div style="margin-top:6px">${esc(p.locationNote)}</div>`:""}</div><div class="pkg-price">Орієнтир за прайсом: $${usd.toLocaleString("en-US")}${$("reportage3").checked?" (з 3 репортажами)":""}</div>`;
}
$("pack").addEventListener("change",updatePackageInfo);
$("reportage3").addEventListener("change",updatePackageInfo);

function openForm(b){
 $("form").reset();$("id").value=b?.id||"";$("formTitle").textContent=b?"Редагувати весілля":"Нове весілля";
 for(const k of ["couple","date","location","price","deposit","phone","notes"])$(k).value=b?.[k]??"";
 $("pack").value=PACKAGES[b?.package]?b.package:(b?.package||"Мить");
 $("hours").value=b?.hours??"";
 $("reportage3").checked=!!b?.reportage3;
 updatePackageInfo();
 $("formDlg").showModal();
}
$("quickAdd").onclick=$("addList").onclick=()=>openForm();
$("closeForm").onclick=()=>$("formDlg").close();$("closeDetail").onclick=()=>$("detail").close();
$("form").onsubmit=e=>{
 e.preventDefault();
 let packageName=$("pack").value;
 let id=$("id").value;
 let b={id:id||String(Date.now()),couple:$("couple").value.trim(),date:$("date").value,location:$("location").value.trim(),package:packageName,
 price:+$("price").value||0,deposit:+$("deposit").value||0,phone:$("phone").value.trim(),notes:$("notes").value.trim(),
 hours:packageName==="Інше"?(+$("hours").value||0):null,reportage3:$("reportage3").checked,status:"confirmed"};
 if(id){let i=db.bookings.findIndex(x=>x.id===id);if(i>=0)db.bookings[i]=b}else db.bookings.push(b);
 $("formDlg").close();save()
};
function card(b){return `<div class="booking" data-id="${esc(b.id)}"><div><b>${esc(b.couple)}</b><small>${dateUA(b.date)} · ${esc(b.location||"Локація не вказана")}</small></div><span class="tag">${esc(b.package)}${b.package==="Інше"&&b.hours?` · ${b.hours} год`:""}</span></div>`}
function detail(id){
 current=id;let b=db.bookings.find(x=>x.id===id);if(!b)return;
 const p=PACKAGES[b.package];
 $("detailTitle").textContent=b.couple;
 $("detailBody").innerHTML=`<div class="panel"><p>${dateUA(b.date)} · ${esc(b.location)}</p><p>Пакет: <b>${esc(b.package)}</b>${b.package==="Інше"&&b.hours?` · ${b.hours} год`:p?` · ${p.hours}`:""}</p>${b.reportage3?'<p>Додатково: 3 репортажі</p>':""}<p>Вартість: <b>${money(b.price)}</b></p><p>Аванс: <b>${money(b.deposit)}</b></p><p>Залишок: <b class="gold">${money(Math.max(0,b.price-b.deposit))}</b></p><p>Контакт: ${esc(b.phone||"—")}</p><p>Нотатки: ${esc(b.notes||"—")}</p></div>`;
 $("detail").showModal()
}
$("edit").onclick=()=>{let b=db.bookings.find(x=>x.id===current);$("detail").close();openForm(b)};
$("del").onclick=()=>{if(confirm("Видалити замовлення?")){db.bookings=db.bookings.filter(x=>x.id!==current);$("detail").close();save()}};
function bindCards(){document.querySelectorAll(".booking[data-id]").forEach(x=>x.onclick=()=>detail(x.dataset.id))}
function render(){
 let a=active(),u=future(),rev=a.reduce((s,b)=>s+b.price,0),paid=a.reduce((s,b)=>s+b.deposit,0);
 $("seasonLabel").textContent=db.season+" SEASON";$("seasonInput").value=db.season;
 $("count").textContent=a.length;$("revenue").textContent=money(rev);$("paid").textContent=money(paid);$("balance").textContent=money(Math.max(0,rev-paid));
 $("fRevenue").textContent=money(rev);$("fPaid").textContent=money(paid);$("fBalance").textContent=money(Math.max(0,rev-paid));
 let n=u[0];
 $("nextHero").innerHTML=n?`<div class="eyebrow">НАСТУПНЕ ВЕСІЛЛЯ</div><h2>${esc(n.couple)}</h2><p>${dateUA(n.date)} · ${esc(n.location||"Локація не вказана")}</p><p class="gold" style="margin-top:15px">${Math.max(0,Math.ceil((new Date(n.date+"T12:00:00")-new Date(new Date().toDateString()))/86400000))} днів до події</p>`:`<div class="eyebrow">НАСТУПНЕ ВЕСІЛЛЯ</div><h2>Поки немає замовлень</h2><p>Додай перше весілля, щоб почати вести сезон.</p>`;
 $("upcoming").innerHTML=u.slice(0,3).map(card).join("")||'<div class="empty">Майбутніх весіль поки немає.</div>';
 let q=$("search").value.toLowerCase();
 $("all").innerHTML=db.bookings.filter(b=>(b.couple+" "+b.location).toLowerCase().includes(q)).sort((x,y)=>x.date.localeCompare(y.date)).map(card).join("")||'<div class="empty">Замовлень не знайдено.</div>';
 $("financeList").innerHTML=a.map(b=>`<div class="booking"><div><b>${esc(b.couple)}</b><small>${money(b.deposit)} отримано з ${money(b.price)}</small></div><b class="gold">${money(Math.max(0,b.price-b.deposit))}</b></div>`).join("")||'<div class="empty">Фінансових даних поки немає.</div>';
 bindCards()
}
$("search").oninput=render;
function calendar(){
 let y=month.getFullYear(),m=month.getMonth(),offset=(new Date(y,m,1).getDay()+6)%7,days=new Date(y,m+1,0).getDate(),
 booked=new Set(db.bookings.filter(b=>b.status!=="cancelled").map(b=>b.date)),
 h=["Пн","Вт","Ср","Чт","Пт","Сб","Нд"].map(x=>`<div class="dayname">${x}</div>`).join("");
 $("monthTitle").textContent=new Date(y,m,1).toLocaleDateString("uk-UA",{month:"long",year:"numeric"});
 for(let i=0;i<offset;i++)h+="<div></div>";
 for(let d=1;d<=days;d++){let s=`${y}-${String(m+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;h+=`<div class="day ${booked.has(s)?"booked":""} ${s===new Date().toISOString().slice(0,10)?"today":""}">${d}</div>`}
 $("cal").innerHTML=h
}
$("prev").onclick=()=>{month.setMonth(month.getMonth()-1);calendar()};
$("next").onclick=()=>{month.setMonth(month.getMonth()+1);calendar()};
$("saveSeason").onclick=()=>{db.season=+$("seasonInput").value||2027;save()};
$("export").onclick=()=>{let a=document.createElement("a"),u=URL.createObjectURL(new Blob([JSON.stringify(db,null,2)],{type:"application/json"}));a.href=u;a.download="WeddingOS-backup.json";a.click();URL.revokeObjectURL(u)};
$("import").onclick=()=>$("file").click();
$("file").onchange=async e=>{try{let x=JSON.parse(await e.target.files[0].text());if(!Array.isArray(x.bookings))throw 0;db=x;save();alert("Імпортовано")}catch(_){alert("Помилка файлу")}};
if("serviceWorker"in navigator)addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
try{let x=JSON.parse(localStorage.getItem(KEY));if(x?.bookings)db=x}catch(e){}
render();
