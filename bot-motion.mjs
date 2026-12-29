// Coordinates follow the original 256 px artwork. Keep motion separate from the trace.
const css = `
.hit:not(:hover) + .fx:not(:target){display:none}
.fx {pointer-events:none;stroke-linecap:round;stroke-linejoin:round}
.fx * {transform-box:fill-box;transform-origin:center}
.fx path,.fx circle,.fx ellipse {animation-duration:var(--time,2.4s);animation-delay:var(--delay,0s);animation-iteration-count:infinite;animation-timing-function:ease-in-out}
.fx .lid {transform-origin:50% 0%;animation:lid var(--time) var(--delay) infinite}
.fx .catch {animation-name:catch}
@keyframes lid {0%,25%,31%,100%{scale:1 0}27.5%,28.5%{scale:1 1}}
@keyframes catch {0%,24%,32%,100%{opacity:.85}26%,30%{opacity:0}65%{opacity:.45}}
.shine {animation-name:shine}
.rise {animation-name:rise}
.trace {stroke-dasharray:1;animation-name:trace}
.glow {animation-name:glow}
.fall {animation-name:fall}
@keyframes shine {0%,45%,100%{opacity:0;transform:scale(.1) rotate(-30deg)}73%{opacity:1;transform:scale(1) rotate(0deg)}}
@keyframes rise {0%{opacity:0;transform:translate(0,0) scale(.6)}25%,65%{opacity:.95}100%{opacity:0;transform:translate(var(--dx,5px),var(--dy,-30px)) scale(1.15)}}
@keyframes trace {0%{stroke-dashoffset:1;opacity:0}15%,65%{opacity:1}50%,65%{stroke-dashoffset:0}95%,100%{stroke-dashoffset:-1;opacity:0}}
@keyframes glow {0%,100%{opacity:.18;transform:scale(.78)}38%{opacity:.88;transform:scale(1.06)}60%{opacity:.55;transform:scale(.93)}74%{opacity:.8;transform:scale(1)}}
@keyframes fall {0%{opacity:0;transform:translateY(-12px) rotate(-30deg)}25%,60%{opacity:1}100%{opacity:0;transform:translate(9px,40px) rotate(160deg)}}
@media(prefers-reduced-motion:reduce){.fx{display:none}.fx *{animation:none!important}}
`;
const gold = '#ffdf86';
const sparks = (...points) => points.map(([x,y,r=7],i)=>`<g transform="translate(${x} ${y}) scale(${r/8})"><path class="shine" style="--delay:-${.5+i*.62}s" fill="#fffbe0" stroke="${gold}" stroke-width=".65" d="M0-9Q1-1 8 0Q1 1 0 9Q-1 1-8 0Q-1-1 0-9Z"/></g>`).join('');
const draw = (d,color='white',delay=0,width=2) => `<path class="trace" pathLength="1" style="--delay:-${delay}s" d="${d}" stroke="${color}" stroke-width="${width}" fill="none"/>`;
const light = (x,y,r,color=gold,time=2.4) => `<g style="--time:${time}s" fill="${color}">${[1,.7,.42,.2].map(k=>`<circle class="glow" cx="${x}" cy="${y}" r="${r*k}" fill-opacity="${.12/k}"/>`).join('')}</g>`;
const float = (x,y,shape,i,dy=-30) => `<g transform="translate(${x} ${y})" style="--delay:-${i*.83}s;--time:2.6s;--dy:${dy}px;--dx:${i%2?-5:5}px">${shape}</g>`;
const effects = {
  architect: draw('M187 52L225 29L252 48M225 29V94M187 87L224 65L252 82','#ebfbff',0,1.5)+sparks([225,29],[206,197]),
  artist: [[195,94,'#ff572f'],[211,87,'#ffd64d'],[222,95,'#79faf5']].map(([x,y,c],i)=>float(x,y,`<path class="rise" fill="${c}" d="M0-8Q-9 4 0 4Q8 4 0-8"/>`,i)).join('')+sparks([190,124]),
  astronomer: draw('M247 34L176 80','#bcf4ff',.5,1.6)+sparks([217,25],[31,75,5],[244,94],[180,76]),
  baker: [107,131,154].map((x,i)=>float(x,175+i%2*8,'<path class="rise" d="M0 0C-10-9 10-14 0-26" stroke="#fff8dc" stroke-width="3" fill="none"/>',i,-23)).join(''),
  closeup: sparks([99,101,4],[162,91,4],[208,116],[64,48,5]),
  developer: draw('M208 228l-9 6 8 5M217 224l-6 19M222 225l8 6-9 6','#84ffff',.4,2.5)+light(213,233,19,'#39ffff'),
  dragon: draw('M204 85C209 65 232 77 226 60S207 47 223 34','#ffe699',.4,3)+light(205,84,10,'#ff9a36',1.4)+sparks([135,77,4],[231,50,4]),
  gardener: light(179,149,12)+light(224,103,10)+sparks([198,120],[180,148],[225,104],[228,143,5]),
  horned: sparks([55,71],[184,52],[151,232,10],[84,61,4])+light(151,232,17),
  lamplighter: light(222,51,44,'#ffbb39',1.15)+light(222,51,14,'#fffac0',.76)+sparks([204,85,5],[239,20,4]),
  mentor: draw('M164 242Q179 220 190 216M174 230Q169 219 165 222Q165 230 174 230M177 227Q190 224 193 229Q184 235 177 227',gold)+sparks([193,205],[146,64,5]),
  musician: [0,1].map(i=>float(217+i*16,47+i*15,'<path class="rise" fill="#ffe197" d="M0 0v-17l9 4v4l-6-3V0C3 6-8 7-7 2Q-6-2 0 0"/>',i,-22)).join('')+sparks([213,201],[179,189,5]),
  navigator: light(226,122,19,'#ffd555',4)+draw('M248 17L192 52','#9bfff6',1)+sparks([195,190],[235,148,5],[215,139,4]),
  promoter: ['#f04f31','#fff7d3','#ffe14a','#ff7635','#fff'].map((c,i)=>`<path class="fall" style="--delay:-${i*.61}s" d="M${179+i*15} 22l6-3 2 7-5 3Z" fill="${c}"/>`).join(''),
  researcher: [175,184,193,202].map((x,i)=>float(x,110,`<circle class="rise" r="${2+i%2}" fill="#a6ffff" stroke="white"/>`,i,-25)).join('')+light(189,105,16,'#3aefff')+sparks([191,22,5]),
  secretary: [0,1,2].map(i=>draw(`M${193+i*9} ${112-i*5}q${6+i*4} ${8+i*5} 0 ${16+i*10}`,'#ffefd4',1.2-i*.25,2.5)).join('')+light(152,128,6),
  storyteller: draw('M130 197C45 164 238 154 222 111Q217 102 200 96',gold,.6)+light(135,193,32)+sparks([112,157],[185,146],[220,105],[148,176]),
  student: draw('M188 142l12 9 27-33','#fff5b1',.5,4)+sparks([221,199],[108,70,4],[226,116,5]),
  filmmaker: draw('M31 60V40H51M205 40H225V60M31 158V178H51M205 178H225V158','white',.25,2)+sparks([182,139],[79,130]),
  roboticist: light(206,116,10,'#8fffff',1.3)+light(221,123,10,'#8fffff',1.3)+sparks([232,91],[107,29]),
  archivist: draw('M11 97Q24 85 32 91M18 104L33 97',gold)+sparks([85,136],[70,187],[179,70,4]),
  cartographer: draw('M18 224Q41 201 62 232T90 235','#fff1a4')+sparks([203,142],[225,98],[94,94]),
  tailor: draw('M170 213Q191 190 206 216T187 226Q164 218 183 193','#ffe9b5')+sparks([193,191],[178,198],[75,68]),
  beekeeper: light(216,204,19)+sparks([225,99,5],[208,124,4],[186,223],[230,185]),
  soundengineer: draw('M213 126h6l4-12 6 25 6-37 5 24h10','#edffff',.4,2)+sparks([204,159],[49,91]),
  geologist: light(203,128,23,'#e7aeff')+sparks([216,89,9],[191,118],[180,158],[74,45,5]),
  thinker: draw('M199 49C199 28 230 29 228 47C227 59 212 56 212 70M212 80v1','#fff5c8',.5,4)+sparks([192,32,5],[231,68,4])
};
export function animateBot(name, svg) {
  if (!effects[name]) return null;
  return svg.replace('</svg>',`<style>${css}</style><rect class="hit" width="512" height="512" fill="transparent"/><g id="play" class="fx" transform="scale(2)">${effects[name]}${trail(name)}${blink(name)}</g></svg>`);
}

