'use strict';
const $ = id => document.getElementById(id);
const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const seasons = ['Snowy hills','Winter dusk','Spring rain','Wildflowers','Meadow bloom','Summer lake','Golden sunshine','Warm evenings','Harvest fields','Autumn woods','Copper hills','Winter lights'];
const palettes = [
 ['#382052','#8060a6','#c5b5e2','#705697','#49306e','#e5dcf5'],
 ['#402456','#9474b6','#d8bde3','#79599c','#503070','#e6dc92'],
 ['#42265f','#9577bd','#d2c0eb','#8060a7','#503779','#dce775'],
 ['#492665','#a483ca','#e0cbed','#9270b8','#613985','#e4e897'],
 ['#4b2870','#ab89d0','#e5d2ee','#9876bc','#623d8b','#dce775'],
 ['#45266c','#9978c7','#e0cdec','#8868b2','#593783','#e5e99b'],
 ['#492674','#ab87d2','#ead4df','#9773b9','#633e8c','#e4e78c'],
 ['#45236a','#a17ac1','#e5c6df','#8d66a9','#58327d','#dce775'],
 ['#442660','#9473b0','#dfc1db','#8061a2','#523371','#e2dc83'],
 ['#44235b','#9970ac','#e2bdda','#805899','#53316d','#dce775'],
 ['#3d2458','#896bab','#cdb7df','#765997','#4c316c','#ded59d'],
 ['#35204f','#8063aa','#c6b5e5','#6f5295','#472e6b','#e7dcf5']
];
function key(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function parse(k){const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d,12)}
const defaults = [{id:'morning',icon:'🌅',name:'Morning shift'},{id:'day',icon:'☀️',name:'Day shift'},{id:'evening',icon:'🌆',name:'Evening shift'},{id:'night',icon:'🌙',name:'Night shift'},{id:'off',icon:'🌿',name:'Day off'}];
let data = {entries:[],shifts:defaults,holidays:true};
try {const saved=JSON.parse(localStorage.getItem('hearth-calendar-v1'));if(saved && Array.isArray(saved.entries) && Array.isArray(saved.shifts) && saved.shifts.length) data=saved;} catch(e){}
function persist(){try{localStorage.setItem('hearth-calendar-v1',JSON.stringify(data))}catch(e){alert('Your browser could not save changes. Check available storage.');}}
const now=new Date();let selected=key(now), view=new Date(now.getFullYear(),now.getMonth(),1), editing=null, draftShifts=[];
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
 $('landscape').innerHTML=`<svg viewBox="0 0 1200 240" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".7" stop-color="${mid}"/><stop offset="1" stop-color="${horizon}"/></linearGradient><linearGradient id="shade"><stop stop-color="#28143e" stop-opacity=".54"/><stop offset=".63" stop-color="#28143e" stop-opacity=".12"/><stop offset="1" stop-color="#28143e" stop-opacity="0"/></linearGradient></defs><path fill="url(#sky)" d="M0 0h1200v240H0z"/><circle class="sunGlow" cx="925" cy="64" r="33" fill="${snow}" opacity=".88"/><g class="cloudDrift" fill="${snow}" opacity=".3"><ellipse cx="620" cy="43" rx="70" ry="5"/><ellipse cx="1080" cy="83" rx="90" ry="5"/></g><path d="M0 150 L100 90 180 132 290 78 380 137 495 94 585 130 720 73 807 130 895 99 1000 134 1090 88 1200 118 V240H0Z" fill="${far}"/>${winter?`<path d="M675 94l45-21 44 28-43-12-19 15z M1050 108l40-20 54 16-53-8z" fill="${snow}" opacity=".8"/>`:''}<path d="M0 169 Q150 123 290 159 T560 156 Q690 125 800 160 T1030 150 Q1130 120 1200 146 V240H0Z" fill="${near}" opacity=".75"/>${trees}<path d="M0 194 Q180 173 340 196 T680 192 Q860 174 1000 195 T1200 185 V240H0Z" fill="${near}"/><g class="water" fill="none" stroke="${snow}" opacity=".38" stroke-width="2"><path d="M740 208h95m34 7h135m-42-16h78m42 25h84"/></g>${autumn?`<g fill="${snow}" opacity=".75"><circle cx="807" cy="179" r="5"/><circle cx="819" cy="174" r="6"/><circle cx="1080" cy="170" r="7"/></g>`:''}${particles}<path d="M0 0h1200v240H0z" fill="url(#shade)"/></svg>`;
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
function entryLabel(e){return e.type==='shift'?(seasonalSymbol(e.shift)||shiftFor(e.shift)?.icon||'◷'):'📝'}



