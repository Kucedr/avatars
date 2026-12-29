import { accentFor } from './palette.mjs';

// ---------- people ----------
// Faces are centered at (50, 45). The jaw and chin vary independently of the hair.
const hairstyles = [
  'short', 'side', 'waves', 'crop', 'bald', 'curls', 'afro', 'bun', 'ponytail', 'long', 'bob', 'fringe'
];
const fringe = {
  short:'M28 46C25 29 27 15 43 14L39 11Q56 8 65 17L70 16L68 20Q77 24 71 46L68 34L64 27Q53 32 37 26L32 32L31 45Z',
  side:'M29 47Q18 19 43 14Q57 7 66 18Q80 22 71 47L68 42Q68 30 62 25Q54 35 33 34L31 45Z',
  waves:'M29 45Q22 40 25 31C16 26 25 16 32 17Q35 8 46 12Q58 4 65 15Q80 13 74 28Q78 34 71 46L68 34L63 26Q57 34 49 29Q39 35 32 30Z',
  crop:'M29 45Q23 15 50 15T71 45L67 31L62 25L50 27L37 25L32 32Z',
  sleek:'M29 46C16 2 84 2 71 46L68 34Q61 32 50 23Q39 32 32 34Z',
  fringe:'M28 49Q20 12 50 12T72 49L68 42L65 32L62 35L58 29L58 35L41 35L39 29L37 35L33 33L31 43Z',
  curls:'M29 47Q22 43 24 36Q16 31 24 23Q22 14 33 15Q37 6 46 12Q54 5 61 13Q71 10 72 21Q82 24 76 33Q80 40 71 47L67 32Q61 35 57 29Q49 36 44 29Q36 35 33 31Z'
};
const hairBack = {
  long:'M20 95C29 70 11 22 37 15Q63 5 74 28C82 46 72 63 84 94Z',
  bob:'M23 73C13 20 31 13 50 13S85 20 77 73Q49 81 23 73Z',
  afro:'M23 70Q10 66 14 54Q3 45 14 34Q9 23 23 20Q23 9 36 11Q45 0 56 10Q71 5 75 18Q89 20 86 31Q98 41 87 53Q92 65 77 70Z',
  bun:'M36 21C29 0 68-4 64 21Z',
  ponytail:'M62 22C92 16 79 56 88 71Q68 68 64 41Z',
};
const frontStyles = {bun:'sleek', ponytail:'sleek', long:'side', bob:'sleek', afro:'curls'};
const skinTones = ['#f7c5a3','#efae80','#dc9766','#c17a50','#a75f3c','#89482f'];
const fabric = ['#22645f','#374971','#923b43','#774569','#975032'];
const tint = (color,amount) => '#' + color.slice(1).match(/../g).map(hex=>{
  const n=parseInt(hex,16);
  return Math.round(n+((amount>0?255:0)-n)*Math.abs(amount)).toString(16).padStart(2,'0');
}).join('');
const shape = (d,fill,opacity=1) => `<path d="${d}" fill="${fill}" opacity="${opacity}"/>`;
const stroke = (d,color,width,opacity=1) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${opacity}"/>`;
const pair = draw => [-1,1].map(s=>`<g transform="translate(50 0) scale(${s} 1)">${draw}</g>`).join('');

// Preserve the original sequence of choices so each name keeps its features.
function features(r,seed){
  const skin=r.pick(skinTones);
  const ink=r.pick(['#342321','#492b21','#28222d']);
  const shirt=r.pick([ink,fabric[(seed>>>8)%5],ink]);
  const hair=r.pick([ink,ink,ink,skinTones.indexOf(skin)<3?'#9d4924':'#602d1f']);
  const style=r.pick(hairstyles);
  const hat=r.chance(.12)?'beanie':r.chance(.1)?'phones':null;
  const beard=['short','crop','bald','waves','side','curls'].includes(style) && seed%4<2;
  return {skin,ink,shirt,hair,style,hat,beard,freckles:seed%5===2,jaw:r.pick([16,18,19.5]),chin:r.pick([68,70,72]),
    arch:r.pick([true,false]),wide:r.pick([true,false]),glasses:r.chance(.22),
    nose:r.pick([3,3.6,4.2]),smile:r.pick([0,1,2]),iris:r.pick(['#724229','#6b5935','#465e63','#563424'])};
}