// Each lid follows its own canthus angle, width and brow shadow.
const faces = {
  architect: ['#edab80',[104,85,12,-6],[146,79,12,-9]],
  artist: ['#ae5329',[108,98,12,-6],[149,90,12,-9]],
  astronomer: ['#cb7640',[90,64,11,-12],[126,59,10,-7]],
  baker: ['#d9874c',[109,71,10,-11],[147,66,10,-3]],
  closeup: ['#d68a57',[98,103,19,-3],[163,94,18,-9]],
  developer: ['#b86535',[105,80,11,-9],[150,73,11,-5]],
  dragon: ['#397446',[135,79,17,7],[183,73,6,-20,10]],
  gardener: ['#d98a50',[106,76,11,-10],[145,67,11,-6]],
  horned: ['#ad542c',[109,95,13,-8],[156,87,13,-8]],
  lamplighter: ['#c66b30',[97,74,11,-13],[132,65,9,-9]],
  mentor: ['#ae6234',[104,74,12,-13],[149,66,11,-5]],
  musician: ['#91411e',[100,76,12,-14],[144,67,12,-8]],
  navigator: ['#ba6031',[116,66,12,-12],[154,61,10,-5]],
  promoter: ['#d88346',[105,82,13,-6],[147,74,12,-9]],
  researcher: ['#a96032',[93,79,12,-14],[136,70,11,-10]],
  secretary: ['#e6996d',[103,84,12,-9],[143,77,12,-7]],
  storyteller: ['#91431f',[115,69,10,-11],[154,61,10,-8]],
  student: ['#cb7740',[105,73,11,-12],[144,65,10,-7]],
  thinker: ['#ac5a2e',[103,82,15,-18],[147,70,12,-10]],
  filmmaker: ['#8f401e',[114,72,14,-7],[162,67,12,-8]],
  roboticist: ['#da8750',[106,73,12,-9],[148,68,10,-12]],
  cartographer: ['#bc6936',[139,48,13,8],[178,54,10,10]],
  tailor: ['#7c3921',[109,69,11,-12],[155,60,11,-10]],
  beekeeper: ['#d9895b',[112,84,14,-8],[157,74,11,-15]],
  soundengineer: ['#b76435',[121,88,14,9],[169,95,12,12]],
  geologist: ['#d9804d',[108,94,12,-6],[158,85,12,-12]],
  archivist: ['#bc7545',[123,67,12,-12],[171,60,10,-10]],
};
function blink(name) {
  const [tone,...eyes] = faces[name];
  const seed = Object.keys(faces).indexOf(name);
  return eyes.map(([x,y,w,angle,h=w*.54])=>`
    <g transform="translate(${x} ${y}) rotate(${angle})" style="--time:${3.3+seed%6*.27}s;--delay:-${(seed*7%13)/5}s">
      <circle class="catch" cx="1" cy="-1" r="1.15" fill="#fffce7"/>
      <g class="lid" transform="scale(${w/12} ${h/6})">
        <path fill="${tone}" d="M-12 1Q-10-7 0-7T12 0Q1 10-12 1Z"/>
        <path fill="#321812" d="M-13 0Q0 6 12 0Q0 10-13 0"/>
      </g>
    </g>`).join('');
}

