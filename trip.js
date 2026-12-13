'use strict';
const $ = s => document.querySelector(s);
const axes = ['Width','Height','Length'];
const blank = () => ({route:'',carrier:'',before:'',after:'',confirmed:false});
const examples = [
  {...Routes.describe('MEL','SYD'),carrier:'Qantas',before:'A330',after:'A330',domestic:true,confirmed:true},
  {...Routes.describe('SYD','CBR'),carrier:'Qantas',before:'Dash 8',after:'B737',domestic:true,confirmed:true}
];
let legs=[],selected=0,demo=false,editing,personal;
const fields = $('#edit').elements;
const inputs = axes.map((axis,i) => {
  const label = document.createElement('label');
  label.innerHTML = axis+' <span>cm</span><input inputmode="decimal" autocomplete="off" maxlength="9">';
  $('#dims').append(label);
  const input = label.querySelector('input');
  input.value = '';
  input.oninput = render;
  return input;
});
const dims = () => inputs.map(i=>i.value);
const airlineLimits = new WeakMap();
const maxima = [...document.querySelectorAll('#manual input')];
for(const input of maxima) input.oninput=()=>{
  airlineLimits.set(legs[selected],maxima.map(field=>field.value));
  render();
};
const fmt = m => m === null ? '—' : (m>0?'+':'')+m;
const labels={new:'New conflict',persistent:'Still over',resolved:'Cleared',unchanged:'No change',within:'Within both',unknown:'Unknown'};
function summary({old,current},changes){
  if(current.status==='unknown') return 'Confirm details';
  if(!old.limits[0]) return (current.status==='over'?'Over now':'Within now')+' · Change unknown';
  const tags=['new','persistent','resolved'].filter(key=>changes.includes(key));
  if(tags.length) return tags.map(key=>labels[key]).join(' + ');
  return 'Within limits';
}
function inspect(values,leg){
  const result=Gate.check(values,leg,airlineLimits.get(leg));
  const changes=Gate.changes(values,leg);
  const rank=changes.includes('new')?0:result.current.status==='over'?1:
    changes.includes('unknown')?2:leg.before!==leg.after?3:4;
  return {result,changes,rank};
}
function pending(leg){
  if(airlineLimits.get(leg)?.some(Boolean)) return 'Airline limits entered · Check transport approval';
  if(leg.scope==='international') return 'Outside domestic scope';
  if(!leg.carrier && !leg.after) return 'Find operator and current aircraft';
  if(!leg.carrier) return 'Find operating carrier';
  if(leg.carrier==='Other') return 'Ask operator for limits';
  if(!leg.after) return 'Find current aircraft';
  if(leg.restored) return 'Recheck saved flight rules';
  if(!leg.confirmed) return 'Verify applicable rules';
  if(!leg.before) return 'Original aircraft unknown';
  return 'Complete measurements';
}
function render(){
  const values = dims(), size = Gate.measurements(values);
  const errors = axes.filter((_,i)=>size[i]===null);
  const empty=legs.length===0;
  for(const id of ['#flights','#result','#priority','#overview']) $(id).hidden=empty;
  $('#welcome').hidden=!empty;
  $('#clear').hidden=demo||(empty&&!values.some(Boolean));
  $('#mode').textContent=demo?'Back to my trip':'Try an example';
  $('[data-open=files]').textContent=empty?'Open saved trip':'Save or open a trip';
  $('#download').disabled=demo||empty||errors.length>0;
  $('#saveHint').textContent=demo?'Go back to your own trip to save it.':empty?'Add a flight to save a trip.':errors.length?'Complete all three measurements to save.':'';
  const invalid=values.some((value,i)=>value.trim() && size[i]===null);
  $('#error').className=invalid?'':'hint';
  $('#error').textContent = errors.length && (!empty||values.some(Boolean)) ? (invalid?'Enter a positive number for ':'Still needed: ')+errors.join(', ')+'.' : '';
  inputs.forEach((el,i)=>el.setAttribute('aria-invalid',size[i]===null && !!el.value));
  $('#list').replaceChildren();
  if(empty) return;
  $('#context').textContent = demo ? 'Simulated trip. Changes here only affect the example.' : 'Select a flight to compare its limits.';
  $('#add').hidden = !legs[0].route;
  $('#prepare').disabled = !legs[selected].route;
  const checks=legs.map(leg=>inspect(values,leg));
  const queue=$('#queue');
  queue.replaceChildren();
  const priority=checks.map((item,i)=>({...item,i,review:pending(legs[i])==='Recheck saved flight rules'}))
    .sort((a,b)=>a.rank-b.rank || Number(a.review)-Number(b.review));
  for(const {rank,i,result,changes} of priority){
    if(rank===4) continue;
    const jump=document.createElement('button');
    const over=axes.flatMap((axis,j)=>{
      if(!(result.current.margins[j]<0)) return [];
      const label=changes[j]==='unknown'?'Over now':labels[changes[j]];
      return [axis+' · '+label+' ('+(-result.current.margins[j])+' cm)'];
    });
    const task=over.length?over.join(' / '):rank===2?pending(legs[i]):'Reconfirm changed aircraft';
    jump.textContent=legs[i].route+' · '+task+' →';
    jump.onclick=()=>legs[i].restored && legs[i].carrier && legs[i].after && legs[i].carrier!=='Other'
      ?openEditor(i):$('#list').children[i].firstElementChild.click();
    queue.append(jump);
  }
  if(!queue.children.length) queue.textContent='No dimensional conflicts found. Confirm all arrangements with the operator.';
  legs.forEach((leg,i)=>{
    const {result,changes}=checks[i];
    const row = document.createElement('div');
    row.className = 'flight'+(i===selected?' active':'');
    const choose = document.createElement('button'), edit = document.createElement('button');
    choose.setAttribute('aria-pressed',i===selected);
    choose.textContent = (i+1)+'  ·  '+(leg.route || 'Add flight details');
    const sub = document.createElement('small');
    sub.textContent = (leg.before||'Unknown')+' → '+(leg.after||'Unknown')+' · '+(result.current.status==='unknown'?pending(leg):summary(result,changes));
    if(result.current.status==='over') sub.className='bad';
    choose.append(sub);
    choose.onclick = ()=>{
      if(!leg.route) return openEditor(i);
      selected=i;
      render();
      $('#result').focus();
    };
    edit.textContent = 'Edit';
    edit.setAttribute('aria-label','Edit flight '+(i+1)+' '+leg.route);
    edit.onclick = ()=>openEditor(i);
    row.append(choose,edit);
    $('#list').append(row);
  });
  const leg=legs[selected], {result,changes}=checks[selected];
  $('#flightTitle').textContent=(demo?'Example · ':'')+'Flight '+(selected+1)+' · '+leg.route;
  const {old,current} = result;
  const conflicts = current.margins.map((m,i)=>m<0 ? -m+' cm over '+axes[i].toLowerCase()+' limit':'').filter(Boolean);
  const notice = $('#notice');
  notice.className = current.status==='within' && !old.limits[0] ? 'unknown' : current.status;
  const title = document.createElement('strong');
  title.textContent = conflicts.join(' · ');
  const reason = leg.scope==='international' ? 'International flight outside this table’s scope. Ask the operator for limits.' :
    !leg.confirmed ? pending(leg)+'. Use Edit to update the flight.' :
    !current.limits[0] ? 'Check the operator, aircraft and applicable limits.' :
    current.margins.includes(null) ? 'Some measurements are missing or invalid.' :
    old.status==='unknown' ? 'Original comparison unavailable.' :
    current.status==='over' ? 'Reconfirm transport with the operator.' :
    current.margins.includes(0) ? 'At a limit exactly. Confirm with the operator.' : 'Confirm transport with the operator.';
  const manual=!leg.confirmed;
  $('#manual').hidden=!manual;
  maxima.forEach((field,i)=>{
    const value=airlineLimits.get(leg)?.[i]||'';
    if(field.value!==value) field.value=value;
  });
  const custom=manual && current.limits.some(Boolean);
  const answer=document.createElement('p');
  answer.textContent=leg.carrier==='Qantas' && leg.domestic
    ? 'Qantas carries powered wheelchairs in the hold. Confirm battery approval, weight and assistance to your seat.'
    : 'Confirm cabin or hold arrangements, battery approval, weight and help to your seat with the operating airline.';
  if(current.status==='over') title.textContent='Chair exceeds limits · '+title.textContent;
  else if(current.status==='within') title.textContent='Chair fits the size limits · Transport still needs approval';
  else title.textContent='Can my chair travel? Confirmation needed';
  $('#overview').textContent=(demo?'Example · ':'')+'Flight '+(selected+1)+' · '+title.textContent+' ↓';
  const detail=custom?'Using the limits you entered for this flight.'+(current.margins.includes(null)?' Complete all dimensions for a full check.':''):
    leg.scope==='international'?'This international route has no verified limits here. The aircraft model alone cannot establish acceptance.':
    summary(result,changes)+'. '+reason;
  notice.replaceChildren(title,detail,answer);
  $('#numbers').hidden=$('#numbers + p').hidden=manual;
  $('#diagram').hidden=manual && !(current.limits[0] && current.limits[1] && size[0] && size[1]);
  const scale = Math.min(1.45,190/Math.max(size[1],old.limits[1],current.limits[1],1),185/Math.max(size[0],old.limits[0],current.limits[0],1));
  const longest=Math.max(1,size[2],old.limits[2],current.limits[2]);
  $('#diagram').innerHTML = manual ? drawing('Current',leg.after,current,size,scale,longest) :
    drawing('Before',leg.before,old,size,scale,longest)+drawing('After',leg.after,current,size,scale,longest);
  const cell=(r,i)=>'<td>'+(r.limits[i]??'—')+' <b class="'+(r.margins[i]<0?'bad':r.margins[i]===null?'':'good')+'">'+fmt(r.margins[i])+'</b></td>';
  const header=(side,model)=>'<th scope="col">'+side+'<br>'+(Object.hasOwn(Gate.models,model)?model:'Unknown')+'</th>';
  $('#numbers').innerHTML='<table aria-label="Centimetres. Each aircraft column gives the limit then signed margin."><thead><tr><th>cm</th><th>Chair</th>'+header('Before',leg.before)+header('After',leg.after)+'<th>Change</th></tr></thead><tbody>'+
    axes.map((axis,i)=>'<tr><th scope="row">'+axis+'</th><td>'+ (size[i]??'—')+'</td>'+cell(old,i)+cell(current,i)+'<td class="'+changes[i]+'">'+labels[changes[i]]+'</td></tr>').join('')+'</tbody></table>';
  const options=$('#options');
  options.replaceChildren();
  options.hidden=manual||current.status!=='over'||current.margins.includes(null);
  if(!options.hidden){
    const models=Gate.alternatives(values,leg);
    const heading=document.createElement('strong');
    heading.textContent=models.length?'Aircraft to ask about':'Ask about other arrangements';
    options.append(heading,models.length
      ? models.join(', ')+' meet all three size limits in this table. Check route availability and carriage with the operator.'
      : 'None of the six aircraft in this table meets all three measurements.');
  }
}
function drawing(side,model,result,size,s,longest){
  const [W,H] = result.limits.map(x=>x*s), [w,h] = size.map(x=>x*s);
  const label = '<figure>'+side+' · '+(Object.hasOwn(Gate.models,model)?model:'Unknown');
  const margin=result.margins[2];
  const length=margin===null?'<small>Length unknown</small>':
    '<div class="length"><span style="width:'+100*Math.min(size[2],result.limits[2])/longest+'%"></span>'+
    (margin<0?'<i style="width:'+(-100*margin/longest)+'%"></i>':'')+
    '<b style="left:'+100*result.limits[2]/longest+'%"></b></div>'+
    '<small class="'+(margin<0?'bad':'')+'">Length · '+(margin<0?-margin+' cm over':margin===0?'At limit':margin+' cm spare')+'</small>';
  if(!W||!w||!h) return label+'<p>Width or height unavailable</p>'+length+'</figure>';
  const x=157-W/2, y=205-H;
  const hatch=(a,b,c,d)=>'<rect class="excess" x="'+a+'" y="'+b+'" width="'+c+'" height="'+d+'" fill="url(#'+side+')" stroke="#c43315"/>';
  return label+`<svg viewBox="0 0 320 238" fill="none" stroke="#1047cf" stroke-width="1.6">
    <defs><pattern id="${side}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
    <rect width="7" height="7" fill="#ffe1cc" opacity=".35" stroke="none"/><path d="M1 0V7" stroke="#dd3916"/></pattern></defs>
    <rect x="${x}" y="${y}" width="${W}" height="${H}" fill="#e5efff" fill-opacity=".63" stroke-width="2"/>
    <path d="M${x+W+7} ${y}h12m-6 0V205m-6 0h12M${x} 212v12m0-6h${W}m0-6v12"/>
    <g stroke="none" fill="#123d9e" font-size="16" text-anchor="middle"><text x="${x+W+38}" y="${205-H/2+5}">${result.limits[1]}</text><text x="157" y="235">${result.limits[0]} cm</text></g>
    <svg x="${157-w/2}" y="${205-h}" width="${w}" height="${h}" viewBox="0 0 100 140" preserveAspectRatio="none" fill="white" stroke-linejoin="round" stroke-width="1.8">
    <path d="M43 16v17h14V16M14 78h72v42H14z" fill="#bcd6ff"/>
    <rect x="33" y="1" width="34" height="20" rx="6"/>
    <path d="M20 82l3-46q0-11 10-11h34q10 0 10 11l3 46z"/>
    <path d="M24 38q11 9 10 40m42-40Q65 47 66 78M9 61v32h82V61" fill="none"/>
    <rect x="14" y="77" width="72" height="17" rx="6"/>
    <path d="M3 56h14v8H3zM83 56h14v8H83zM10 56V45m-3 0h6v4H7zM32 95v23h36V95M27 118h46v7H27z"/>
    <g fill="#c2dbff"><rect x="1" y="98" width="13" height="41" rx="4"/><rect x="86" y="98" width="13" height="41" rx="4"/></g>
    <path d="M7 100v37m86 0v-37M21 102v9m58-9v9" stroke-dasharray="2 2"/></svg>
    ${h>H?hatch(157-w/2,205-h,w,h-H):''}
    ${w>W?hatch(157-w/2,205-Math.min(h,H),(w-W)/2,Math.min(h,H))+hatch(x+W,205-Math.min(h,H),(w-W)/2,Math.min(h,H)):''}
    </svg>${length}</figure>`;
}
for(const field of [fields.before,fields.after]){
  field.add(new Option('Unknown / other',''));
  for(const model of Object.keys(Gate.models)){
    const name=model==='Dash 8'?model:(model.startsWith('A')?'Airbus ':'Boeing ')+model.slice(1);
    field.add(new Option(name,model));
  }
}
function scopeHint(){
  const supported=['Qantas','QantasLink'].includes(fields.carrier.value);
  const route=Routes.read();
  $('#confirmationLabel').textContent=fields.before.value
    ? 'I’ve confirmed Qantas limits apply to both aircraft.'
    : 'I’ve confirmed Qantas limits apply to the current aircraft.';
  $('#same').hidden=!fields.before.value||fields.before.value===fields.after.value;
  $('#other').hidden=fields.carrier.value!=='Other';
  fields.confirmed.disabled=!supported || route?.scope!=='domestic' || !fields.after.value;
  if(fields.confirmed.disabled) fields.confirmed.checked=false;
  $('#scopeHint').textContent=!route?'Complete both locations to check eligibility.':
    route.scope!=='domestic'?'No verified international limits here. After saving, enter the limits from your airline to check size.':
    !supported?'You can save this flight without applying Qantas limits.':
    !fields.after.value?'You can save without an aircraft and ask the operator to confirm it.':
    'Leave unchecked if unsure. Changing flight details resets this confirmation.';
}
$('#places').onchange=()=>{fields.confirmed.checked=false;scopeHint()};
$('#same').onclick=()=>{
  fields.after.value=fields.before.value;
  fields.confirmed.checked=false;
  scopeHint();
  fields.after.focus();
};
for(const key of ['carrier','number','before','after']){
  fields[key].oninput=()=>{
    fields.confirmed.checked=false;
    scopeHint();
  };
}
function openEditor(i,mode='edit'){
  editing=i;
  const leg={...(legs[i]||blank())};
  if(mode==='update'){
    leg.before=leg.after;
    leg.after='';
    leg.carrier='';
    leg.operator='';
    leg.scope='';
    leg.confirmed=false;
  }
  $('#editTitle').textContent=mode==='update'?'New aircraft notice':legs[i]?'Edit flight':'Add flight';
  Routes.load(leg,!legs[i]?legs[i-1]?.destination:null);
  for(const key of ['before','after','carrier','operator']) fields[key].value=leg[key]||'';
  fields.confirmed.checked=leg.confirmed;
  scopeHint();
  $('#remove').hidden=mode!=='edit'||!legs[i];
  $('#editor').showModal();
  fields.fromCountry.focus();
  $('#editor').scrollTop=0;
}
$('#edit').onsubmit=e=>{
  e.preventDefault();
  const route=Routes.read(fields.number.value);
  if(!route) return;
  const leg={...route,carrier:fields.carrier.value,before:fields.before.value,after:fields.after.value,operator:fields.operator.value};
  leg.domestic=leg.scope==='domestic';
  leg.confirmed=fields.confirmed.checked && !fields.confirmed.disabled && leg.domestic;
  if(leg.carrier!=='Other') delete leg.operator;
  legs[editing]=leg;
  selected=editing;
  $('#editor').close();
  render();
  const missing=inputs.find(input=>!input.value);
  (missing||$('#result')).focus();
};
$('#remove').onclick=()=>{
  if(!confirm('Remove this flight?')) return;
  legs.splice(editing,1);
  if(editing<selected) selected--;
  selected=Math.max(0,Math.min(selected,legs.length-1));
  $('#editor').close();
  render();
  ($('.active button')||$('#first')).focus();
};
$('#first').onclick=()=>openEditor(0);
$('#add').onclick=()=>openEditor(legs.length);
$('#nextFlight').onclick=$('#add').onclick;
$('#update').onclick=()=>openEditor(selected,'update');
$('#mode').onclick=()=>{
  if(!demo){
    personal={legs,selected,values:dims()};
    legs=examples.map(leg=>({...leg}));
    selected=1;
    inputs.forEach((input,i)=>input.value=[70,100,110][i]);
  }else{
    legs=personal.legs;
    selected=personal.selected;
    inputs.forEach((input,i)=>input.value=personal.values[i]);
    personal=null;
  }
  demo=!demo;
  render();
};
$('#clear').onclick=()=>{
  if(!confirm('Clear all flights and measurements from this page?')) return;
  legs=[];
  selected=0;
  inputs.forEach(input=>input.value='');
  $('#helper').checked=false;
  render();
  inputs[0].focus();
};
document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>$('#'+b.dataset.open).showModal());
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
function fillDraft(){
  const leg=legs[selected];
  $('#draftInfo').textContent=demo?'Simulated example. Go back to your trip before contacting an airline.':'Check these details before sharing with your operator.';
  $('#contact').hidden=!['Qantas','QantasLink'].includes(leg.carrier);
  $('#copied').textContent='';
  $('textarea').value=(demo?'[Simulated example]\n':'')+Gate.message(dims(),{...leg,carrier:leg.carrier==='Other'?'Other – '+(leg.operator||'unconfirmed'):leg.carrier},$('#helper').checked);
}
$('#helper').onchange=fillDraft;
$('#prepare').onclick=()=>{
  fillDraft();
  $('#message').showModal();
};
$('#copy').onclick=async()=>{
  try{
    await navigator.clipboard.writeText($('textarea').value);
    $('#copied').textContent='Message copied.';
  }catch{
    $('textarea').select();
    $('#copied').textContent='Text selected. Use your device’s Copy command.';
  }
};
// Rebuild only known fields. A saved file is never proof of applicable rules.
function readTrip(data){
  if(data.format!=='second-gate' || !Array.isArray(data.size) || data.size.length!==3 ||
    !data.size.every(v=>typeof v==='string' && v.length<=9) ||
    Gate.measurements(data.size).includes(null) ||
    !Array.isArray(data.flights) || !data.flights.length) throw Error();
  const knownModel=name=>name==='' || Object.hasOwn(Gate.models,name) && typeof name==='string';
  const flights=data.flights.map(({route,carrier,before,after,operator='',origin,destination,number=''})=>{
    if(typeof route!=='string'||!route.trim()||route.length>160||typeof number!=='string'||number.length>16||
      typeof operator!=='string'||operator.length>50||
      !['','Qantas','QantasLink','Other'].includes(carrier)||
      !knownModel(before)||!knownModel(after)) throw Error();
    const path=Routes.describe(origin,destination,number);
    if((origin||destination)&&!path) throw Error();
    return {route,...path,carrier,before,after,operator,domestic:false,scope:path?.scope||'',confirmed:false,restored:true};
  });
  return {flights,size:data.size};
}
$('#download').onclick=()=>{
  const flights=legs.map(({route,carrier,before,after,operator,origin,destination,number})=>({route,carrier,before,after,operator,origin,destination,number}));
  const json=JSON.stringify({format:'second-gate',size:dims(),flights});
  const file=new Blob([json],{type:'application/json'});
  if(file.size>1048576){
    $('#fileStatus').textContent='This trip exceeds the 1 MB file limit.';
    return;
  }
  const link=document.createElement('a');
  link.href=URL.createObjectURL(file);
  link.download='second-gate-trip.json';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
};
let pendingTrip;
function resetFile(){
  pendingTrip=null;
  $('#restore').disabled=true;
  $('#fileStatus').textContent='';
}
$('#files').onclose=()=>{
  $('#upload').value='';
  resetFile();
};
$('#upload').onchange=async event=>{
  resetFile();
  const field=event.target, file=field.files[0];
  if(!file) return;
  try{
    if(file.size>1048576) throw Error();
    const text=await file.text();
    if(field.files[0]!==file) return;
    pendingTrip=readTrip(JSON.parse(text));
    $('#fileStatus').textContent='Flights: '+pendingTrip.flights.length+' · '+pendingTrip.size.join(' × ')+' cm';
    $('#restore').disabled=false;
  }catch{
    $('#fileStatus').textContent='Cannot open this file. Choose a valid Second Gate trip under 1 MB.';
  }
};
$('#restore').onclick=()=>{
  if(!pendingTrip) return;
  legs=pendingTrip.flights;
  inputs.forEach((input,i)=>input.value=pendingTrip.size[i]);
  demo=false;
  selected=0;
  personal=null;
  $('#files').close();
  render();
  $('.active button:last-child').focus();
};
render();
