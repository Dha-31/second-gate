'use strict';
const $ = s => document.querySelector(s);
const axes = ['Width','Height','Length'];
const blank = () => ({route:'',carrier:'',before:'',after:'',confirmed:false});
let legs = [
  {route:'MEL → SYD',carrier:'Qantas',before:'A330',after:'A330',confirmed:true},
  {route:'SYD → CBR',carrier:'Qantas',before:'Dash 8',after:'B737',confirmed:true}
];
let selected = 1, demo = true, editing;
const fields = $('#edit').elements;
const inputs = axes.map((axis,i) => {
  const label = document.createElement('label');
  label.innerHTML = axis+' <span>cm</span><input inputmode="decimal" autocomplete="off" maxlength="9">';
  $('#dims').append(label);
  const input = label.querySelector('input');
  input.value = [70,100,110][i];
  input.oninput = render;
  return input;
});
const dims = () => inputs.map(i=>i.value);
const fmt = m => m === null ? '—' : (m>0?'+':'')+m;
const states = {within:'Within limits',over:'Over limit',unknown:'Confirm details'};
function summary({old,current}){
  if(old.status === 'within' && current.status === 'over') return 'New conflict';
  if(old.status === 'over' && current.status === 'within') return 'Conflict cleared';
  return states[current.status];
}
function render(){
  const values = dims(), size = Gate.measurements(values);
  const errors = axes.filter((_,i)=>size[i]===null);
  $('#error').textContent = errors.length ? 'Enter a positive number for '+errors.join(', ')+'.' : '';
  inputs.forEach((el,i)=>el.setAttribute('aria-invalid',size[i]===null && !!el.value));
  $('#context').textContent = demo ? 'Simulated notice · Select a flight to compare.' : 'Select a flight to compare its limits.';
  $('#add').hidden = !legs[0].route;
  $('#prepare').disabled = !legs[selected].route;
  $('#list').replaceChildren();
  legs.forEach((leg,i)=>{
    const result = Gate.check(values,leg);
    const row = document.createElement('div');
    row.className = 'flight'+(i===selected?' active':'');
    const choose = document.createElement('button'), edit = document.createElement('button');
    choose.setAttribute('aria-pressed',i===selected);
    choose.textContent = (i+1)+'  ·  '+(leg.route || 'Add flight details');
    const sub = document.createElement('small');
    sub.textContent = (leg.before||'Unknown')+' → '+(leg.after||'Unknown')+' · '+summary(result);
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
  const leg = legs[selected], result = Gate.check(values,leg);
  const {old,current} = result;
  const conflicts = current.margins.map((m,i)=>m<0 ? -m+' cm over '+axes[i].toLowerCase()+' limit':'').filter(Boolean);
  const notice = $('#notice');
  notice.className = current.status;
  const title = document.createElement('strong');
  title.textContent = conflicts.join(' · ') || (current.status==='within'?'Within published dimensions':'Confirmation needed');
  $('#overview').textContent=(demo?'Example · ':'')+'Flight '+(selected+1)+' · '+title.textContent+' ↓';
  const reason = !current.limits[0] ? 'Check the operator, aircraft and applicable limits.' :
    current.margins.includes(null) ? 'Some measurements are missing or invalid.' :
    old.status==='unknown' ? 'Original comparison unavailable.' :
    current.status==='over' ? 'Reconfirm transport with the operator.' :
    current.margins.includes(0) ? 'At a limit exactly. Confirm with the operator.' : 'Confirm transport with the operator.';
  notice.replaceChildren(title,(leg.route||'Flight '+(selected+1))+' · '+(leg.carrier||'Unknown operator')+' · '+summary(result)+'. '+reason);
  const scale = Math.min(1.45,190/Math.max(size[1],old.limits[1],current.limits[1],1),185/Math.max(size[0],old.limits[0],current.limits[0],1));
  $('#diagram').innerHTML = drawing('Before',leg.before,old,size,scale)+drawing('After',leg.after,current,size,scale);
  const cell = (r,i)=>'<td>'+(r.limits[i]??'—')+' <b class="'+(r.margins[i]<0?'bad':'good')+'">'+fmt(r.margins[i])+'</b></td>';
  $('#numbers').innerHTML = '<table aria-label="Dimensions in centimetres"><thead><tr><th>cm</th><th>Chair</th><th>Before<br>Limit / margin</th><th>After<br>Limit / margin</th></tr></thead><tbody>'+
    axes.map((axis,i)=>'<tr><th scope="row">'+axis+'</th><td>'+(size[i]??'—')+'</td>'+cell(old,i)+cell(current,i)+'</tr>').join('')+'</tbody></table>';
}
function drawing(side,model,result,size,s){
  const [W,H] = result.limits.map(x=>x*s), [w,h] = size.map(x=>x*s);
  const label = '<figure>'+side+' · '+(model||'Unknown');
  if(!W||!w||!h) return label+'<p>Width or height unavailable</p></figure>';
  const x=157-W/2, y=205-H;
  const hatch=(a,b,c,d)=>'<rect x="'+a+'" y="'+b+'" width="'+c+'" height="'+d+'" fill="url(#'+side+')" stroke="#c43315"/>';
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
    </svg></figure>`;
}
for(const field of [fields.before,fields.after]){
  field.add(new Option('Unknown / other',''));
  for(const model of Object.keys(Gate.models)) field.add(new Option(model,model));
}
function operator(){
  $('#other').hidden=fields.carrier.value!=='Other';
  fields.confirmed.disabled=!['Qantas','QantasLink'].includes(fields.carrier.value);
}
fields.carrier.onchange=()=>{fields.confirmed.checked=false;operator()};
function openEditor(i){
  editing=i;
  const leg=legs[i]||blank();
  for(const key of ['route','before','after','carrier']) fields[key].value=leg[key];
  fields.operator.value=leg.operator||'';
  fields.confirmed.checked=leg.confirmed;
  operator();
  $('#remove').hidden=!legs[i]||legs.length===1;
  $('#editor').showModal();
}
$('#edit').onsubmit=e=>{
  e.preventDefault();
  const leg=Object.fromEntries(new FormData(e.target));
  leg.confirmed=fields.confirmed.checked && !fields.confirmed.disabled;
  legs[editing]=leg;
  selected=editing;
  $('#editor').close();
  render();
  if(inputs.some(input=>!input.value)) inputs.find(input=>!input.value).focus();
  else $('#result').focus();
};
$('#remove').onclick=()=>{
  legs.splice(editing,1);
  selected=Math.min(editing,legs.length-1);
  $('#editor').close();
  render();
  $('#list button').focus();
};
$('#add').onclick=()=>openEditor(legs.length);
$('#mode').onclick=()=>{
  if(!demo){
    if(confirm('Clear this trip and reload the simulated example?')) location.reload();
    return;
  }
  demo=false;
  legs=[blank()];
  selected=0;
  inputs.forEach(input=>input.value='');
  $('#mode').textContent='Reload example';
  render();
  inputs[0].focus();
  openEditor(0);
};
document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>$('#'+b.dataset.open).showModal());
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('#prepare').onclick=()=>{
  const leg=legs[selected];
  $('#draftInfo').textContent=demo?'Simulated example. Start your own trip before contacting an airline.':'Check these details before sharing with your operator.';
  $('#contact').hidden=!['Qantas','QantasLink'].includes(leg.carrier);
  $('#copied').textContent='';
  $('textarea').value=(demo?'[Simulated example]\n':'')+Gate.message(dims(),{...leg,carrier:leg.carrier==='Other'?'Other – '+(leg.operator||'unconfirmed'):leg.carrier});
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
render();
