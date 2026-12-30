// A small pixel postcard album. The skyline is drawn once per theme.
(() => {
  const canvas = document.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const still = document.createElement('canvas');
  still.width = 540;
  still.height = 166;
  const g = still.getContext('2d');
  const rect = (x,y,w,h,color) => {
    g.fillStyle = color;
    g.fillRect(Math.round(x),Math.round(y),w,h);
  };
  const cities = {
    toronto: ['Toronto, ON','America/Toronto',348,1,'#80569a'],
    nyc: ['New York','America/New_York',852,1.23,'#5252a0'],
    sf: ['San Francisco','America/Los_Angeles',41,.53,'#bf607b'],
    tokyo: ['Tokyo','Asia/Tokyo',836,.91,'#8f4691'],
    shanghai: ['Shanghai','Asia/Shanghai',526,1.1,'#47599e'],
    paris: ['Paris','Europe/Paris',872,.48,'#a96288']
  };
  const picker=document.querySelector('#cities');
  // Time zones approximate regions without collecting a visitor's location.
  function automaticCity() {
    const defaults = { CA:'toronto', US:'nyc', CN:'shanghai', JP:'tokyo', FR:'paris' };
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const regional = Object.keys(cities).find(id => cities[id][1] === zone);
    if (regional) return regional;

    // Other US zones use New York. Other Canadian zones already fall back to Toronto.
    const usZones = [
      'Detroit','Louisville','Indianapolis','Chicago','Menominee','Denver',
      'Boise','Phoenix','Anchorage','Juneau','Sitka','Metlakatla','Yakutat',
      'Nome','Adak','Knox_IN','Shiprock'
    ];
    if (zone === 'Pacific/Honolulu' || /^US\//.test(zone) ||
        /^America\/(Indiana|Kentucky|North_Dakota)\//.test(zone) ||
        usZones.some(name => zone === 'America/' + name)) return defaults.US;
    if (zone === 'Asia/Urumqi') return defaults.CN;

    // Only use an explicit locale region when the time zone carries no location.
    // For example, an English (US) browser in London should not imply New York.
    if (!zone || /^(UTC|GMT|Etc\/.*)$/.test(zone)) {
      try {
        const country = new Intl.Locale(navigator.language).region;
        if (defaults[country]) return defaults[country];
      } catch {}
    }
    return 'toronto';
  }
  picker.add(new Option('Automatic','auto'));
  for(const [id,[name]] of Object.entries(cities)) picker.add(new Option(name,id));
  let city,clock;
  function paint() {
    let seed = cities[city][2];
    const random = n => {
      seed = seed * 16807 % 2147483647;
      return Math.floor(seed / 2147483647 * n);
    };
    const day = document.documentElement.dataset.theme === 'light';
    const colors = day ? ['#faf9f4','#9bcff5','#b4e2fa','#ffe3b2','#689bc2','#faf9f4']
      : ['#0d1019','#242655',cities[city][4],'#ff977c','#343462','#0d1019'];
    const gradient = g.createLinearGradient(0,0,0,166);
    [0,.31,.54,.72,.73,1].forEach((stop,i)=>gradient.addColorStop(stop,colors[i]));
    rect(0,0,540,166,gradient);
    for(let i=0;i<120;i++){
      const x=random(540), y=2+random(77);
      const white = day ? '#ffffffaa' : '#fff4ce';
      rect(x,y,1,1,random(2)?white:'#ffffff55');
      if(i%14===0){
        rect(x-1,y,3,1,white);
        rect(x,y-2,1,5,white);
      }
    }
    for(let y=-13;y<=13;y++){
      const radius=Math.round(Math.sqrt(180-y*y));
      rect(413-radius,43+y,2*radius,1,day?'#ffbf57':'#fff1c5');
    }
    for(let i=0;i<25;i++){
      const x=random(540),y=52+random(48);
      for(let j=0;j<5;j++)rect(x+random(35),y+random(6),6+random(28),1+random(2),day?'#ffffff65':'#ffb0b52b');
    }
    function building(x,w,h,layer){
      const y=121-h;
      const base=(day?['#809aca','#5579a1','#264767']:['#604e80','#302e59','#151932'])[layer];
      rect(x,y,w,h,base);
      rect(x+2,y-2,w-4,2,base);
      if(!random(3))rect(x+3,y-6,1,6,base);
      rect(x,y,2,h,'#ffbb9738');
      for(let u=x+2;u<x+w-1;u+=3)
        for(let v=y+3;v<119;v+=4)
          if(!random(3))rect(u,v,1+random(2),2,day?'#d2e5ef88':['#ffcb91','#87c5e6','#aca1da','#646391'][random(4)]);
    }
    for(let layer=0;layer<2;layer++){
      for(let x=-2;x<540;){
        const w=7+random(15);
        const h=10+random(24)+Math.floor(24*Math.exp(-Math.pow((x-290)/88,2)));
        building(x,w,Math.round(h*cities[city][3]),layer);
        x+=w+random(5);
      }
    }
    const dark=day?'#254466':'#171931';
    const gold=day?'#ffe0a3':'#ffbf72';
    function line(x,y,x2,y2,width,color){
      const length=Math.max(Math.abs(x2-x),Math.abs(y2-y),1);
      for(let i=0;i<=length;i++)rect(x+(x2-x)*i/length,y+(y2-y)*i/length,width,width,color);
    }
    function sphere(x,y,r){
      for(let i=-r;i<=r;i++){
        const w=Math.round(Math.sqrt(r*r-i*i));
        rect(x-w,y+i,2*w+1,1,i%4===0?'#fb8aa5':'#ac426c');
        rect(x-w,y+i,2,1,'#ffc9cf');
      }
    }
    if(city==='toronto'){
      // CN Tower, observation deck and antenna
      for(let y=50;y<121;y++){
        const r=1+Math.floor(Math.pow((y-50)/70,2)*5);
        rect(210-r,y,2*r+1,1,dark);
        rect(210-r,y,1,1,'#db91ac');
      }
      rect(210,16,1,38,dark);
      rect(209,32,3,22,dark);
      rect(210,16,1,3,'#ff816b');
      rect(208,39,5,3,dark);
      [5,7,10,10,9,8,7,5,4].forEach((r,i)=>rect(210-r,49+i,2*r+1,1,i===3?'#ff957d':dark));
    } else if(city==='shanghai'){
      // Oriental Pearl Tower and Shanghai Tower
      for(let y=22;y<116;y++){
        const x=309+Math.round(9*Math.sin(y/28));
        rect(x,y,13+Math.floor(y/9),1,dark);
        rect(x,y,2,1,'#76bdeb');
        if(y%3===0)rect(x+4,y,8+Math.floor(y/9),1,'#647fa3');
      }
      building(277,21,82,1);
      rect(281,36,13,6,'#b98eae');
      rect(185,14,1,99,dark);
      for(const dx of [-5,0,5]){
        line(184,43,184+dx,91,3,dark);
        line(184+dx,90,184+dx*4,115,3,dark);
      }
      sphere(185,34,4);
      sphere(185,53,9);
      sphere(185,87,14);
    } else if(city==='nyc'){
      // Empire State Building and One World Trade Center
      for(const [w,h] of [[34,55],[26,73],[18,83],[10,89],[4,93]]){
        rect(217-w/2,121-h,w,h,dark);
        for(let x=219-w/2;x<217+w/2;x+=4)rect(x,122-h,1,h-3,h>73?gold:'#7281b0');
      }
      rect(216,15,2,17,dark);
      rect(216,14,2,2,gold);
      rect(341,21,1,26,dark);
      for(let y=39;y<117;y++){
        const r=8+Math.floor((y-39)/10);
        rect(341-r,y,2*r,1,dark);
        rect(341-r,y,Math.round((y-39)/3),1,'#547fa8');
        if(y%4===0)rect(341-r,y,2*r,1,'#94b1d4');
      }
    } else if(city==='sf'){
      // Golden Gate Bridge
      const red=day?'#b84230':'#e96249';
      for(let x=0;x<540;x++){
        const d=x<141?(141-x)/141:x>357?(x-357)/183:1-Math.abs(x-249)/108;
        const y=39+Math.round(52*d*(2-d));
        rect(x,y,1,2,red);
        if(x%6===0)rect(x,y,1,99-y,red);
      }
      for(const x of [141,357]){
        for(const dx of [-6,3])rect(x+dx,32,4,86,red);
        for(let y=40;y<110;y+=12)rect(x-6,y,13,3,red);
        rect(x-9,111,19,8,dark);
      }
      rect(0,97,540,5,red);
      for(let x=0;x<540;x+=5)rect(x,97,2,1,gold);
    } else {
      // Lattice towers in Paris and Tokyo
      const tokyo=city==='tokyo';
      const x=tokyo?195:237;
      const iron=tokyo?'#ef573f':day?'#60464c':'#3c2841';
      const radius=y=>Math.round(1+Math.pow((y-29)/88,3)*36);
      for(let y=29;y<117;y++){
        const r=radius(y);
        const color=tokyo&&y<83&&y%21<8?'#fff0e3':iron;
        for(const sign of [-1,1]){
          rect(x+sign*r-2,y,5,1,color);
          rect(x+sign*r,y,1,1,gold);
          if(y%8===0 && y<96)line(x+sign*r,y,x-sign*radius(y+8),y+8,1,color);
        }
      }
      rect(x,13,1,23,iron);
      rect(x,13,1,2,gold);
      for(const y of tokyo?[50,78]:[36,80,98]){
        const r=radius(y)+5;
        rect(x-r,y,2*r+1,5,iron);
        rect(x-r,y+1,2*r+1,1,gold);
      }
    }
    for(let x=0;x<540;x+=14)building(x,14,5+random(13),2);
    if(city==='toronto') for(let y=0;y<14;y++){
      const r=Math.round(27*Math.sqrt(1-(y/14)**2));
      rect(172-r,116-y,2*r,1,day?'#466789':'#3c3866');
      rect(172-r,116-y,3,1,'#e9acd2');
    }
    rect(0,117,540,5,dark);
    for(let i=0;i<220;i++)rect(random(540),118+random(3),1+random(3),1,random(2)?'#ffd59b':'#88c7ed');
    for(let i=0;i<980;i++){
      const y=random(40), x=random(540);
      const glow=Math.abs(x-413)<9+y*.55;
      g.globalAlpha=(1-y/40)*(glow?.95:.45);
      rect(x,122+y,1+random(9),1,glow?'#ffe1a4':['#b8aaff','#11142f','#6da9ce','#ffa392'][random(4)]);
    }
    g.globalAlpha=1;
    ctx.drawImage(still,0,0);
  }
  let frame;
  function wish(){
    cancelAnimationFrame(frame);
    const start=performance.now();
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    function draw(now){
      const t=(now-start)/1350;
      ctx.drawImage(still,0,0);
      if(t>=1)return;
      const x=reduced?130:Math.round(315-t*225), y=reduced?40:Math.round(4+t*65);
      ctx.fillStyle='#fff6c6';
      for(let i=0;i<55;i++){
        ctx.globalAlpha=(1-i/55)*Math.min(1,(1-t)*4);
        ctx.fillRect(x+i,y-Math.round(i*.29),1,1);
      }
      ctx.globalAlpha=1;
      ctx.fillRect(x-2,y,5,1);
      ctx.fillRect(x,y-2,1,5);
      frame=requestAnimationFrame(draw);
    }
    frame=requestAnimationFrame(draw);
  }
  function tick(){document.querySelector('#local').textContent=clock.format(new Date())}
  function choose(mode){
    const id = mode === 'auto' ? automaticCity() : mode;
    city=id;
    picker.value=mode;
    const [name,timeZone]=cities[id];
    picker.options[0].textContent = mode === 'auto' ? 'Automatic · ' + name : 'Automatic';
    document.querySelector('#place').textContent=name;
    document.querySelector('#city').setAttribute('aria-label','Send a shooting star over '+name);
    clock=new Intl.DateTimeFormat('en-CA',{timeZone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
    tick();
    paint();
    // Store the preference, never the city inferred in automatic mode.
    try { localStorage.setItem('skylineMode',mode) } catch {}
  }
  picker.onchange=()=>choose(picker.value);
  document.querySelector('#shuffle').onclick=()=>{
    const others=Object.keys(cities).filter(id=>id!==city);
    choose(others[Math.floor(Math.random()*others.length)]);
  };
  let saved;
  try {
    saved=localStorage.getItem('skylineMode');
    // The previous version saved Toronto automatically on every first visit.
    const legacy=localStorage.getItem('skyline');
    if (!saved && legacy !== 'toronto') saved=legacy;
  } catch {}
  choose(Object.keys(cities).includes(saved)?saved:'auto');
  setInterval(tick,10000);
  document.querySelector('#theme').addEventListener('click',paint);
  document.querySelector('#city').onclick=wish;
  document.querySelector('#wish').onclick=wish;
})();
