/* Six local photographic places. Rotation uses elapsed viewing time;
 * lighting and lunar phase use the live/Flash clock in San Antonio. */
(() => {
  const places = ['coast','alpine','desert','island','forest','city'];
  const smoothstep = (a,b,v) => {const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
  const imagePath = (place,state) => place==='coast' ? `images/dynamic-coast/${state}.jpg` : `images/dynamic-places/${place}-${state}.jpg`;
  function moonPath(phase) {
    const points=[], waxing=phase<=.5, k=Math.cos(phase*Math.PI*2);
    for(let y=-24;y<=24;y++) points.push([32+(waxing?1:-1)*Math.sqrt(576-y*y),32+y]);
    for(let y=24;y>=-24;y--) points.push([32+(waxing?k:-k)*Math.sqrt(576-y*y),32+y]);
    return 'M'+points.map(p=>p.join(',')).join('L')+'Z';
  }
  window.createPilotVoyage = function(root) {
    root.innerHTML = places.map((place,index)=>`<div class="place-panel" data-place="${place}" style="opacity:${index===0?1:0}">${(place==='coast'?['night','dawn','sunset','day']:['night','day']).map(state=>`<img class="coast-layer coast-${state}" src="${imagePath(place,state)}" alt="" decoding="async" draggable="false">`).join('')}<div class="place-warmth"></div></div>`).join('')+'<div class="coast-shade"></div><div class="photo-sun"></div><svg class="photo-moon" viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" fill="#14243b"/><path fill="#fff3d7"/></svg>';
    const panels=[...root.querySelectorAll('.place-panel')];
    let active=0, previous=-1, changedAt=-Infinity, elapsed=0, lastWall, lastMinute;
    if(new URLSearchParams(window.location.search).get('mode')==='flash') {
      const controls=document.getElementById('mode-tools');
      for(const [label,seconds] of [['−1 day',-86400],['+1 day',86400]]) {
        const button=document.createElement('button');button.className='tool-btn';button.textContent=label;
        button.addEventListener('click',()=>adjustVirtualTime(seconds));controls.appendChild(button);
      }
    }
    return {update(date) {
      const wall=performance.now();
      // Do not advance while a lesson or a backgrounded tab suspends updates.
      if(lastWall!==undefined && wall-lastWall<2500) elapsed+=wall-lastWall;
      lastWall=wall;
      if(elapsed>=10000) {
        const next=(active+1)%places.length;
        const ready=[...panels[next].querySelectorAll('img')].every(img=>img.complete&&img.naturalWidth>0);
        if(ready) {previous=active;active=next;changedAt=wall;elapsed=0;}
      }
      panels.forEach((panel,i)=>{panel.style.zIndex=i===active?'2':'1';panel.style.opacity=i===active||(i===previous&&wall-changedAt<2500)?'1':'0';});
      root.dataset.place=places[active];
      const minute=Math.floor(date.getTime()/60000);
      if(minute===lastMinute) return;
      lastMinute=minute;
      const sun=SunCalc.getPosition(date,29.4241,-98.4936);
      const future=SunCalc.getPosition(new Date(date.getTime()+60000),29.4241,-98.4936);
      const rising=future.altitude>sun.altitude;
      const daylight=smoothstep(-1,18,sun.altitude), twilight=smoothstep(-12,-1,sun.altitude);
      panels.forEach((panel,i)=>{
        panel.querySelector('.coast-night').style.opacity='1';
        panel.querySelector('.coast-day').style.opacity=String(i===0?daylight:smoothstep(-12,18,sun.altitude));
        if(i===0) {
          panel.querySelector('.coast-dawn').style.opacity=rising?String(twilight):'0';
          panel.querySelector('.coast-sunset').style.opacity=rising?'0':String(twilight);
        }
        panel.querySelector('.place-warmth').style.opacity=i===0?'0':String(twilight*(1-daylight)*.25);
      });
      const moon=SunCalc.getMoonPosition(date,29.4241,-98.4936), light=SunCalc.getMoonIllumination(date);
      const sunNode=root.querySelector('.photo-sun'),moonNode=root.querySelector('.photo-moon');
      for(const [node,pos,visible] of [[sunNode,sun,sun.altitude>0],[moonNode,moon,sun.altitude<0&&moon.altitude>0]]) {
        node.style.opacity=visible?'1':'0';
        node.style.left=`${6+Math.max(0,Math.min(1,(pos.azimuth-45)/270))*88}%`;
        node.style.top=`${26-Math.max(0,Math.min(90,pos.altitude))/90*20}%`;
      }
      moonNode.querySelector('path').setAttribute('d',moonPath(light.phase));
      root.dataset.sky=sun.altitude<=-12?'night':sun.altitude>=18?'day':rising?'dawn':'sunset';
      root.dataset.sunAltitude=sun.altitude.toFixed(2);root.dataset.moonPhase=light.phase.toFixed(4);root.dataset.skyTime=date.toISOString();
    }};
  };
})();