// Small moving details follow the props, with staggered starts along each route.
const routes = {
  architect: ['M13 152V108L37 93L57 105V150H13','#ecfcff'],
  artist: ['M208 92Q244 37 201 25Q186 24 190 44','#ffcf39'],
  astronomer: ['M252 15L174 69','#c3ebff'],
  baker: ['M151 178C130 155 182 161 160 134','#fff5cf'],
  closeup: ['M17 134Q23 65 78 28','#ffbe6e'],
  developer: ['M155 235H169V214H194V206H224','#68fffa'],
  dragon: ['M205 84Q258 60 230 18','#fff08c'],
  gardener: ['M176 142C238 165 245 46 208 69Q184 96 222 108','#ffdf48'],
  horned: ['M31 122C-8 86 39 1 77 42Q92 64 59 76','#ffedaa'],
  lamplighter: ['M221 54C175 96 238 106 193 152','#ffbf47'],
  mentor: ['M191 211Q233 167 209 122T228 51','#fff1a3'],
  musician: ['M54 164Q15 132 42 95T16 36','#ffe393'],
  navigator: ['M171 170Q205 147 243 153','#b6ffff'],
  promoter: ['M202 44Q249 60 242 17','#fff78d'],
  researcher: ['M190 40C169 14 230 22 201 1','#d8ffff'],
  secretary: ['M157 133Q190 129 208 100','#ffe8a5'],
  storyteller: ['M130 197C45 164 238 154 222 111Q217 102 200 96','#fff39c'],
  student: ['M192 211Q244 168 203 155T224 86','#ffeb98'],
  filmmaker: ['M95 183L184 137','#fff4bb'],
  roboticist: ['M232 91Q204 73 239 50','#85ffff'],
  archivist: ['M43 137Q16 111 28 94T13 52','#fff2ac'],
  cartographer: ['M203 142L213 132Q246 105 220 84','#ffec91'],
  tailor: ['M187 210C238 158 189 135 211 105','#fff4ce'],
  beekeeper: ['M218 176C168 151 254 143 230 109','#ffdd59'],
  soundengineer: ['M195 158Q244 134 229 79','#b8faff'],
  geologist: ['M175 166L190 115L199 126L216 89','#f8dfff'],
  thinker: ['M193 83Q239 107 236 51T185 35','#fff5c7']
};
function trail(name){
  const [route,color]=routes[name];
  const duration=name==='astronomer'||name==='dragon'?1.55:2.8;
  return Array.from({length:6},(_,i)=>`
    <g fill="${color}">
      <animateMotion path="${route}" dur="${duration}s" begin="-${(6-i)*.11}s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.12;.73;1" dur="${duration}s" begin="-${(6-i)*.11}s" repeatCount="indefinite"/>
      <circle r="${3.4-i*.48}"/>${i?'':'<circle r="7" opacity=".22"/><circle r="1.9" fill="white"/>'}
    </g>`).join('');
}