let activeWeather='';
function updateWeather(month){
 const season=seasonFor(month);if(season===activeWeather)return;activeWeather=season;
 const layer=$('weatherLayer');layer.replaceChildren();layer.dataset.season=season;
 if(season==='summer'){
  const sun=document.createElement('div');sun.className='outsideSun';
  sun.innerHTML='<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><g stroke="#dfa637" stroke-width="3.5" stroke-linecap="round"><path d="M32 3v7m0 44v7M3 32h7m44 0h7M11 11l5 5m32 32 5 5M11 53l5-5m32-32 5-5"/></g><circle cx="32" cy="32" r="17" fill="#ffd36a" stroke="#e8ad39" stroke-width="2"/></svg>';
  layer.append(sun);return;
 }
 let seed=season==='winter'?47:season==='fall'?91:63;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const count=season==='winter'?55:season==='fall'?30:28;
 const glyphs=season==='fall'?['🍁','🍂','🍃']:['🌸','🌼','🌷'];
 for(let i=0;i<count;i++){
  const item=document.createElement('span');item.className='weatherItem';
  item.style.setProperty('--x',rand()*100+'%');item.style.setProperty('--duration',(season==='winter'?10+rand()*14:12+rand()*15)+'s');
  item.style.setProperty('--delay',(-rand()*28)+'s');item.style.setProperty('--still-y',rand()*100+'%');
  item.style.setProperty('--size',(season==='winter'?3+rand()*6:17+rand()*13)+'px');
  item.style.setProperty('--sway',(10+rand()*25)+'px');item.style.setProperty('--turn',(rand()>.5?1:-1)*(90+rand()*180)+'deg');
  const glyph=document.createElement('span');glyph.className='weatherGlyph';
  if(season!=='winter')glyph.textContent=glyphs[Math.floor(rand()*glyphs.length)];
  item.append(glyph);layer.append(item);
 }
}
const seasonSets={
 winter:[['snowflake','Snowflake','❄️'],['snowman','Snowman','☃️'],['evergreen','Evergreen','🌲'],['cocoa','Hot cocoa','☕'],['scarf','Scarf','🧣'],['mittens','Mittens','🧤']],
 spring:[['tulip','Tulip','🌷'],['rain','Spring rain','🌦️'],['butterfly','Butterfly','🦋'],['sprout','Sprout','🌱'],['blossom','Blossom','🌸'],['bee','Bumblebee','🐝']],
 summer:[['watermelon','Watermelon','🍉'],['shell','Seashell','🐚'],['sunshine','Sunshine','☀️'],['sunflower','Sunflower','🌻'],['icecream','Ice cream','🍦'],['beach','Beach','🏖️']],
 fall:[['pumpkin','Pumpkin','🎃'],['maple','Maple leaf','🍁'],['acorn','Acorn','🌰'],['mushroom','Mushroom','🍄'],['leaves','Falling leaves','🍂'],['fox','Fox','🦊']]
};
function seasonFor(month){return month===11||month<2?'winter':month<5?'spring':month<8?'summer':'fall'}
function seasonalSymbol(id){
 if(typeof id!=='string'||!id.startsWith('season:'))return '';
 return Object.values(seasonSets).flat().find(x=>x[0]===id.slice(7))?.[2]||'';
}
function seasonalChoices(date){
 const list=seasonSets[seasonFor(date.getMonth())].slice();
 let seed=Math.imul(date.getFullYear()*12+date.getMonth()+1,2654435761)>>>0;
 for(let i=list.length-1;i>0;i--){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const k=seed%(i+1);[list[i],list[k]]=[list[k],list[i]];
 }
 return list.slice(0,3);
}
function quickRender(){
 const date=parse(selected),box=$('quickButtons');box.replaceChildren();
 seasonalChoices(date).forEach(([id,name,icon])=>{
  const shift='season:'+id,b=document.createElement('button');b.type='button';b.className='quickShift';
  const art=document.createElement('span');art.className='quickArt';art.textContent=icon;art.setAttribute('aria-hidden','true');
  const label=document.createElement('span');label.textContent=name;b.append(art,label);
  b.setAttribute('aria-label','Add '+name+' to '+selected);
  b.onclick=()=>{
   if(data.entries.some(e=>e.date===selected&&e.type==='shift'&&e.shift===shift)){
    $('quickStatus').textContent=name+' is already on this date.';return;
   }
   data.entries.push({id:uid(),date:selected,type:'shift',shift,name,start:'',end:'',note:''});
   persist();render();$('quickStatus').textContent=name+' added to '+date.toLocaleDateString('en-US',{month:'long',day:'numeric'})+'.';
  };
  box.append(b);
 });
}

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
  const shifts=entries.filter(e=>e.type==='shift'),notes=entries.filter(e=>e.type==='note');
  shifts.slice(0,3).forEach(e=>{let s=document.createElement('span');s.textContent=entryLabel(e);marks.append(s)});
  if(shifts.length>3)marks.append('+');b.append(marks);
  notes.forEach(e=>{const title=document.createElement('span');title.className='cellNote';title.textContent=e.name;b.append(title)});
  b.setAttribute('aria-label',months[m]+' '+d+(hol.length?', '+hol.join(', '):'')+(notes.length?', Notes: '+notes.map(e=>e.name).join(', '):'')+(shifts.length?', '+shifts.length+' shifts':''));
  b.onclick=()=>{selected=k;render()};grid.append(b);
 }
 quickRender();renderDay();paintPhotos();updateWeather(m);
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
function openEditor(id=null){
 editing=id;const entry=data.entries.find(x=>x.id===id);
 const date=parse(entry?.date||selected);
 $('editorTitle').textContent=entry?'Edit entry':'Add entry';
 $('editorDate').textContent=date.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'});
 $('entryName').value=entry?.name||'';$('start').value=entry?.start||'';$('end').value=entry?.end||'';
 $('entryNote').value=entry?.note||'';$('delete').hidden=!entry;$('editor').showModal();
}
$('add').onclick=()=>openEditor();$('dayAdd').onclick=()=>openEditor();
$('entryForm').onsubmit=e=>{
 e.preventDefault();const name=$('entryName').value.trim();if(!name){$('entryName').focus();return}
 const previous=data.entries.find(x=>x.id===editing);
 const item={id:editing||uid(),date:previous?.date||selected,type:previous?.type||'note',shift:previous?.shift||'',name,start:$('start').value,end:$('end').value,note:$('entryNote').value.trim()};
 data.entries=data.entries.filter(x=>x.id!==item.id);data.entries.push(item);persist();selected=item.date;
 const d=parse(selected);view=new Date(d.getFullYear(),d.getMonth(),1);$('editor').close();render();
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
$('backup').onclick=async()=>{
 let photos;try{photos=await readPhotos()}catch(err){alert('Could not read photo storage for the backup.');return}
 const url=URL.createObjectURL(new Blob([JSON.stringify({...data,photos},null,2)],{type:'application/json'}));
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
  if(v.photos!==undefined&&(!Array.isArray(v.photos)||!v.photos.every(r=>r&&typeof r.id==='string'&&typeof r.data==='string'&&/^data:image\/(jpeg|png|webp);base64,/.test(r.data)&&((r.id==='schedule'&&r.kind==='schedule')||(r.id.startsWith('bunny-')&&r.kind==='bunny')))))throw Error();
  if(confirm('Restore this backup? It will replace the current calendar and any included photos on this device.')){
   if(v.photos!==undefined){await writePhotos(v.photos,[],true);photoRecords=await readPhotos()}
   const {photos,...calendar}=v;data=calendar;persist();render()
  }
 }catch(err){alert('This file is not a valid Hearth backup.')}
 finally{e.target.value=''}
};

