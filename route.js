'use strict';
globalThis.Routes=(()=>{
  const byCode=new Map(), countries=new Map();
  const display=new Intl.DisplayNames(['en'],{type:'region'});
  const sort=(a,b)=>a.localeCompare(b,'en',{sensitivity:'base'});
  for(const [country,city,code,name] of airportRows){
    const airport={country,city,code,name};
    byCode.set(code,airport);
    if(!countries.has(country)) countries.set(country,new Map());
    const cities=countries.get(country);
    if(!cities.has(city)) cities.set(city,[]);
    cities.get(city).push(airport);
  }
  const regions=[...countries.keys()].sort((a,b)=>sort(display.of(a),display.of(b)));
  const root=document.querySelector('#places');
  function end(key,title){
    const box=document.createElement('fieldset');
    box.innerHTML='<legend>'+title+'</legend><label>Country or region<select required name="'+key+'Country"></select></label>'+
      '<label>City<select required name="'+key+'City"></select></label><div class="choices" aria-live="polite"></div>';
    root.append(box);
    const [country,city]=box.querySelectorAll('select');
    const choices=box.querySelector('.choices');
    country.add(new Option('Select',''));
    for(const code of regions) country.add(new Option(display.of(code),code));
    function airports(selected){
      choices.replaceChildren();
      const list=countries.get(country.value)?.get(city.value)||[];
      if(!list.length) return;
      if(list.length===1){
        const p=document.createElement('div');
        p.className='single';
        p.textContent=list[0].name+' ('+list[0].code+')';
        choices.append(p);
        return;
      }
      const prompt=document.createElement('strong');
      prompt.textContent='Choose the airport on your ticket';
      choices.append(prompt);
      for(const item of list){
        const label=document.createElement('label'), radio=document.createElement('input');
        label.className='airport';
        radio.type='radio';
        radio.name=key+'Airport';
        radio.value=item.code;
        radio.required=true;
        radio.checked=item.code===selected;
        label.append(radio,item.name+' ('+item.code+')');
        choices.append(label);
      }
    }
    function cities(item){
      city.replaceChildren(new Option('Select',''));
      city.disabled=!country.value;
      if(country.value) for(const name of [...countries.get(country.value).keys()].sort(sort)) city.add(new Option(name,name));
      if(item) city.value=item.city;
      airports(item?.code);
    }
    country.onchange=()=>cities();
    city.onchange=()=>airports();
    return {
      load(code){
        const item=byCode.get(code);
        country.value=item?.country||'';
        cities(item);
      },
      read(){
        const list=countries.get(country.value)?.get(city.value)||[];
        return list.length===1?list[0].code:choices.querySelector(':checked')?.value;
      },
      city
    };
  }
  const from=end('from','From'),to=end('to','To');
  function describe(origin,destination,number=''){
    const a=byCode.get(origin),b=byCode.get(destination);
    if(!a||!b||a===b) return null;
    const place=item=>item.city+' ('+item.code+')';
    const route=(number?number+' · ':'')+place(a)+' → '+place(b);
    const scope=a.country==='AU'&&b.country==='AU'?'domestic':'international';
    return {origin,destination,number,route,scope};
  }
  function read(number=''){
    const a=from.read(),b=to.read(),duplicate=!!a&&a===b;
    to.city.setCustomValidity(duplicate?'Choose a different arrival airport.':'');
    const result=describe(a,b,number.trim());
    const msg=document.querySelector('#scope');
    msg.textContent=duplicate?'Choose different departure and arrival airports.':
      !result && from.city.value && !a?'Choose your departure airport above.':
      !result && to.city.value && !b?'Choose your arrival airport above.':
      !result?'Choose both cities. No airport codes needed.':
      result.scope==='domestic'?'Within Australia · Confirm the rules below.':
      'Outside Australia’s domestic network · Ask the operating airline for limits.';
    return result;
  }
  function load(leg,previous){
    const pair=/^([A-Z]{3})\s*(?:→|to|–|-)\s*([A-Z]{3})$/i.exec(leg.route);
    from.load(leg.origin||pair?.[1].toUpperCase()||previous);
    to.load(leg.destination||pair?.[2].toUpperCase());
    const field=document.querySelector('[name=number]');
    field.value=leg.number??(!pair&&leg.route.length<=16?leg.route:'');
    read();
    if(leg.route&&!pair&&!leg.origin) document.querySelector('#scope').textContent='Previous entry: '+leg.route+'. Select both cities to continue.';
  }
  return {load,read,describe};
})();