// IDs must be distinct across the inline portraits in the gallery.
function lighting(seed,f){
  const {skin,hair,shirt}=f;
  let defs='';
  function gradient(key,colors,radial=false){
    const id='p'+seed.toString(36)+key;
    const tag=radial?'radialGradient':'linearGradient';
    defs+=`<${tag} id="${id}" ${radial?'cx="38%" cy="37%" r="64%"':'x2="85%" y2="55%"'}>`;
    colors.forEach((c,i)=>{defs+=`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`});
    defs+=`</${tag}>`;
    return `url(#${id})`;
  }
  const bg=accentFor(seed);
  const paint={
    bg:gradient('bg',[tint(bg,.48),bg,tint(bg,-.15)],true),
    face:gradient('face',[tint(skin,.28),tint(skin,.13),skin,tint(skin,-.28)],true),
    neck:gradient('neck',[tint(skin,-.34),skin,tint(skin,-.18)]),
    locks:gradient('locks',[tint(hair,.07),tint(hair,.19),hair,tint(hair,-.42)],true),
    cloth:gradient('cloth',[tint(shirt,.22),shirt,tint(shirt,-.4)]),
  };
  return {...paint,defs:`<defs>${defs}</defs>`};
}

function eyes({ink,iris,arch,wide,glasses,beard}){
  const lid=wide?'M5 45Q9 40.4 15 44':'M5 45Q9 41.4 15 44';
  const brow=arch?'M4 40C6 37 12 35 17 39Q13 37 7 40Q4 41 4 40':'M4 38.5Q13 35 17 39Q13 37.5 5 40Z';
  const eye=shape('M3 43Q10 35 17 43L14 45Q9 42 3 45','#672621',.19)
    +shape(brow,ink,.94)+(beard?stroke('M5 39Q11 36 16 38.6',ink,1.5):'')
    +stroke('M5 43Q10 39 15 42','#561e1b',.48,.48)
    +`<g class="e">${shape(lid+'Q10 49 5 45','#fff6e9')}
      <circle cx="10" cy="44.55" r="1.99" fill="${iris}" stroke="#2e1c19" stroke-width=".38"/>
      <circle cx="10" cy="44.55" r="1.14" fill="#170f12"/>
      <circle cx="9.35" cy="43.85" r=".52" fill="white"/>
      ${stroke(lid+'l1-.7',ink,1.05)}</g>`
    +stroke('M7 47Q11 48.5 14 46','#662615',.46,.36);
  const frames=stroke('M2.8 43C3 40.3 16 40 17.4 42.6Q18 50.7 10 50.6Q3 51 2.8 43ZM17 43L20.5 42M0 43.6L3 44',ink,1.03)
    +shape('M5 42L10 41.7L5 47Z','white',.18);
  return pair(eye)+(glasses?pair(frames):'');
}

function expression({nose,smile,skin}){
  const lips=tint(skin,-.24);
  const bridge=shape('M51 42Q51 49 54 52L50 54L47 53L50 52Z','#7a301c',.24)
    +stroke('M49.5 46L49 51','#fff0d5',1.1,.36)
    +pair(shape(`M.4 54Q2 52 ${nose} 53Q2 53.4 .4 54`,'#511f16',.8))
    +stroke('M49 52h1.4','#ffefd4',.85,.65);
  const seam=['M43 58Q50 61.2 57 58','M42 58Q50 60 58 58Q50 66 42 58','M43 59Q51 60 57 57.5'][smile];
  return bridge
    +shape('M42 58Q46 58.6 49 57.6L50 58L51 57.6L58 58Q50 68 42 58','#a03f38',.68)
    +shape('M44 59Q51 61 56 59Q51 65.8 44 59','#ff9f8a',.5)
    +shape(seam,'#56201a')+stroke(seam,'#68251f',.58)
    +(smile===1?shape('M43.5 58.7Q50 60 56.5 58.7Q50 63.5 43.5 58.7','#fff7e7'):'')
    +stroke('M48 61.4H51','#ffe3ca',.65,.64)
    +stroke('M48 64Q50 64.6 52 64',lips,.9,.55);
}

function details({beard,freckles,chin,jaw,hair}){
  if(beard){
    const beardLine=`M30 45Q34 57 42 56Q50 53 58 56Q66 57 70 45L${50+jaw} 56Q63 ${chin} 50 ${chin+1}Q37 ${chin} ${50-jaw} 56Z`;
    return shape(beardLine,hair,jaw<18?.28:.78)
      +shape('M40 59Q44 55 50 56Q56 55 60 59Q50 68 40 59','#be7150',.72)
      +shape('M40 59Q43 54 50 56Q57 54 60 59Q51 56 50 57Q49 56 40 59',hair,.88);
  }
  if(!freckles) return '';
  return pair([[8,51],[11,49.5],[12,52],[15,50],[6,50],[14,53]].map(([x,y])=>
    `<circle cx="${x}" cy="${y}" r=".4" fill="#73351c" opacity=".48"/>`).join(''));
}