let photoRecords=[],photoDbPromise;
function photoDB(){
 if(!photoDbPromise)photoDbPromise=new Promise((resolve,reject)=>{
  const req=indexedDB.open('hearth-photo-library',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('photos',{keyPath:'id'});
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
  req.onblocked=()=>reject(Error('Photo storage is busy.'));
 });
 return photoDbPromise;
}
async function readPhotos(){
 const db=await photoDB();return new Promise((resolve,reject)=>{
  const req=db.transaction('photos','readonly').objectStore('photos').getAll();
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
 });
}
async function writePhotos(items=[],remove=[],clear=false){
 const db=await photoDB();return new Promise((resolve,reject)=>{
  const tx=db.transaction('photos','readwrite'),store=tx.objectStore('photos');
  if(clear)store.clear();remove.forEach(id=>store.delete(id));items.forEach(item=>store.put(item));
  tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Photo storage failed.'));
 });
}
function paintPhotos(){
 const bg=photoRecords.find(r=>r.id==='schedule'),card=$('scheduleCard');
 card.classList.toggle('hasPhoto',!!bg);
 if(bg)card.style.setProperty('--schedule-photo','url("'+bg.data+'")');else card.style.removeProperty('--schedule-photo');
 const bunnies=[{data:'./icons/bunny-512.png'},...photoRecords.filter(r=>r.kind==='bunny')];
 let n=Math.imul(view.getFullYear()*12+view.getMonth(),0x45d9f3b);n^=n>>>16;n=Math.imul(n,0x45d9f3b);n^=n>>>16;
 $('bannerBunny').src=bunnies[(n>>>0)%bunnies.length].data;
}
function photoControls(){
 const bg=photoRecords.find(r=>r.id==='schedule'),preview=$('backgroundPreview');preview.replaceChildren();
 if(bg){const img=document.createElement('img');img.src=bg.data;img.alt='Current schedule background';preview.append(img)}
 $('removeBackground').hidden=!bg;
 const box=$('bunnyPreviews');box.replaceChildren();
 const original=document.createElement('div');original.className='photoThumb';
 const img=document.createElement('img');img.src='./icons/bunny-192.png';img.alt='Original bunny photo';original.append(img);box.append(original);
 photoRecords.filter(r=>r.kind==='bunny').forEach((r,i)=>{
  const el=document.createElement('div');el.className='photoThumb';const pic=document.createElement('img');pic.src=r.data;pic.alt='Bunny photo '+(i+1);
  const del=document.createElement('button');del.type='button';del.textContent='Remove';del.setAttribute('aria-label','Remove bunny photo '+(i+1));
  del.onclick=()=>changePhotos([], [r.id], 'Bunny photo removed.');el.append(pic,del);box.append(el);
 });
}
async function changePhotos(items,remove,message){
 try{await writePhotos(items,remove);photoRecords=await readPhotos();paintPhotos();photoControls();$('photoStatus').textContent=message}
 catch(err){$('photoStatus').textContent='Could not save photos. Check browser storage space and try again.'}
}
async function photoData(file,maxSize){
 const url=URL.createObjectURL(file);
 try{
  const img=new Image();img.src=url;await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject});
  const scale=Math.min(1,maxSize/Math.max(img.naturalWidth,img.naturalHeight));
  const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
  canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);return canvas.toDataURL('image/jpeg',.82);
 }finally{URL.revokeObjectURL(url)}
}
$('photoSettings').onclick=()=>{photoControls();$('photoStatus').textContent='';$('photoDialog').showModal()};
$('chooseBackground').onclick=()=>$('backgroundFile').click();
$('chooseBunnies').onclick=()=>$('bunnyFiles').click();
$('removeBackground').onclick=()=>changePhotos([],['schedule'],'Background removed.');
$('backgroundFile').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 try{$('photoStatus').textContent='Saving photo…';const data=await photoData(file,1600);await changePhotos([{id:'schedule',kind:'schedule',data}],[],'Schedule background saved.')}
 catch(err){$('photoStatus').textContent='This photo could not be opened.'}finally{e.target.value=''}
};
$('bunnyFiles').onchange=async e=>{
 const files=Array.from(e.target.files);if(!files.length)return;
 try{$('photoStatus').textContent='Saving photos…';const items=[];for(const file of files)items.push({id:'bunny-'+uid(),kind:'bunny',data:await photoData(file,960)});await changePhotos(items,[],items.length+' bunny photos added.')}
 catch(err){$('photoStatus').textContent='A photo could not be opened. Try selecting the other photos again.'}finally{e.target.value=''}
};
render();
readPhotos().then(rows=>{photoRecords=rows;paintPhotos()}).catch(()=>{});
if('serviceWorker' in navigator && location.protocol!=='file:') navigator.serviceWorker.register('./sw.js?v=10').catch(()=>{});
