/* Passive ring and an external electro-optic comb. All wires and instruments are editable SVG. */
const combColors=['#264697','#1c65ba','#078dc6','#0da9c2','#00b5ab','#0cae7f','#65b846','#a8c426','#f4b317','#fa891c','#ed651f','#db3d27','#bc223c']
function device(l){
  return `<image data-image="chip" x="0" y="33" width="440" height="270"/>
    <g transform="translate(60 57) skewY(-11)">
      <rect width="274" height="77" rx="5" fill="#eaf3f9" fill-opacity=".87" stroke="#85a7bf"/>
      ${txt(13,20,l('Input comb','输入频梳'),15)}${txt(261,20,'25 GHz',15,'end')}
      ${combColors.map((color,i)=>path(`M${17+i*20} 65v${-tooth(i)*35}`,color,4,'class="tooth"')+path(`M${7+i*20} 65h20`,color,3)).join('')}
    </g>
    ${path('M61 137L36 92H6M219 187L332 141H429M280 181L339 251H435M166 226L124 290H25','#253946',1.5,'class="leaders"')}
    ${txt(5,86,l('Au pad','金焊盘'),15)}${txt(432,135,l('TiN heater','TiN 加热器'),15,'end','class="heater-label"')}
    ${txt(435,268,l('Si₃N₄ ring','氮化硅微环'),15,'end')}${txt(24,284,l('Bus','总线波导'),15)}`
}
function crossSection(l,uid){
  return `${label(146,20,l('Waveguide stack','波导截面'),'class="stack-label"')}
    <g class="stack" stroke="#3e566b" stroke-width="1.1">
    <rect x="24" y="145" width="169" height="24" fill="#455970"/>
    <rect x="24" y="118" width="169" height="27" fill="#b1cee7"/>
    <rect x="24" y="55" width="169" height="63" fill="#e6f1fa"/>
    <rect x="64" y="94" width="90" height="24" fill="#157e91"/>
    <rect x="79" y="44" width="59" height="11" fill="#d69742"/></g>
    ${[[48,109,'TiN'],[75,164,'SiO₂'],[106,111,'Si₃N₄'],[132,169,'SiO₂'],[156,174,'Si']].map(([y,x,s])=>path(`M${x} ${y}H211`,'#617585')+txt(216,y+5,s,16)).join('')}
    <image data-image="mode" x="24" y="182" width="169" height="99" preserveAspectRatio="none"/>
    <rect x="77" y="217" width="63" height="29" fill="none" stroke="white" stroke-dasharray="4 3" stroke-width="1.5"/>
    <defs><linearGradient id="${uid}-intensity" x2="0" y1="1" y2="0">
      ${inks.map((color,j)=>`<stop offset="${j/(inks.length-1)}" stop-color="${color}"/>`).join('')}
    </linearGradient></defs>
    <rect x="202" y="182" width="10" height="99" fill="url(#${uid}-intensity)"/>
    ${txt(219,195,'1',14)}${txt(219,281,'0',14)}
    <g transform="translate(257 232) rotate(-90)">${label(0,0,l('Intensity','归一化光强'))}</g>`
}
function principle(l){
  return `<g class="waveguide" fill="none" stroke="#167d96" stroke-width="12">
    <circle cx="163" cy="95" r="74"/><path d="M20 187H306"/></g>
    ${path('M24 187H302M163 169A74 74 0 1 0 89 95','#f59827',3.5,'class="ray" pathLength="1000" stroke-dasharray="1000"')}
    <g fill="#d8461e"><path d="M52 178l18 9-18 9zM256 178l18 9-18 9ZM228 84l9-17 9 17Z"/></g>
    ${label(163,88,l('Resonance','谐振条件'),'class="ring-label"')}
    ${label(163,114,'mλ = n<tspan baseline-shift="sub" font-size="12">eff</tspan> L')}
    ${txt(19,169,l('Input','输入'))}${txt(306,169,l('Through','直通端'),16,'end')}
    ${path('M20 262H304','#495b6e')}
    ${range(9,j=>path(`M${34+j*32} 262v-28`,combColors[j+2],3.5))}
    ${range(3,j=>path(`M${24+128*j} 223L${34+128*j} 238L${44+128*j} 223`,'#1b354a',2.5,'class="resonance"'))}
    ${label(163,286,l('FSR = 4 × comb spacing','自由光谱范围为四倍梳齿间距'))}`
}
function setup(l) {
  const wire='#00857d',light='#ed891b',black='#1a3042'
  const box=(x,y,w,h,s)=>`<g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" stroke="${black}" stroke-width="2.3"/>${s?label(x+w/2,y+h/2+5,s):''}</g>`
  const link=(d,c=light)=>path(d,c,3.5,'class="wire" pathLength="1000" stroke-dasharray="1000"')
  const signal=(x,y,output=false)=>`<g transform="translate(${x} ${y})">${range(9,j=>path(`M${j*8} 0v${-26*tooth(j+2)*(output&&j%4===0?.1:1)}`,combColors[j+2],3))}${path('M-6 0H72')}</g>`
  return `${txt(32,19,l('Optical test bench','光学测试系统'),17,'start','class="bench-label"')}
    ${link('M320 14h32')}${txt(360,19,l('Optical','光路'),15)}
    ${link('M446 14h32',wire)}${txt(486,19,l('Electrical','电路'),15)}
    ${link('M56 120H518')}${link('M141 77V108M369 76V90H349V102M369 90H391V102',wire)}
    ${link('M448 120V185H473')}${link('M494 185H531',wire)}
    ${box(9,97,82,46,'')}${label(50,115,l('Tunable','可调谐'))}${label(50,134,l('laser','激光器'))}
    ${box(103,42,76,36,'')}${txt(143,65,'RF')}${path('M112 59h7l4-7 6 14 4-7','#1c3f5f',1.6)}
    ${box(115,104,52,32,'PM')}${label(141,166,'25 GHz')}
    <g stroke="${light}" fill="none" stroke-width="3">${range(3,j=>`<circle cx="${207+20*j}" cy="110" r="10"/>`)}</g>
    ${box(194,118,66,6,'')}${label(227,146,'PC')}${signal(206,78)}
    ${box(319,42,100,34,l('Heater','加热驱动'))}
    <rect x="305" y="98" width="119" height="58" rx="4" fill="#e8f4f6" stroke="#25586c" stroke-width="2"/>
    ${path('M349 98V108H358M391 98V108H382',wire,2)}
    <circle cx="370" cy="118" r="16" fill="none" stroke="#087990" stroke-width="4"/>
    ${path('M305 120H329Q341 120 341 132V140H400Q410 140 410 120H424',light,3.5,'class="optical-link"')}
    ${label(367,178,l('Si₃N₄ chip','氮化硅芯片'))}
    <circle cx="448" cy="120" r="5" fill="${black}"/>
    ${box(484,82,90,67,'')}${signal(496,119,true)}${label(529,140,'OSA')}
    ${path('M473 174V196H483A11 11 0 0 0 483 174Z',black,2.5)}${txt(462,214,'PD')}
    ${box(521,166,54,38,'')}${path('M527 193H537Q541 174 550 174H569',wire,2.3)}
    ${label(548,222,l('Scope','示波器'))}
    ${txt(14,213,l('RF off for wavelength scans','扫波长时关闭射频调制'),15)}`
}
function spectra(l){
  const w=418, pos=n=>w*(n+175)/350
  const line=range(1401,i=>{
    const x=-175+.25*i
    return `${i?'L':'M'}${pos(x).toFixed(2)} ${(103+65*(1-combTransmission(x))).toFixed(2)}`
  })
  return `<g transform="translate(63 0)">
    ${[-100,0,100].map(n=>`<rect x="${pos(n)-10}" y="25" width="20" height="150" fill="#d4ecde"/>`+txt(pos(n),17,`m ${n===0?'':n>0?'+ 1':'− 1'}`,14,'middle')).join('')}
    ${path(`M0 24V87H${w}M0 99V175H${w}`)}
    ${range(13,j=>path(`M${pos((j-6)*25)} 87v${-tooth(j)*58}`,combColors[j],4,'class="tooth"'))}
    ${[-150,-100,-50,0,50,100,150].map(n=>txt(pos(n),194,n.toString().replace('-','−'),14,'middle')).join('')}
    ${[31,87,104,169].map((y,j)=>txt(-8,y+4,1-j%2,14,'end')).join('')}
    <g transform="translate(-33 56) rotate(-90)">${label(0,0,l('Input','输入'))}</g>
    <g transform="translate(-33 139) rotate(-90)">${label(0,0,l('Trans.','透射率'))}</g>
    <g class="series">${path(line,'#bb3a26',2.5)}</g>
    ${txt(12,154,'8 mW',14)}
    ${label(w/2,218,l('Frequency offset (GHz)','频率偏移 (GHz)'),'class="axis-label"')}</g>`
}
