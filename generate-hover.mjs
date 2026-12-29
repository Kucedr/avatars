// DiceBear Landscape, Squircles and Waves, CC0 1.0. https://www.dicebear.com/styles/
// Reuse the existing originals and fetch only missing seeds.
import {existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';

export const hoverStyles = {
  squircles: 'Dries Ida Ciara Elba Bodie Edith Agnes Rania Aster Basil Cleo Dune Ember Fern Gale Halo Indigo Jasper Kestrel Lyra Moss Nova Opal Pearl Quartz Reed Sol Terra Umber Vega Willow Zephyr',
  landscape: 'Duncan Isaac Cedric Emil Bram Eden Rocco Aspen Brook Canyon Delta Everest Fjord Glen Hazelwood Isle Juniper Kilimanjaro Lagoon Mesa Nimbus Oasis Pine Rain Ridge Sierra Summit Tundra Vale Willow Yarrow Zephyr',
  waves: 'Dov Iva Cyrus Eloise Brody Evelyn Ari Rania Aqua Bay Breeze Cascade Coral Cove Current Drift Foam Harbor Lagoon Marina Mist Ocean Pearl Reef Ripple Sail Shell Shore Spray Surf Tide Triton'
};

for (const [style, extra] of Object.entries(hoverStyles)) {
  const dir = `avatars/${style}`;
  const title = style[0].toUpperCase()+style.slice(1);
  const names = new Set([...readdirSync(dir).filter(f=>f.endsWith('.svg')).map(f=>f.slice(0,-4)), ...extra.split(' ')]);
  mkdirSync(dir+'/hover',{recursive:true});
  for(const name of names){
    const target = `${dir}/hover/${name}.svg`;
    if(existsSync(target)) continue;
    const source = `${dir}/${name}.svg`;
    const svg = existsSync(source) ? readFileSync(source,'utf8') :
      execFileSync('curl',['-fsS','--retry','2',`https://api.dicebear.com/11.x/${style}/svg?seed=${encodeURIComponent(name)}&animation=true`],{encoding:'utf8'});
    if(!svg.includes(`<dc:title>${title}</dc:title>`) || /<script|<foreignObject|\son\w+=|href="(?!#)/i.test(svg)) throw Error('Unexpected SVG for '+name);
    // An img cannot forward hover to the inner SVG. The gallery uses #play.
    const css = ':root:target,:root:has(.hover-area:hover){--motion:running}';
    // Some Landscape seeds omit the animated sun. Move ridges at different
    // speeds without replacing the original positioning transforms.
    const ridges = style === 'landscape' ? `<style>
      @media (prefers-reduced-motion:no-preference){
        @keyframes drift{to{translate:var(--distance) 0}}
        [data-dicebear-component^="hill"]{animation:drift 3s ease-in-out infinite alternate;--distance:2px}
        [data-dicebear-component="hill2"]{--distance:4px}
        [data-dicebear-component="hill3"]{--distance:6px}
        [data-dicebear-component="hill4"]{--distance:8px}
      }
    </style>` : '';
    const result = svg.replace('</defs>',ridges+'</defs>').replace('<svg ', '<svg id="play" ')
      .replaceAll('animation:', 'animation:var(--motion,paused) ')
      .replace('</style>', css+'</style>')
      .replace('</svg>', '<rect class="hover-area" width="100" height="100" fill="transparent"/></svg>');
    writeFileSync(target,result.trim()+'\n',{flag:'wx'});
  }
  console.log(names.size+' '+title);
}
