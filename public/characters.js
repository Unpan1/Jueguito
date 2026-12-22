export const choices={
  skin:['porcelana','arena','canela','cobre','ébano'],
  hair:['corto','ondulado','largo','rapado'],
  hairColor:['ébano','castaño','dorado','plata','violeta'],
  outfit:['violeta','verde','azul','coral','grafito'],
  accessory:['ninguno','gafas','redondas','sombrero']
};
export const defaultAvatar={skin:'arena',hair:'ondulado',hairColor:'ébano',outfit:'violeta',accessory:'ninguno'};
export function validAvatar(a) {
  return !!a && Object.entries(choices).every(([k,values])=>values.includes(a[k]));
}
export function cleanAvatar(a) {
  return validAvatar(a)?Object.fromEntries(Object.keys(choices).map(k=>[k,a[k]])):{...defaultAvatar};
}
const skins={
  porcelana:['#f5d5be','#dba88d'],arena:['#e8b48d','#c88b65'],canela:['#c98b62','#a86443'],
  cobre:['#a86a48','#864b34'],ébano:['#764b38','#583525']
};
const hairs={'ébano':['#292239','#453650'],castaño:['#68402d','#935d3b'],dorado:['#b77930','#e2ae57'],plata:['#77778d','#b8b9cd'],violeta:['#57358d','#8d60ce']};
const outfits={violeta:['#6741b0','#9872e0'],verde:['#207766','#45a78c'],azul:['#315ca0','#5c8cdb'],coral:['#b84f59','#e47e79'],grafito:['#38394f','#62647c']};
let serial=0;
export function character(a,{dealer=false}={}) {
  const v=cleanAvatar(a), id='char-'+(++serial);
  const [skin,shade]=skins[v.skin], [hair,shine]=hairs[v.hairColor], [coat,light]=dealer?['#27263e','#53516d']:outfits[v.outfit];
  const back=v.hair==='largo'?'<path d="M51 71 Q45 17 100 17 Q154 18 151 76 L160 144 Q126 157 100 139 Q70 158 40 140Z"/>':
    v.hair==='ondulado'?'<path d="M49 80 Q35 55 50 37 Q59 13 92 18 Q118 5 140 28 Q164 35 151 79 L142 105 L56 106Z"/>':
    '<path d="M49 70 Q46 22 99 18 Q153 18 151 71 L142 91 L56 91Z"/>';
  const fringe=v.hair==='rapado'?'<path d="M55 53 Q61 24 100 24 Q140 25 146 53 Q116 39 91 43 Q72 44 55 53Z"/>':
    v.hair==='largo'?'<path d="M53 71 Q46 34 77 24 Q114 9 140 32 Q153 45 147 71 Q137 48 115 39 Q94 60 58 61Z"/>':
    v.hair==='corto'?'<path d="M53 62 Q47 29 75 25 Q104 10 137 28 Q151 37 148 58 Q124 43 104 39 Q87 54 56 54Z"/>':
    '<path d="M51 66 Q41 42 62 31 Q69 17 90 22 Q108 9 128 23 Q151 24 151 50 L147 65 Q136 49 122 43 Q106 55 94 47 Q77 62 56 58Z"/>';
  const hat=v.accessory==='sombrero'?'<g><path d="M55 38 Q62 8 99 10 Q136 8 146 38Z" fill="#4c357b"/><path d="M58 33 Q100 23 143 33 L145 40 H56Z" fill="#e6b86f"/><ellipse cx="100" cy="40" rx="53" ry="7" fill="#604596"/></g>':'';
  const glasses=v.accessory==='gafas'?'<g fill="#b8d5f0" fill-opacity=".26" stroke="#363047" stroke-width="3"><rect x="62" y="72" width="31" height="20" rx="6"/><rect x="107" y="72" width="31" height="20" rx="6"/><path d="M93 79 Q100 75 107 79 M55 74 L62 78 M138 78 L146 74" fill="none"/></g>':
    v.accessory==='redondas'?'<g fill="#c6e3f1" fill-opacity=".24" stroke="#bc8a45" stroke-width="3"><circle cx="79" cy="82" r="15"/><circle cx="121" cy="82" r="15"/><path d="M94 80 Q100 76 106 80 M55 75 L64 79 M136 79 L145 75" fill="none"/></g>':'';
  return `<svg class="character-art" viewBox="0 0 200 200" role="img" aria-label="${dealer?'Crupier':'Personaje'}">
    <defs>
      <linearGradient id="${id}-coat" x1="0" x2="1" y1="0" y2="1"><stop stop-color="${light}"/><stop offset="1" stop-color="${coat}"/></linearGradient>
      <linearGradient id="${id}-skin" x1="0" x2=".9" y1="0" y2="1"><stop stop-color="${skin}"/><stop offset="1" stop-color="${shade}"/></linearGradient>
    </defs>
    <g fill="${hair}">${back}</g>
    <path d="M14 200 Q17 151 65 140 L83 132 H117 L136 140 Q183 151 186 200Z" fill="url(#${id}-coat)"/>
    <path d="M81 117 L79 143 Q100 163 121 143 L119 116Z" fill="url(#${id}-skin)"/>
    <path d="M73 141 L100 179 L128 141 L115 135 Q100 151 85 135Z" fill="#f1e6dd"/>
    <path d="M67 139 L49 152 L68 161 L60 169 L94 200 H101 L79 145Z M133 139 L151 152 L132 161 L140 169 L106 200 H99 L121 145Z" fill="${coat}" stroke="${light}" stroke-width="2"/>
    <g fill="${skin}"><ellipse cx="55" cy="84" rx="8" ry="12"/><ellipse cx="145" cy="84" rx="8" ry="12"/></g>
    <path d="M55 62 Q56 30 100 29 Q145 31 145 64 L141 98 Q137 121 113 134 Q100 140 87 133 Q62 120 58 98Z" fill="url(#${id}-skin)"/>
    <path d="M66 70 Q78 65 90 70 M110 70 Q122 65 134 70" fill="none" stroke="${hair}" stroke-width="4" stroke-linecap="round"/>
    <g fill="#fff4e9"><path d="M65 82 Q77 72 90 82 Q77 91 65 82Z"/><path d="M110 82 Q123 72 135 82 Q122 91 110 82Z"/></g>
    <g fill="#382b3a"><ellipse cx="79" cy="82" rx="4.4" ry="6"/><ellipse cx="121" cy="82" rx="4.4" ry="6"/></g>
    <g fill="#fff"><circle cx="80" cy="80" r="1.5"/><circle cx="122" cy="80" r="1.5"/></g>
    <path d="M99 84 L94 100 Q100 104 106 100" fill="none" stroke="${shade}" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M87 112 Q100 121 113 111 Q101 127 87 112Z" fill="#994e50"/>
    <g fill="${hair}">${fringe}</g>
    ${v.hair!=='rapado'?`<path d="M66 39 Q82 26 99 29 M106 26 Q125 24 137 37" fill="none" stroke="${shine}" stroke-width="4" stroke-linecap="round" opacity=".8"/>`:''}
    ${glasses}${hat}
    ${dealer?'<path d="M88 147 L99 152 L112 146 L112 158 L100 154 L88 159Z" fill="#d6a75c"/><circle cx="100" cy="153" r="3" fill="#f4d596"/>':'<circle cx="100" cy="173" r="3" fill="#e4bd79"/>'}
    <path d="M139 169 L154 169 L151 175 L141 175Z" fill="#e8c67d" opacity=".9"/>
  </svg>`;
}
