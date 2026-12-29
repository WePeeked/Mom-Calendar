'use strict';
const $ = id => document.getElementById(id);
const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const seasons = ['Snowy hills','Winter dusk','Spring rain','Wildflowers','Meadow bloom','Summer lake','Golden sunshine','Warm evenings','Harvest fields','Autumn woods','Copper hills','Winter lights'];
const palettes = [
 ['#385b80','#86a9bc','#e1ebea','#7297a9','#456c83','#f4f5ed'],
 ['#524f80','#a18eb3','#e5bdce','#807ca1','#57597f','#f3e6e8'],
 ['#437b8b','#9dbebd','#e2d7bf','#709c96','#416f70','#e9e1bf'],
 ['#4e8292','#a7c7bc','#f0d6a8','#7da68b','#487f68','#e6b8bb'],
 ['#44867f','#a7c9a4','#f2d8a2','#79a477','#467a60','#e8c3ce'],
 ['#347e97','#8bbec4','#f1d3a0','#619fa8','#397b89','#f3d48c'],
 ['#45899c','#a7c6b1','#f6d69d','#80a77b','#507f61','#efb665'],
 ['#537e98','#c1a8a1','#f3c393','#9b9e79','#697c5d','#e8b978'],
 ['#817d91','#d2a68e','#f1c78c','#b49c6f','#887653','#dfad69'],
 ['#786d87','#c69a90','#f0bf8c','#b48b65','#835e50','#db9561'],
 ['#666882','#b49ca5','#e5c3ac','#a38b84','#765f62','#dfac7f'],
 ['#344f77','#8198ba','#d2d9e6','#6986a6','#405f81','#f2eee5']
];
function key(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function parse(k){const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d,12)}
const defaults = [{id:'morning',icon:'🌅',name:'Morning shift'},{id:'day',icon:'☀️',name:'Day shift'},{id:'evening',icon:'🌆',name:'Evening shift'},{id:'night',icon:'🌙',name:'Night shift'},{id:'off',icon:'🌿',name:'Day off'}];
let data = {entries:[],shifts:defaults,holidays:true};
try {const saved=JSON.parse(localStorage.getItem('hearth-calendar-v1'));if(saved && Array.isArray(saved.entries) && Array.isArray(saved.shifts) && saved.shifts.length) data=saved;} catch(e){}
function persist(){try{localStorage.setItem('hearth-calendar-v1',JSON.stringify(data))}catch(e){alert('Your browser could not save changes. Check available storage.');}}
const now=new Date();let selected=key(now), view=new Date(now.getFullYear(),now.getMonth(),1), editing=null, chosen='', draftShifts=[];
function landscape(m){
 const [sky,mid,horizon,far,near,snow]=palettes[m];
 const winter=[0,1,11].includes(m), autumn=[8,9,10].includes(m);
 let trees='';
 for(let i=0;i<44;i++){
  const x=i*29+((i*17)%19), y=177+Math.sin(i*1.7)*9, h=12+(i*13%25);
  trees+=`<path d="M${x} ${y-h} l${-h*.28} ${h*.58} h${h*.13} l${-h*.22} ${h*.42} h${h*.74} l${-h*.22} ${-h*.42} h${h*.13} Z" fill="${near}" opacity=".85"/>`;
 }
 let particles='';
 for(let i=0;i<(winter?42:20);i++){
  const x=370+(i*83%850),y=8+(i*47%166);
  particles+=`<circle class="particle" cx="${x}" cy="${y}" r="${winter?1+(i%3)*.6:1+(i%2)*.6}" fill="${snow}" opacity=".75" style="animation-delay:-${i%9}s"/>`;
 }
 $('landscape').innerHTML=`<svg viewBox="0 0 1200 240" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".7" stop-color="${mid}"/><stop offset="1" stop-color="${horizon}"/></linearGradient><linearGradient id="shade"><stop stop-color="#173730" stop-opacity=".54"/><stop offset=".63" stop-color="#173730" stop-opacity=".12"/><stop offset="1" stop-color="#173730" stop-opacity="0"/></linearGradient></defs><path fill="url(#sky)" d="M0 0h1200v240H0z"/><circle cx="925" cy="64" r="33" fill="${snow}" opacity=".88"/><g fill="${snow}" opacity=".3"><ellipse cx="620" cy="43" rx="70" ry="5"/><ellipse cx="1080" cy="83" rx="90" ry="5"/></g><path d="M0 150 L100 90 180 132 290 78 380 137 495 94 585 130 720 73 807 130 895 99 1000 134 1090 88 1200 118 V240H0Z" fill="${far}"/>${winter?`<path d="M675 94l45-21 44 28-43-12-19 15z M1050 108l40-20 54 16-53-8z" fill="${snow}" opacity=".8"/>`:''}<path d="M0 169 Q150 123 290 159 T560 156 Q690 125 800 160 T1030 150 Q1130 120 1200 146 V240H0Z" fill="${near}" opacity=".75"/>${trees}<path d="M0 194 Q180 173 340 196 T680 192 Q860 174 1000 195 T1200 185 V240H0Z" fill="${near}"/><g class="water" fill="none" stroke="${snow}" opacity=".38" stroke-width="2"><path d="M740 208h95m34 7h135m-42-16h78m42 25h84"/></g>${autumn?`<g fill="${snow}" opacity=".75"><circle cx="807" cy="179" r="5"/><circle cx="819" cy="174" r="6"/><circle cx="1080" cy="170" r="7"/></g>`:''}${particles}<path d="M0 0h1200v240H0z" fill="url(#shade)"/></svg>`;
}
function nth(y,m,weekday,n){return 1+(weekday-new Date(y,m,1).getDay()+7)%7+(n-1)*7}
function last(y,m,weekday){const d=new Date(y,m+1,0);return d.getDate()-(d.getDay()-weekday+7)%7}
function holidays(y){
 let map={};function add(m,d,name,year=y){const date=new Date(year,m,d,12);(map[key(date)]??=[]).push(name)}
 function fixed(m,d,name,year=y){const date=new Date(year,m,d,12);add(m,d,name,year);if(date.getDay()===6||date.getDay()===0){date.setDate(date.getDate()+(date.getDay()===6?-1:1));(map[key(date)]??=[]).push(name+' (observed)')}}
 fixed(0,1,"New Year’s Day");fixed(0,1,"New Year’s Day",y+1);
 add(0,nth(y,0,1,3),'Martin Luther King Jr. Day');add(1,nth(y,1,1,3),"Washington’s Birthday");add(4,last(y,4,1),'Memorial Day');fixed(5,19,'Juneteenth');fixed(6,4,'Independence Day');add(8,nth(y,8,1,1),'Labor Day');add(9,nth(y,9,1,2),'Columbus Day');fixed(10,11,'Veterans Day');add(10,nth(y,10,4,4),'Thanksgiving');fixed(11,25,'Christmas Day');
 return map;
}
function holidayList(k){return data.holidays?(holidays(parse(k).getFullYear())[k]||[]):[]}
function shiftFor(id){return data.shifts.find(s=>s.id===id)}
function entryLabel(e){return e.type==='shift'?(shiftFor(e.shift)?.icon||'◷'):'📝'}
function render(){
 const y=view.getFullYear(),m=view.getMonth();$('monthTitle').textContent=months[m]+' '+y;$('season').textContent='MONTHLY CALENDAR';$('monthSub').textContent=seasons[m];landscape(m);
 const grid=$('grid');grid.replaceChildren();const offset=new Date(y,m,1).getDay(),count=new Date(y,m+1,0).getDate();
 for(let i=0;i<offset;i++){let b=document.createElement('div');b.className='cell blank';grid.append(b)}
 for(let d=1;d<=count;d++){
  const k=key(new Date(y,m,d)), entries=data.entries.filter(e=>e.date===k), hol=holidayList(k);
  let b=document.createElement('button');b.className='cell'+(k===selected?' selected':'')+(k===key(now)?' isToday':'');b.setAttribute('aria-label',months[m]+' '+d+(hol.length?', '+hol.join(', '):'')+', '+entries.length+' entries');b.setAttribute('aria-pressed',String(k===selected));
  let num=document.createElement('span');num.className='num';num.textContent=d;b.append(num);
  let marks=document.createElement('span');marks.className='marks';
  if(hol.length){let dot=document.createElement('i');dot.className='holidayMark';marks.append(dot)}
  entries.slice(0,3).forEach(e=>{let s=document.createElement('span');s.textContent=entryLabel(e);marks.append(s)});
  if(entries.length>3)marks.append('+');b.append(marks);b.onclick=()=>{selected=k;render()};grid.append(b);
 }
 renderDay();
}
function renderDay(){
 const d=parse(selected);$('dayTitle').textContent=months[d.getMonth()]+' '+d.getDate();$('dayWeek').textContent=d.toLocaleDateString('en-US',{weekday:'long',year:'numeric'});
 const box=$('details');box.replaceChildren();let count=0;
 function item(title,sub,id){count++;let el=document.createElement('div');el.className='entry';let t=document.createElement('strong');t.textContent=title;el.append(t);if(sub){let p=document.createElement('p');p.textContent=sub;el.append(p)}if(id){let b=document.createElement('button');b.textContent='Edit entry';b.onclick=()=>openEditor(id);el.append(b)}box.append(el)}
 holidayList(selected).forEach(h=>item('◆ '+h,'Holiday'));
 data.entries.filter(e=>e.date===selected).sort((a,b)=>(a.start||'99').localeCompare(b.start||'99')).forEach(e=>item(entryLabel(e)+' '+e.name,[e.start&&formatTime(e.start),e.end&&formatTime(e.end)].filter(Boolean).join(' – ')+(e.note?'\n'+e.note:''),e.id));
 if(!count){let p=document.createElement('p');p.className='empty';p.textContent='Nothing planned yet.';box.append(p)}
}
function formatTime(t){const [h,m]=t.split(':').map(Number);return (h%12||12)+':'+String(m).padStart(2,'0')+' '+(h<12?'AM':'PM')}
function uid(){return globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2)}
function move(delta){view=new Date(view.getFullYear(),view.getMonth()+delta,1);selected=key(view);render()}
$('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1);
$('today').onclick=()=>{const n=new Date();selected=key(n);view=new Date(n.getFullYear(),n.getMonth(),1);render()};
function choices(){
 $('choices').replaceChildren();data.shifts.forEach(s=>{let b=document.createElement('button');b.type='button';b.className='choice'+(chosen===s.id?' active':'');b.textContent=s.icon+' '+s.name;b.setAttribute('aria-pressed',String(chosen===s.id));b.onclick=()=>{chosen=s.id;if(!$('entryName').value||data.shifts.some(x=>x.name===$('entryName').value))$('entryName').value=s.name;choices()};$('choices').append(b)});
}
function typeChange(){$('shiftChoices').hidden=$('entryType').value!=='shift';choices()}
function openEditor(id=null){
 editing=id;let e=data.entries.find(x=>x.id===id);$('editorTitle').textContent=e?'Edit entry':'Add entry';$('entryDate').value=e?.date||selected;$('entryType').value=e?.type||'shift';chosen=e?.shift||data.shifts[0].id;if(!shiftFor(chosen))chosen=data.shifts[0].id;
 $('entryName').value=e?.name||'';$('start').value=e?.start||'';$('end').value=e?.end||'';$('entryNote').value=e?.note||'';$('delete').hidden=!e;typeChange();$('editor').showModal();
}
$('entryType').onchange=typeChange;$('add').onclick=()=>openEditor();$('dayAdd').onclick=()=>openEditor();
$('entryForm').onsubmit=e=>{e.preventDefault();const name=$('entryName').value.trim();if(!name){$('entryName').focus();return}
 const item={id:editing||uid(),date:$('entryDate').value,type:$('entryType').value,shift:chosen,name,start:$('start').value,end:$('end').value,note:$('entryNote').value.trim()};
 data.entries=data.entries.filter(x=>x.id!==item.id);data.entries.push(item);persist();selected=item.date;const d=parse(selected);view=new Date(d.getFullYear(),d.getMonth(),1);$('editor').close();render();
};
$('delete').onclick=()=>{if(confirm('Delete this entry?')){data.entries=data.entries.filter(x=>x.id!==editing);persist();$('editor').close();render()}};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$(b.dataset.close).close());
function settingsRows(){
 const box=$('shiftSettings');box.replaceChildren();
 draftShifts.forEach((s,i)=>{let row=document.createElement('div');row.className='shiftRow';let icon=document.createElement('input');icon.value=s.icon;icon.maxLength=12;icon.setAttribute('aria-label','Shift icon');icon.required=true;icon.oninput=()=>s.icon=icon.value;let name=document.createElement('input');name.value=s.name;name.maxLength=40;name.required=true;name.setAttribute('aria-label','Shift name');name.oninput=()=>s.name=name.value;let del=document.createElement('button');del.type='button';del.textContent='×';del.setAttribute('aria-label','Remove shift type');del.disabled=draftShifts.length===1;del.onclick=()=>{draftShifts.splice(i,1);settingsRows()};row.append(icon,name,del);box.append(row)});
}
$('settings').onclick=()=>{draftShifts=data.shifts.map(s=>({...s}));$('showHolidays').checked=data.holidays;settingsRows();$('settingsDialog').showModal()};
$('newShift').onclick=()=>{draftShifts.push({id:uid(),icon:'⭐',name:''});settingsRows()};
$('settingsForm').onsubmit=e=>{e.preventDefault();data.shifts=draftShifts.map(s=>({...s,icon:s.icon.trim()||'⭐',name:s.name.trim()||'Shift'}));data.holidays=$('showHolidays').checked;persist();$('settingsDialog').close();render()};
$('backup').onclick=()=>{
 const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download='hearth-backup-'+key(new Date())+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
$('restore').onclick=()=>$('backupFile').click();
$('backupFile').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 try{
  const v=JSON.parse(await file.text());
  if(!Array.isArray(v.entries)||!Array.isArray(v.shifts)||!v.shifts.length||typeof v.holidays!=='boolean'||
   !v.shifts.every(s=>s&&typeof s.id==='string'&&typeof s.icon==='string'&&typeof s.name==='string')||
   !v.entries.every(a=>a&&typeof a.id==='string'&&typeof a.name==='string'&&typeof a.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(a.date)&&['shift','note'].includes(a.type)&&['start','end','note'].every(k=>typeof a[k]==='string')))throw Error();
  if(confirm('Restore this backup? It will replace the current calendar on this device.')){data=v;persist();render()}
 }catch(err){alert('This file is not a valid Hearth backup.')}
 finally{e.target.value=''}
};
render();
if('serviceWorker' in navigator && location.protocol!=='file:') navigator.serviceWorker.register('./sw.js').catch(()=>{});
