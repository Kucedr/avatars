import { mint as accent } from './palette.mjs';

const ink = '#342a28';
const paper = '#ffd2ab';
const outline = `stroke="${ink}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"`;
const path = (d, fill = 'none') => `<path d="${d}" fill="${fill}" ${outline}/>`;
const dot = (x,y,r,fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const both = draw => [-1,1].map(s => draw(s)).join('');
const hair = ink;
const jacket = ink;
const portraits = {
  Neo: {
    hair: path('M21 51Q13 33 23 24L19 21L31 20Q42 7 62 14L74 11L71 18Q88 23 78 52L72 45L69 32Q53 39 40 31L29 37L26 48Z',hair),
    lenses:'M3 0Q4-6 21-4L23-2Q22 6 11 6Q4 6 3 0Z',
    coat:path('M9 104Q9 88 31 84L26 71L74 71L69 84Q91 88 91 104',hair)
      + path('M31 80L50 90L69 80M50 90V101') + dot(55,94,1.5,accent)
  },
  Trinity: {
    hair:path('M22 51C9 25 30 9 53 11Q87 12 78 52L72 47L69 30Q44 41 30 33L26 53Z',hair),
    lenses:'M3 0Q7-6 24-6Q22 5 11 6Q5 6 3 0Z',
    coat:path('M8 104Q10 86 31 84L25 74L75 74L69 84Q90 86 92 104',hair)
      + path('M31 80L50 100L69 80L50 87Z',accent),
    detail:both(s=>dot(50+s*29,62,2.1,paper)) + path('M43 66Q50 69 57 66Q50 75 43 66',ink)
  },
  Morpheus: {
    hair:'',
    lenses:'M3 0a10 10 0 1 0 20 0a10 10 0 1 0-20 0',
    coat:path('M6 105Q8 89 29 85L19 68L81 68L71 85Q92 89 94 105',ink)
      + path('M29 78L50 102L71 78Z',accent) + path('M23 84L39 99M77 84L61 99'),
    detail:path('M44 74L50 72L56 74L53 79H47Z',hair)
  },
  'Agent Smith': {
    hair:path('M22 49Q12 25 31 20Q51 6 76 21L73 23Q84 31 77 50L73 45Q72 20 57 31Q50 35 42 30Q28 22 27 46Z',ink),
    lenses:'M3-4H23L21 5H5Z',
    coat:path('M7 105Q9 80 50 80T93 105',jacket) + path('M31 81L50 107L69 81Z',accent)
      + path('M45 85H55L52 91L56 101H44L48 91Z',hair),
    detail:`<path d="M80 53C91 54 83 63 86 67S92 75 82 82" stroke="${paper}" stroke-width="3" fill="none"/>`+dot(80,54,3,paper)
  },
  'The Oracle': {
    hair:path('M22 52Q10 43 18 34Q13 24 27 22Q27 11 40 15Q50 4 60 14Q76 10 75 23Q89 25 82 39Q86 48 77 52L72 39Q62 42 59 32Q48 42 40 34Q37 42 28 40Z',ink),
    coat:path('M7 105Q10 80 50 80T93 105',accent) + path('M30 81Q50 108 70 81L78 86L73 105H27L22 86Z',paper)
      + both(s=>dot(50+s*15,96,3,accent)),
    detail:both(s=>dot(50+s*29,63,3.8,accent)+dot(50+s*11,51,4,ink)+dot(49+s*11,50,1.4,paper))
      +path('M34 43q5-4 10-1M56 42q5-3 10 1M42 65Q50 68 58 65Q50 76 42 65Z',ink)
  }
};

const complexions = ['#efb88e', '#ffcfad', '#ac6749', '#efbe99', '#c57c54'];
export const matrix = Object.entries(portraits).map(([name,p],i)=>{
  const skin = complexions[i];
  const shades = p.lenses ? path('M46 48q4-3 8 0') + both(s =>
    `<g transform="translate(50 48) scale(${s} 1)">${path(p.lenses,ink)}<path d="M8 2l4-5h5l-4 5Z" fill="${accent}"/></g>`) : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="${name}">
    <rect width="100" height="100" fill="${accent}"/>${path('M39 64L38 85Q50 94 62 85L61 64Z',skin)}
    ${p.coat}
    ${both(s=>`<circle cx="${50+s*28}" cy="54" r="6" fill="${skin}" ${outline}/>`)}
    ${path('M22 46C22 4 78 4 78 46L74 60Q72 69 57 77Q50 80 43 77Q28 69 26 60Z',skin)}
    ${p.hair}
    ${path('M49 51L47 59L52 60')}
    ${p.lenses ? path('M31 42Q37 39 44 42M56 42Q63 39 69 42') : ''}
    ${path('M43 66Q50 69 57 66')}
    ${shades}${p.detail??''}
  </svg>`;
  return { name, svg: svg.replaceAll(paper, skin).replace(/^ +$/gm, '') };
});