function face(f,p){
  const {jaw,chin,skin}=f;
  const outline=`M29 42C29 8 71 8 71 42Q70 51 ${50+jaw} 55C${48+jaw} 62 56 ${chin} 50 ${chin}S${52-jaw} 62 ${50-jaw} 55Q30 51 29 42`;
  const ears=pair(shape('M19 43C27 37 26 53 19 55Z',skin)+stroke('M21 49Q24 43 21 46','#883e27',.9,.72));
  const cheeks=pair([6,4,2].map(r=>`<ellipse cx="12.7" cy="51.5" rx="${r}" ry="${r*.63}" opacity=".09" fill="#e04938"/>`).join(''));
  return ears+shape(outline,p.face)+stroke(outline,'#5a2319',.55,.52)
    +shape(`M68 41Q65 61 47 ${chin-1}Q57 ${chin+1} ${49+jaw} 55Z`,'#722b1d',.07)
    +cheeks+details(f)+eyes(f)+expression(f);
}

function hairstyle({style,hat,hair,ink},p){
  const front=frontStyles[style]||style;
  let back=hairBack[style] && (hat!=='beanie'||style==='long')?shape(hairBack[style],p.locks):'';
  let top='';
  if(hat==='beanie'){
    top=shape('M26 34C25 1 75 1 74 34Z',p.cloth)
      +shape('M24 28Q50 23 76 28V36Q50 32 24 36Z',p.cloth)
      +stroke('M25 28Q50 23 75 28','white',.8,.28);
  }else if(fringe[front]){
    top=`<g transform="translate(0 1.2)">${shape(fringe[front],'#532515',.22)}</g>`+shape(fringe[front],p.locks);
    const texture={
      curls:'M26 26Q25 16 35 18M36 21Q36 12 45 14M47 18Q51 10 59 17M56 24Q61 18 66 22',
      waves:'M26 26Q28 18 36 20M34 24Q38 14 46 15M47 20Q54 10 62 17',
      sleek:'M30 30Q33 16 46 15M31 32Q44 25 48 17M54 16Q60 26 68 29',
      fringe:'M32 32Q32 20 43 16M40 28Q38 21 47 16M54 16Q62 21 61 28',
      crop:'M33 27Q38 18 50 18M39 24Q46 19 54 19',
      short:'M31 28Q36 17 48 16M37 26Q47 24 54 17M48 27Q57 26 61 22',
      side:'M29 30Q35 18 51 16M31 32Q49 30 59 18M39 27Q52 23 55 17'
    };
    top+=stroke(texture[front],tint(hair,.6),.6,.32);
  }
  if(hat==='phones') top+=stroke('M24 48C19 0 81 0 76 48',ink,4)
    +stroke('M24 48C19 0 81 0 76 48','#faf0e0',.7,.6)
    +pair(shape('M20 41Q28 37 28 47T20 54Z',p.cloth)+stroke('M22 43V52','white',1,.5));
  return {back,top};
}

function shoulders(f,p,seed){
  const base=shape('M4 104Q5 86 18 82L40 73H60L82 82Q95 86 96 104Z',p.cloth)
    +pair(shape('M28 87Q33 93 33 102H30Z','black',.17))
    +shape('M41 59L40 71Q40 74 34 76Q50 103 66 76Q60 74 60 71L59 59Z',p.neck)
    +shape('M41 60H59L60 71Q53 80 40 74Z','#552014',.21);
  if(seed%3===0) return base+pair(shape('M10 71L19 77 12 89 2 90Q12 80 10 71','#faf3e5')
    +shape('M18 77L24 85 18 86 22 89 7 101 14 88Z','white',.16));
  return base+stroke('M33 76Q50 106 67 76',tint(f.shirt,-.25),2)
    +stroke('M32 77Q50 109 68 77','white',.75,.36);
}

export function person(r,seed){
  const f=features(r,seed);
  const p=lighting(seed,f);
  const {back,top}=hairstyle(f,p);
  return p.defs+`<rect width="100" height="100" fill="${p.bg}"/>`
    +back+shoulders(f,p,seed)+`<g class="hd">${face(f,p)}${top}</g>`;
}
