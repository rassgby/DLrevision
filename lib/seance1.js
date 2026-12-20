/* eslint-disable */
// @ts-nocheck

export const sig=z=>1/(1+Math.exp(-z));
export const f2=v=>(Math.abs(v)<0.005?0:v).toFixed(2).replace('-','−');
export const fm=(v,d)=>(Math.abs(v)<.5*10**-d?0:v).toFixed(d).replace('-','−');
export const ease=x=>1-Math.pow(1-Math.min(1,Math.max(0,x)),3);
const easeB=x=>{x=Math.min(1,Math.max(0,x));const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
/* ---------- briques SVG ---------- */
const G=(on,d=0,c='a')=>on?` class="${c}" style="animation-delay:${d}ms"`:'';
const T=(x,y,t,c='')=>`<text x="${x}" y="${y}" class="${c}">${t}</text>`;
const R=(x,y,w,h,c='bx',r=10)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${c}"/>`;
const AR=(x1,y1,x2,y2,c='ln',m='ar')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${c}" marker-end="url(#${m})"/>`;
const CU=(x,y,a,b,dec,c,delay=0,suf='')=>`<text x="${x}" y="${y}" class="${c}" data-cu="${a}|${b}|${dec}|${delay}|${suf}">${fm(a,dec)}${suf}</text>`;
const MV=(path,dur,begin=0,r=6,fill='var(--sun)',rep='indefinite')=>`<circle r="${r}" fill="${fill}" stroke="var(--ink)" stroke-width="1.2" visibility="hidden"><set attributeName="visibility" to="visible" begin="${begin}s"/><animateMotion dur="${dur}s" begin="${begin}s" repeatCount="${rep}" fill="freeze" path="${path}"/></circle>`;
const ring=(x,y,r,col='var(--sun)',d=0)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${col}" stroke-width="3" class="pulse" style="animation-delay:${d}ms"/>`;
export const DEFS=`<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" class="mk"/></marker><marker id="arb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" class="mkb"/></marker><linearGradient id="gauge" x1="0" x2="1"><stop offset="0" stop-color="#0f9488"/><stop offset=".5" stop-color="#e9d9a8"/><stop offset="1" stop-color="#df444b"/></linearGradient><clipPath id="pc"><rect x="60" y="50" width="300" height="300" rx="8"/></clipPath></defs>`;
export const recap=it=>it.map((t,i)=>`<g${G(1,i*180,'sl')}>${R(40,40+i*66,560,52,'bx',12)}<circle cx="72" cy="${66+i*66}" r="12" class="ok pop" style="animation-delay:${i*180+250}ms"/><path d="M66,${66+i*66}l4,4l8,-8" class="tick d" pathLength="1000" style="animation-delay:${i*180+450}ms;animation-duration:.5s"/>${T(96,71+i*66,t,'rc')}</g>`).join('');
const ellP=(cx,cy,rx,ry)=>`M${cx-rx},${cy} a${rx},${ry} 0 1,0 ${2*rx},0 a${rx},${ry} 0 1,0 ${-2*rx},0`;

/* ---------- leçon 1 ---------- */
function sc1(s){
  if(s===0) return `<g${G(1,0,'pop')}><ellipse cx="320" cy="210" rx="295" ry="175" fill="var(--blue)" fill-opacity=".07" stroke="var(--blue)" stroke-opacity=".35"/></g>${T(320,64,'Intelligence artificielle','lb c a')}<g${G(1,150)}>${T(320,84,'années 1950','sm c')}</g>
  <g${G(1,400,'pop')}><ellipse cx="320" cy="238" rx="200" ry="126" fill="var(--blue)" fill-opacity=".13" stroke="var(--blue)" stroke-opacity=".5"/></g><g${G(1,550)}>${T(320,138,'Machine learning','lb c')}${T(320,158,'années 1980','sm c')}</g>
  <g${G(1,800,'pop')}><ellipse cx="320" cy="266" rx="112" ry="70" class="bxb breath"/></g><g${G(1,1000)}>${T(320,262,'Deep learning','lb c inv')}${T(320,284,'années 2010','c inv')}</g>
  ${MV(ellP(320,210,295,175),9,1.2,5)}${MV(ellP(320,238,200,126),6,1.5,5,'var(--paper)')}${MV(ellP(320,266,112,70),3.5,1.8,5,'var(--sun)')}`;
  if(s===1){
    const X=[32,182,332,482];let px='';
    for(let r=0;r<8;r++)for(let c=0;c<8;c++){let v=Math.hypot(c-3.5,r-3.5)<3.7?.22:.05;if(r===2&&(c===2||c===5))v=.9;if(r===4&&(c===3||c===4))v=.5;if(r===5&&c>1&&c<6)v=.85;px+=`<rect x="${39+c*14}" y="${68+r*14}" width="13" height="13" fill="var(--ink)" fill-opacity="${v}" class="pop" style="animation-delay:${(r+c)*45}ms"/>`}
    let ed='';for(let i=0;i<12;i++){const cx=X[1]+21+(i%4)*28,cy=86+Math.floor(i/4)*36,a=i*37*Math.PI/180;ed+=`<line x1="${cx-9*Math.cos(a)}" y1="${cy-9*Math.sin(a)}" x2="${cx+9*Math.cos(a)}" y2="${cy+9*Math.sin(a)}" stroke="var(--blue)" stroke-width="3" stroke-linecap="round" pathLength="1000" class="d" style="animation-delay:${700+i*60}ms;animation-duration:.5s"/>`}
    const cap=['pixels','contours','yeux, nez, bouche','visages'],lay=['entrée','couche 1','couche 2','couche 3'];
    const panels=X.map((x,i)=>`<g${G(1,i*250)}>${R(x,56,126,136)}${T(x+63,214,cap[i],'lb c')}${T(x+63,232,lay[i],'sm c')}</g>`).join('');
    const arr=X.slice(0,3).map((x,i)=>`<g${G(1,500+i*250)}>${AR(x+130,124,x+146,124)}</g>`).join('');
    const parts=`<g class="pop" style="animation-delay:1500ms"><ellipse cx="364" cy="96" rx="11" ry="7" fill="var(--ink)"/></g><g class="pop" style="animation-delay:1650ms"><ellipse cx="424" cy="96" rx="11" ry="7" fill="var(--ink)"/></g><path d="M394,108 L386,136 H402" class="ln d" pathLength="1000" stroke-width="3" style="animation-delay:1800ms;animation-duration:.6s"/><path d="M366,160 Q394,180 422,160" class="ln d" pathLength="1000" stroke-width="3.4" style="animation-delay:1950ms;animation-duration:.6s"/>`;
    const face=`<g class="pop" style="animation-delay:2300ms"><circle cx="545" cy="124" r="50" fill="var(--soft)" stroke="var(--blue)" stroke-width="2"/><ellipse cx="528" cy="112" rx="7" ry="5" fill="var(--ink)"><animate attributeName="ry" values="5;5;.6;5" keyTimes="0;.9;.95;1" dur="3s" repeatCount="indefinite"/></ellipse><ellipse cx="562" cy="112" rx="7" ry="5" fill="var(--ink)"><animate attributeName="ry" values="5;5;.6;5" keyTimes="0;.9;.95;1" dur="3s" repeatCount="indefinite"/></ellipse><path d="M545,118 l-6,16 h12" class="ln" stroke-width="2.4"/><path d="M527,146 Q545,160 563,146" class="ln" stroke-width="2.6"/></g>${ring(545,124,50,'var(--blue)',2600)}`;
    let wv='';for(let k=0;k<=56;k++){const x=X[0]-40+k*4;wv+=(k?'L':'M')+x+','+(307-9*Math.sin(2*Math.PI*x/40)).toFixed(1)}
    const au=['forme d’onde','phonèmes','mots','phrases'];
    const audio=`<g${G(1,2700)}>${T(32,270,'Même idée pour l’audio','sm')}${X.map((x,i)=>R(x,282,126,50)+(i?T(x+63,312,au[i],'c'):'')).join('')}<clipPath id="wc"><rect x="${X[0]+8}" y="286" width="110" height="42"/></clipPath><g clip-path="url(#wc)"><path d="${wv}" class="lnb" stroke-width="2"><animateTransform attributeName="transform" type="translate" from="0 0" to="-40 0" dur="1s" repeatCount="indefinite"/></path></g>${X.slice(0,3).map(x=>AR(x+130,307,x+146,307)).join('')}${T(95,350,au[0],'sm c')}</g>`;
    return MV('M100,124 L560,124',2.6,2.6,6)+MV('M100,307 L560,307',2.6,3,5)+panels+px+ed+parts+face+arr+audio;
  }
  if(s===2) return `${T(40,70,'Erreur top-5 au concours ImageNet','lb a')}<g${G(1,150)}>${T(40,128,'Avant 2012','')}</g><rect x="170" y="102" width="390" height="44" rx="8" fill="#d9d0c2" class="grow"/>${T(548,130,'≈ 26 %','lb e a')}
  <g${G(1,400)}>${T(40,218,'AlexNet, 2012','lb')}</g><rect x="170" y="192" width="225" height="44" rx="8" class="bxb shrink" style="--f:1.733"/>${CU(383,220,26,15,0,'lb e inv',600,' %')}
  <line x1="560" x2="560" y1="96" y2="150" class="dash a" style="animation-delay:600ms"/><path d="M560,170 C 520,175 440,185 400,195" class="lnb d" pathLength="1000" marker-end="url(#arb)" style="animation-delay:1200ms;animation-duration:1s"/>
  <g${G(1,2000)}>${T(170,296,'−11 points d’un coup','big acc')}${T(170,322,'un réseau profond, entraîné sur GPU','sm')}</g>${ring(392,214,26,'var(--blue)',2200)}`;
  if(s===3) return `${AR(80,350,604,350)}${AR(80,350,80,46)}${T(600,378,'Quantité de données','sm e')}${T(92,58,'Performance','sm')}
  <path id="c1" d="M82,330 C200,250 260,212 590,205" pathLength="1000" class="ln d" stroke-width="2.6"/>
  <path d="M82,336 C230,252 320,168 590,160" pathLength="1000" class="d" fill="none" stroke="var(--blue)" stroke-opacity=".55" stroke-width="3" style="animation-delay:.5s"/>
  <path d="M82,340 C280,300 360,140 590,74" pathLength="1000" class="d" fill="none" stroke="var(--blue)" stroke-width="4" style="animation-delay:1s"/>
  <line y1="60" y2="350" class="dash" visibility="hidden"><set attributeName="visibility" to="visible" begin="2.4s"/><animate attributeName="x1" values="82;590" dur="4s" begin="2.4s" repeatCount="indefinite"/><animate attributeName="x2" values="82;590" dur="4s" begin="2.4s" repeatCount="indefinite"/></line>
  ${MV('M82,330 C200,250 260,212 590,205',4,2.4,6,'var(--mute)')}${MV('M82,336 C230,252 320,168 590,160',4,2.4,6,'#94acf0')}${MV('M82,340 C280,300 360,140 590,74',4,2.4,7,'var(--blue)')}
  <g${G(1,1400)}>${T(588,195,'ML classique','sm e')}${T(588,150,'Petit réseau','e acc')}</g><g${G(1,1900,'pop')}>${T(588,66,'Grand réseau','lb e acc')}</g><g${G(1,600)}>${T(104,300,'peu de données :','sm')}${T(104,318,'tout se vaut','sm')}</g>`;
  if(s===4){
    let cyl='';for(let k=2;k>=0;k--){const y=96+k*38;cyl+=`<g class="a" style="animation-delay:${(2-k)*220}ms"><path d="M68,${y} v30 a52,14 0 0 0 104,0 v-30" class="bx"/><ellipse cx="120" cy="${y}" rx="52" ry="14" fill="var(--soft)" stroke="var(--blue)" stroke-width="1.5"/></g>`}
    let bits='';for(let i=0;i<6;i++){const x=88+i*12;bits+=`<rect x="${x}" width="7" height="7" rx="1.5" fill="var(--blue)"><animate attributeName="y" values="40;92" dur="1.1s" begin="${.9+i*.18}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="1.1s" begin="${.9+i*.18}s" repeatCount="indefinite"/></rect>`}
    let pins='';for(let i=0;i<5;i++){const p=282+i*19,q=112+i*19;pins+=`<path d="M${p},88v12M${p},200v12M258,${q}h12M370,${q}h12" stroke="var(--blue)" stroke-width="2.6" class="blink" style="animation-delay:${i*.18}s"/>`}
    const al=['ReLU','Dropout','BatchNorm','Adam'].map((n,i)=>`<g class="sl" style="animation-delay:${900+i*180}ms">${R(455,92+i*34,130,26,'pill',13)}${T(520,110+i*34,n,'c')}</g>`).join('');
    const tt=[[120,'Données massives','Internet, smartphones, IoT','ImageNet, COCO'],[320,'Puissance de calcul','GPU (CUDA), TPU','clusters dans le cloud'],[520,'Algorithmes','activations, régularisation','optimiseurs']];
    const lab=tt.map(([x,a,b,c],i)=>`<g${G(1,i*300+150)}>${T(x,262,a,'lb c')}${T(x,286,b,'sm c')}${T(x,306,c,'sm c')}</g>`).join('');
    return `${bits}${cyl}<g${G(1,400,'pop')}>${R(270,100,100,100)}${R(290,120,60,60,'bxb breath',8)}${T(320,155,'GPU','lb c inv')}</g>${pins}${al}${lab}
    <path d="M120,316 C120,340 300,332 316,348 M320,316 L320,346 M520,316 C520,340 340,332 324,348" class="lnb flow" style="animation:flow .9s linear infinite, fi .4s 1.6s both"/><g class="pop" style="animation-delay:2000ms">${R(220,350,200,32,'bxb',16)}${T(320,371,'le décollage, 2010–2012','c inv')}</g>`;
  }
  if(s===5){
    const rows=[['Image','CNN','Chat / chien'],['Audio','RNN / Transformer','Texte'],['Texte (EN)','Seq2Seq','Texte (FR)']];
    return `${T(110,62,'Entrée X','lb c')}${T(320,62,'Modèle','lb c')}${T(530,62,'Sortie Y','lb c')}`+rows.map((r,i)=>{const y=92+i*92,c=y+28;return `<g${G(1,i*250)}>${R(30,y,160,56)}${T(110,y+33,r[0],'c')}${AR(194,c,236,c)}${AR(404,c,446,c)}</g>${MV(`M190,${c} L450,${c}`,1.8,.9+i*.5,7,'var(--sun)')}<g${G(1,i*250)}>${R(240,y,160,56,'bxb breath')}${T(320,y+33,r[1],'c inv')}${R(450,y,160,56)}${T(530,y+33,r[2],'c')}</g>`}).join('');
  }
  return '';
}

/* ---------- leçon 2 ---------- */
function rng(s){return()=>(s=(s*16807)%2147483647)/2147483647}
function sc2(s){
  if(s===0){
    const cells=[[250,140,34,26],[360,120,30,24],[410,215,38,28],[300,232,32,30],[212,252,28,22],[350,305,34,26],[445,300,26,20],[244,322,30,24],[468,160,24,20],[196,176,22,18]];
    return `<circle cx="320" cy="210" r="160" fill="var(--paper)" stroke="#d9d0c2" stroke-width="10" class="pop"/>`+cells.map(([x,y,a,b],i)=>`<g class="pop" style="animation-delay:${200+i*80}ms"><ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" class="cell"><animate attributeName="rx" values="${a};${a*1.07};${a}" dur="${2.6+i*.3}s" repeatCount="indefinite"/><animate attributeName="ry" values="${b};${b*.94};${b}" dur="${2.6+i*.3}s" repeatCount="indefinite"/></ellipse><ellipse cx="${x+3}" cy="${y-2}" rx="${a*.32}" ry="${b*.36}" class="nuc"/></g>`).join('')+
    `<circle r="50" class="ring" stroke-width="3" visibility="hidden"><set attributeName="visibility" to="visible" begin="1s"/><animateMotion dur="2.6s" begin="1s" fill="freeze" path="M250,140 L360,120 L300,232 L410,215" keyPoints="0;.33;.66;1" keyTimes="0;.3;.65;1" calcMode="linear"/><set attributeName="stroke" to="var(--blue)" begin="3.6s"/></circle><circle cx="250" cy="140" r="50" class="ring" stroke-width="3" visibility="visible"><set attributeName="visibility" to="hidden" begin="1s"/></circle>
    <g class="a" style="animation-delay:3600ms"><path d="M455,190 L520,120" class="lnb"/>${T(524,112,'une cellule :','lb')}${T(524,132,'on la mesure','sm')}</g>${T(320,394,'Lame de biopsie vue au microscope','sm c')}`;
  }
  if(s===1){
    const rows=[['Rayon (mm)','17.99'],['Texture (écart-type)','10.38'],['Périmètre (mm)','122.8'],['… 27 autres','…']];
    const vy=[104,148,192,236,280];
    let t=`<g class="a">${R(30,70,270,210)}${T(46,96,'Mesure','sm')}${T(284,96,'Valeur','sm e')}</g>`;
    rows.forEach((r,i)=>{const y=130+i*42,ty=i<3?vy[i]:vy[4],k1=(.12+i*.17).toFixed(2),k2=(.12+i*.17+.2).toFixed(2);
      t+=`<g${G(1,200+i*150)}><line x1="30" x2="300" y1="${y-24}" y2="${y-24}" stroke="var(--line)"/>${T(46,y,r[0])}${T(284,y,r[1],'mono e')}</g><path d="M304,${y-5} C370,${y-5} 380,${ty-5} 440,${ty-5}" class="dash a" style="animation-delay:${600+i*500}ms"/>`;
      t+=`<text class="mono c acc" x="0" y="0">${r[1]}<animateMotion dur="3.4s" fill="freeze" keyPoints="0;0;1;1" keyTimes="0;${k1};${k2};1" calcMode="linear" path="M262,${y} C370,${y} 400,${ty} 480,${ty}"/></text>`;
    });
    const lab=['x₁','x₂','x₃','⋮','x₃₀'];
    t+=`<g class="a" style="animation-delay:300ms"><path d="M452,80 h-10 v220 h10 M508,80 h10 v220 h-10" class="ln" stroke="var(--ink)" stroke-width="2"/>${lab.map((l,i)=>i===3?T(480,vy[i],l,'lb c'):T(430,vy[i],l,'sm e')).join('')}</g><g class="pop" style="animation-delay:3200ms">${T(480,334,'x','big c')}${T(480,358,'n_x = 30','sm c')}</g>${ring(480,190,60,'var(--blue)',3400)}`;
    return t;
  }
  if(s===2){
    const vals=['17.99','10.38','122.8','⋮','…'];
    return `<g${G(1)}><path d="M180,70 h-10 v230 h10 M270,70 h10 v230 h-10" class="ln" stroke="var(--ink)" stroke-width="2"/>${vals.map((v,i)=>`<g class="a" style="animation-delay:${i*120}ms">${T(225,98+i*46,v,'mono c')}</g>`).join('')}${T(225,338,'x ∈ ℝ³⁰','big c')}${T(225,362,'30 mesures','sm c')}</g>
    <g${G(1,500)}>${T(470,110,'y ∈ {0, 1}','big c')}</g><g class="sl" style="animation-delay:800ms">${R(370,140,200,64,'bx',14)}<circle cx="402" cy="172" r="14" class="pb"/>${T(424,168,'y = 0','lb')}${T(424,188,'bénigne','sm')}</g>${ring(402,172,14,'var(--ben)',1200)}
    <g class="sl" style="animation-delay:1100ms">${R(370,220,200,64,'bx',14)}<circle cx="402" cy="252" r="14" class="pm"/>${T(424,248,'y = 1','lb')}${T(424,268,'maligne','sm')}</g>${ring(402,252,14,'var(--mal)',2100)}
    <path d="M282,185 C320,185 330,200 366,200" class="lnb flow a" style="animation-delay:1500ms"/><g class="pop" style="animation-delay:1800ms">${T(470,330,'un exemple = (x, y)','lb c acc')}</g>`;
  }
  if(s===3){
    const r=rng(7),lab=[1,0,0,1,1,0],sup=['¹','²','³','⁴','⁵','⁶'];
    const col=(x,i,l,y0)=>`<g class="a" style="animation-delay:${i*200}ms">${R(x-20,80,40,150,'bx',8)}${[0,1,2,3,4].map(k=>`<rect x="${x-12}" y="${92+k*27}" width="${8+r()*16}" height="12" rx="3" fill="var(--blue)" fill-opacity="${.3+r()*.5}"/>`).join('')}${T(x,256,'x⁽'+l+'⁾','c')}</g><g class="pop" style="animation-delay:${i*200+350}ms"><circle cx="${x}" cy="288" r="12" class="${y0?'pm':'pb'}"/>${T(x,293,y0,'c inv')}</g>`;
    return lab.map((y,i)=>col(64+i*74,i,sup[i],y)).join('')+`<g class="a" style="animation-delay:1300ms">${T(510,160,'…','big c')}</g>`+col(566,7,'ᵐ',1)+`<path d="M44,318 q0,10 10,10 h512 q10,0 10,-10" class="lnb d" pathLength="1000" style="animation-delay:2000ms"/><g${G(1,2400)}>${T(320,356,'m tumeurs, chacune avec son diagnostic y','lb c')}</g>`;
  }
  if(s===4){
    const r=rng(11),lab=[1,0,0,1,1,0,1,0,0,1,0,1];let m='';
    for(let c=0;c<12;c++){m+=`<g class="a" style="animation-delay:${c*90}ms">`;for(let k=0;k<10;k++)m+=`<rect x="${120+c*22}" y="${66+k*15}" width="21" height="14" fill="var(--blue)" fill-opacity="${.12+r()*.55}"/>`;m+=`<rect x="${120+c*22}" y="242" width="21" height="22" rx="3" class="${lab[c]?'pm':'pb'}"/></g>`}
    const xs=Array.from({length:12},(_,c)=>120+c*22-2).join(';');
    return `${T(252,52,'m colonnes = m tumeurs','sm c')}${m}<rect y="62" width="25" height="158" rx="4" fill="none" stroke="var(--ink)" stroke-width="2.6" x="118"><animate attributeName="x" values="${xs}" dur="6s" begin="1.2s" calcMode="discrete" repeatCount="indefinite"/></rect><rect y="238" width="25" height="30" rx="5" fill="none" stroke="var(--ink)" stroke-width="2.6" x="118"><animate attributeName="x" values="${xs}" dur="6s" begin="1.2s" calcMode="discrete" repeatCount="indefinite"/></rect>${T(252,296,'chaque colonne : un exemple (x⁽ⁱ⁾, y⁽ⁱ⁾)','sm c acc')}
    ${T(104,140,'X','big e')}${T(104,162,'30 lignes','sm e')}${T(104,260,'Y','big e')}
    <g class="sl" style="animation-delay:1200ms">${T(420,140,'X ∈ ℝ³⁰ˣᵐ','big')}${T(420,164,'une colonne par tumeur','sm')}</g><g class="sl" style="animation-delay:1500ms">${T(420,258,'Y ∈ ℝ¹ˣᵐ','big')}${T(420,282,'une étiquette par tumeur','sm')}</g>`;
  }
  if(s===5){
    const nx=80+.76*480;
    return `<g${G(1)}>${R(80,74,64,72)}${T(112,118,'x','big c')}${AR(148,110,226,110)}${AR(344,110,416,110)}</g>${MV('M146,110 L420,110',1.8,.6,7)}<g${G(1)}>${R(230,80,110,60,'bxb breath')}${T(285,118,'f','big c inv')}<circle cx="450" cy="110" r="30" class="hot"/>${T(450,117,'ŷ','big c')}${T(500,104,'une probabilité','sm')}${T(500,122,'entre 0 et 1','sm')}</g>${ring(450,110,30,'var(--sun)',600)}
    <g${G(1,300)}><rect x="80" y="214" width="480" height="24" rx="12" fill="url(#gauge)" class="grow"/><line x1="320" x2="320" y1="200" y2="252" class="dash"/>${T(320,194,'seuil 0.5','sm c')}${T(80,272,'0 · bénigne','sm')}${T(560,272,'1 · maligne','sm e')}</g>
    <g><path d="M0,212 l-9,-16 h18z" fill="var(--ink)"/><animateTransform attributeName="transform" type="translate" values="80 0;${nx+40} 0;${nx} 0" keyTimes="0;.8;1" dur="2s" begin=".8s" fill="freeze" calcMode="spline" keySplines=".3 0 .3 1;.4 0 .6 1"/></g>
    <text x="${nx}" y="302" class="lb c malt">ŷ = <tspan data-cu="0|0.76|2|800|">0.00</tspan> → maligne</text>${T(320,356,'ŷ = f(x) ≈ P(malin | x)','big c a')}`;
  }
  return '';
}

/* ---------- leçon 3 ---------- */
function perc(o){
  const ys=o.n===2?[150,250]:[120,200,280];let s='';
  ys.forEach(y=>s+=`<line x1="138" y1="${y}" x2="292" y2="200" class="${o.hw?'lnb':'ln'}"/>`);
  s+=AR(330,96,330,160,o.hb?'lnb':'ln',o.hb?'arb':'ar')+AR(370,200,406,200)+AR(502,200,536,200);
  if(o.dots) ys.forEach((y,i)=>s+=MV(`M138,${y} L292,200`,1.6,i*.25));
  if(o.bdot) s+=MV('M330,94 L330,160',1.2,.2);
  if(o.out) s+=MV('M370,200 L540,200',1.6,o.outB||.8,6,'var(--blue)');
  if(o.wl) ys.forEach((y,i)=>{const my=(y+200)/2,off=y<200?-10:y>200?18:-8;s+=`<g${G(o.wa,300+i*350)}>${T(210,my+off,o.wl[i],'c mono el halo '+(o.wc||'acc'))}</g>`});
  ys.forEach((y,i)=>{s+=`<g${G(o.popIn,i*180,'pop')}><circle cx="110" cy="${y}" r="28" class="node"/>${T(110,y+5,o.xl[i],'c mono')}</g>${T(74,y+5,o.side[i],'sm e')}`});
  s+=`<circle cx="330" cy="70" r="24" class="${o.hb?'hot':'nodeb'}"/>${T(330,75,o.bl,'c mono')}${T(362,62,'biais','sm')}`;
  if(o.hb)s+=ring(330,70,24,'var(--sun)');
  s+=`<circle cx="330" cy="200" r="40" class="${o.hs?'hot':'nodeb'}${o.br?' breath':''}"/>${o.ss?T(330,190,o.ss,'sm c'):''}`;
  s+=o.cuS?CU(330,212,o.cuS[0],o.cuS[1],2,'lb c mono',o.cuS[2]):T(330,o.ss?212:208,o.sl,(o.ss?'lb':'big')+' c mono');
  s+=`<rect x="408" y="170" width="94" height="60" rx="10" class="${o.hg?'hot':'nodeb'}"/>`;
  if(o.sp!==undefined){let d='',seg='';for(let k=0;k<=40;k++){const z=-5+k*.25,p=(416+(z+5)/10*78).toFixed(1)+','+(224-sig(z)*48).toFixed(1);d+=(k?'L':'M')+p;if(z<=o.sp+.01)seg+=(k?'L':'M')+p}
    const px=416+(o.sp+5)/10*78,py=224-sig(o.sp)*48;seg+=`L${px.toFixed(1)},${py.toFixed(1)}`;
    s+=`<path d="${d}" class="lnb${o.sigA?' d':''}" pathLength="1000" stroke-width="2"/>`;
    s+=o.sigA?MV(seg,1.4,1.3,5,'var(--mal)','1'):`<circle cx="${px}" cy="${py}" r="5" fill="var(--mal)"/>`;
    if(o.sigA)s+=`<line x1="${px}" x2="${px}" y1="226" y2="${py}" class="dash a" style="animation-delay:2600ms"/>`}
  else s+=T(455,206,o.gl,'lb c');
  s+=`<circle cx="570" cy="200" r="30" class="${o.hy?'hot':'node'}"/>`;
  s+=o.cuY?CU(570,206,o.cuY[0],o.cuY[1],2,'lb c mono',o.cuY[2]):T(570,206,o.yl,'lb c mono'+(o.yl==='?'?' blink':''));
  s+=T(330,262,'somme','sm c')+T(455,252,'activation','sm c')+T(570,252,'sortie','sm c');
  if(o.dec) s+=`${ring(570,200,30,'var(--mal)',300)}<g class="pop" style="animation-delay:500ms"><rect x="478" y="290" width="150" height="54" rx="12" fill="#fbe3e4" stroke="var(--mal)" stroke-width="1.5"/>${T(553,314,'Maligne','lb c malt')}${T(553,334,'probabilité 76 %','sm c')}</g><g${G(1,900)}>${T(553,370,'0.76 ≥ 0.5','mono c')}</g>
    <g${G(1,200)}><rect x="40" y="318" width="300" height="14" rx="7" fill="url(#gauge)"/><line x1="190" x2="190" y1="310" y2="340" class="dash"/>${T(190,304,'0.5','sm c')}</g><g><path d="M0,316 l-7,-12 h14z" fill="var(--ink)"/><animateTransform attributeName="transform" type="translate" values="40 0;${40+.76*300} 0" dur="1.4s" begin=".3s" fill="freeze" calcMode="spline" keySplines=".3 0 .2 1"/></g>${T(40,360,'0 · bénigne','sm')}${T(340,360,'1 · maligne','sm e')}`;
  if(o.foot) s+=`<g${G(1,o.footD||0)}>${T(320,370,o.foot,'lb c')}</g>`;
  if(o.foot2) s+=T(320,392,o.foot2,'sm c');
  return s;
}
const XA=['1.2','−0.5','0.8'],SIDE=['rayon','texture','périmètre'];
function sc3(s){
  if(s===0){
    const den=['M100,112 C135,138 165,150 196,182','M78,200 C120,212 150,204 190,204','M104,300 C140,272 166,256 196,226','M212,70 C202,102 206,130 218,164'];
    const imp=den.map((p,i)=>`<circle r="5" fill="var(--sun)" stroke="var(--ink)"><animateMotion dur="2.6s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;.42;1" calcMode="linear" begin="${1.2+i*.05}s" path="${p}"/><animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.42;.45;1" dur="2.6s" begin="${1.2+i*.05}s" repeatCount="indefinite"/></circle>`).join('');
    const axon=`<circle r="7" fill="var(--sun)" stroke="var(--ink)" opacity="0"><animateMotion dur="2.6s" repeatCount="indefinite" keyPoints="0;0;1;1" keyTimes="0;.45;.85;1" calcMode="linear" begin="1.2s" path="M278,200 L470,200"/><animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;.44;.46;.85;.87" dur="2.6s" begin="1.2s" repeatCount="indefinite"/></circle>`;
    const bulb=(x,y)=>`<circle cx="${x}" cy="${y}" r="7" class="hot"><animate attributeName="r" values="7;7;11;7" keyTimes="0;.86;.93;1" dur="2.6s" begin="1.2s" repeatCount="indefinite"/></circle>`;
    return `<path d="M196,182 C165,150 135,138 100,112 M150,144 L128,104 M190,204 C150,204 120,212 78,200 M118,210 L96,232 M196,226 C166,256 140,272 104,300 M146,266 L118,250 M218,164 C206,130 202,102 212,70 M207,110 L184,90" class="ln d" pathLength="1000" stroke="var(--blue)" stroke-width="3" stroke-linecap="round" style="stroke:var(--blue)"/>
    <g class="pop" style="animation-delay:400ms"><ellipse cx="232" cy="200" rx="46" ry="40" fill="var(--soft)" stroke="var(--blue)" stroke-width="2.4"><animate attributeName="fill" values="#e6edfd;#e6edfd;#ffe6a3;#e6edfd" keyTimes="0;.4;.48;1" dur="2.6s" begin="1.2s" repeatCount="indefinite"/></ellipse><circle cx="234" cy="198" r="14" fill="var(--blue)" fill-opacity=".55"/></g>
    <path d="M278,200 C330,200 390,200 470,200" class="ln d" pathLength="1000" stroke-width="5" style="stroke:var(--blue);animation-delay:600ms"/>${[300,344,388,432].map((x,i)=>`<rect x="${x}" y="192" width="34" height="16" rx="8" fill="var(--paper)" stroke="var(--blue)" stroke-width="2" class="pop" style="animation-delay:${800+i*120}ms"/>`).join('')}<path d="M470,200 C500,190 520,160 545,146 M470,200 C505,200 530,200 560,204 M470,200 C500,214 515,244 540,260" class="ln d" pathLength="1000" stroke-width="3" style="stroke:var(--blue);animation-delay:1000ms"/>${bulb(548,144)}${bulb(564,204)}${bulb(543,262)}${imp}${axon}
    <g${G(1,800)}>${T(96,96,'Dendrites','lb e')}${T(232,272,'Corps cellulaire','lb c')}${T(380,180,'Axone','lb c')}${T(628,180,'Synapses','lb e')}</g>
    <g${G(1,1100)}>${AR(150,340,500,340,'lnb flow','arb')}${T(325,366,'sens de propagation du signal','sm c')}</g>`;
  }
  if(s===1){
    const m=[['Dendrites','entrées x₁ … xₙ'],['Synapses','poids wᵢ'],['Corps cellulaire','somme Σ + activation'],['Axone','sortie ŷ']];
    return T(160,56,'Biologie','sm c')+T(470,56,'Perceptron','sm c')+m.map(([a,b],i)=>{const y=74+i*64,d=i*400;return `<g class="sl" style="animation-delay:${d}ms">${R(60,y,200,46,'bx',23)}${T(160,y+28,a,'c')}</g><line x1="266" y1="${y+23}" x2="356" y2="${y+23}" class="ln d" pathLength="1000" marker-end="url(#ar)" style="animation-delay:${d+250}ms;animation-duration:.5s"/>${MV(`M266,${y+23} L356,${y+23}`,.6,(d+250)/1000,5,'var(--sun)','1')}<g class="pop" style="animation-delay:${d+600}ms">${R(360,y,220,46,'pill',23)}${T(470,y+28,b,'c mono')}</g>`}).join('')+`<g${G(1,2000)}>${R(110,334,420,34,'bx',17)}${T(320,356,'Une fonction mathématique simple, pas un modèle du cerveau.','sm c')}</g>`;
  }
  const base={xl:XA,side:SIDE};
  if(s===2) return perc({...base,xl:['x₁','x₂','x₃'],wl:['w₁','w₂','w₃'],wa:1,popIn:1,bl:'b',sl:'Σ',gl:'g(z)',yl:'ŷ',dots:1,bdot:1,out:1,outB:1.2,br:1,foot:'ŷ = g(wᵀx + b)',footD:1200,foot2:'avec g = σ, c’est la régression logistique'});
  if(s===3) return perc({...base,wl:['w₁ = 0.9','w₂ = 0.4','w₃ = 1.1'],wa:1,popIn:1,bl:'−0.6',sl:'Σ',gl:'σ(z)',yl:'?',hw:1,foot:'Tumeur A : x = (1.2, −0.5, 0.8)',footD:1300});
  if(s===4) return perc({...base,wl:['0.9×1.2=1.08','0.4×(−0.5)=−0.20','1.1×0.8=0.88'],wa:1,bl:'−0.6',ss:'Σ wᵢxᵢ',cuS:[0,1.76,1400],hs:1,gl:'σ(z)',yl:'?',dots:1,foot:'1.08 − 0.20 + 0.88 = 1.76',footD:1600});
  if(s===5) return perc({...base,wl:['1.08','−0.20','0.88'],bl:'−0.6',hb:1,ss:'z',cuS:[1.76,1.16,900],hs:1,gl:'σ(z)',yl:'?',bdot:1,foot:'z = 1.76 + (−0.6) = 1.16',footD:1100});
  if(s===6) return perc({...base,wl:['1.08','−0.20','0.88'],bl:'−0.6',ss:'z',sl:'1.16',sp:1.16,sigA:1,hg:1,cuY:[.5,.76,2700],hy:1,out:1,outB:2.8,foot:'ŷ = 1 / (1 + e^−1.16) ≈ 0.76',footD:2800});
  if(s===7) return perc({...base,wl:['1.08','−0.20','0.88'],bl:'−0.6',ss:'z',sl:'1.16',sp:1.16,yl:'0.76',hy:1,dec:1});
  if(s===8) return perc({n:2,xl:['2','1'],side:['x₁','x₂'],wl:['w₁ = 2','w₂ = −1'],wa:1,popIn:1,bl:'−1',sl:'?',gl:'σ(z)',yl:'?',hy:1,foot:'Que vaut ŷ ?',foot2:'répondez dans le panneau'});
  return '';
}

/* ---------- leçon 4 : le plan des données ---------- */
export const TUM=[[1,1.5,0],[1.6,2.6,0],[2.2,1.2,0],[.8,3,0],[3,2.6,0],[1.8,.7,0],[3.8,4.2,1],[4.6,3.2,1],[3.2,4.8,1],[4.2,5,1],[5,4.4,1],[2.8,3.6,1]];
export const XOR=[[1.5,1.5,0],[4.5,4.5,0],[1.5,4.5,1],[4.5,1.5,1]];
export const params=(th,d,k)=>{const c=Math.cos(th*Math.PI/180),s=Math.sin(th*Math.PI/180);return{w1:k*c,w2:k*s,b:-k*(3*c+3*s+d)}};
export const fromW=(w1,w2,b)=>{const k=Math.hypot(w1,w2)||1e-9,c=w1/k,s=w2/k;let th=Math.atan2(w2,w1)*180/Math.PI;if(th<0)th+=360;return{th,k,d:-b/k-3*c-3*s}};
const mix=p=>{const a=[15,148,136],b=[223,68,75];return`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*p)).join(',')})`};
export function plot(pts,w1,w2,b,o={}){
  const X=v=>60+v*50,Y=v=>350-v*50;let s='<g clip-path="url(#pc)" opacity=".34">';
  for(let i=0;i<20;i++)for(let j=0;j<20;j++){const x=(i+.5)*.3,y=(j+.5)*.3;s+=`<rect x="${60+i*15}" y="${350-(j+1)*15}" width="15.6" height="15.6" fill="${mix(sig(w1*x+w2*y+b))}"/>`}
  s+='</g><rect x="60" y="50" width="300" height="300" rx="8" class="frame"/>';
  const line=(a,b2,c2,cls,ex='')=>{const n=Math.hypot(a,b2);if(n<1e-6)return'';const ux=a/n,uy=b2/n,cc=-c2/n,px=ux*cc,py=uy*cc;return`<line clip-path="url(#pc)" x1="${X(px-uy*20)}" y1="${Y(py+ux*20)}" x2="${X(px+uy*20)}" y2="${Y(py-ux*20)}" class="${cls}" ${ex}/>`};
  if(o.trail)o.trail.forEach((q,i)=>s+=line(q[0],q[1],q[2],'fr',`stroke-opacity="${(.08+i*.05).toFixed(2)}" stroke-width="2"`));
  const nw=Math.hypot(w1,w2);let mis=0;
  if(nw>1e-6){
    const ux=w1/nw,uy=w2/nw,c=-b/nw;
    s+=line(w1,w2,b,'fr');
    if(o.arrow){const t=3*ux+3*uy-c,fx=3-t*ux,fy=3-t*uy,q=.28,L=1.4*(o.alen??1);
      s+=`<path d="M${X(fx+ux*q)},${Y(fy+uy*q)} L${X(fx+ux*q-uy*q)},${Y(fy+uy*q+ux*q)} L${X(fx-uy*q)},${Y(fy+ux*q)}" fill="none" stroke="var(--ink)" stroke-width="1.5"/>`;
      if(L>.15)s+=AR(X(fx),Y(fy),X(fx+ux*L),Y(fy+uy*L),'lnb','arb')+T(X(fx+ux*(L+.3)),Y(fy+uy*(L+.3))+5,'w','big c acc')}
  }
  pts.forEach(([x,y,l],i)=>{const bad=((w1*x+w2*y+b)>=0?1:0)!==l;if(bad)mis++;
    const r=o.pop!==undefined?8*easeB((o.pop-i*.07)/.45):8;
    if(r>.2)s+=`<circle cx="${X(x)}" cy="${Y(y)}" r="${r.toFixed(2)}" class="${l?'pm':'pb'}${o.win?' bounce':''}"${o.win?` style="animation-delay:${i*50}ms"`:''}/>`;
    if(bad)s+=`<circle cx="${X(x)}" cy="${Y(y)}" r="13" class="ring" stroke-dashoffset="${((o.t||0)*-12).toFixed(1)}"/>`;
    if(o.newI===i)s+=ring(X(x),Y(y),8,l?'var(--mal)':'var(--ben)');
  });
  s+=T(210,384,'x₁ (rayon)','sm c')+`<text transform="translate(34,200) rotate(-90)" class="sm c">x₂ (texture)</text>`;
  s+=T(392,66,'Frontière','sm')+T(392,92,'wᵀx + b = 0','lb')+T(392,126,`w = (${f2(w1)}, ${f2(w2)})`,'mono')+T(392,148,`b = ${f2(b)}`,'mono');
  s+=T(392,186,'Mal classés','sm')+T(392,216,`${mis} / ${pts.length}`,'big'+(mis||!pts.length?'':' acc'));
  s+=T(392,256,'ŷ en traversant la frontière','sm')+R(392,266,220,74,'bx',8)+`<line x1="392" x2="612" y1="303" y2="303" class="dash"/><line x1="502" x2="502" y1="268" y2="338" class="dash"/>`;
  let d='';for(let k=0;k<=60;k++){const u=-3+k*.1;d+=(k?'L':'M')+(392+(u+3)/6*220).toFixed(1)+','+(336-sig(nw*u)*66).toFixed(1)}
  s+=`<path d="${d}" class="lnb"/>`+T(396,334,'0','sm')+T(608,282,'1','sm e');
  if(o.t!==undefined){const u=Math.sin(o.t*1.3)*2.6;s+=`<circle cx="${(392+(u+3)/6*220).toFixed(1)}" cy="${(336-sig(nw*u)*66).toFixed(1)}" r="5" fill="var(--sun)" stroke="var(--ink)"/>`}
  s+=`<circle cx="400" cy="362" r="6" class="pb"/>${T(412,367,'bénigne','sm')}<circle cx="490" cy="362" r="6" class="pm"/>${T(502,367,'maligne','sm')}`;
  if(o.note) s+=T(392,390,o.note,'sm acc');
  return{svg:s,mis};
}
function sc4(s,t,st){
  let th=45,d=0,k=1.5,pts=TUM,arrow=false,note='',o={t};
  if(s===0){th=45-100*(1-ease(t/1.6));d=-1.5*(1-ease(t/1.6));o.pop=t;}
  if(s===1){arrow=true;o.alen=easeB(t/1);}
  if(s===2)d=2.2*Math.sin(t*1.2);
  if(s===3){th=45+70*Math.sin(t*.9);arrow=true}
  if(s===4){th=st.th;d=st.d;o.win=st.win;delete o.t}
  if(s===5){k=st.k;o.t=t}
  if(s===6){pts=XOR;th=(25+t*35)%360;d=.9*Math.sin(t*.6);note='Au mieux : 1 erreur sur 4'}
  if(s===7)note='Et si w et b étaient ×10 ?';
  const p=params(th,d,k),r=plot(pts,p.w1,p.w2,p.b,{...o,arrow,note});
  return{svg:r.svg,c:[`${r.mis} / ${pts.length}`,`(${f2(p.w1)}, ${f2(p.w2)})`,f2(p.b)],mis:r.mis};
}
/* ---------- contenu ---------- */
export const LS=[
{title:'Pourquoi le deep learning décolle',min:12,lvl:'Débutant',lede:'IA, machine learning, deep learning : qui contient quoi, et pourquoi tout s’accélère depuis 2012.',counters:['Période','Erreur ImageNet','Piliers'],scene:sc1,
 learn:[['Situer le deep learning dans l’IA',0],['Ce que « profond » veut dire',1],['Le choc ImageNet de 2012',2],['Pourquoi les données changent tout',3],['Les trois piliers du décollage',4]],
 steps:[
 {t:'Trois cercles',tag:'Contexte',c:['1950 → 2010','—','—'],b:'<p>L’<b>intelligence artificielle</b> (années 1950) regroupe toutes les méthodes qui font accomplir à une machine des tâches « intelligentes ».</p><p>Le <b>machine learning</b> (années 1980) en est une partie : la machine apprend à partir d’exemples au lieu de suivre des règles écrites à la main. Le <b>deep learning</b> (années 2010) est une partie du machine learning : il utilise des réseaux de neurones à plusieurs couches.</p>'},
 {t:'Apprendre par couches',tag:'Concept',dur:9,c:['2010s','—','—'],b:'<p>Le deep learning apprend des <b>représentations hiérarchiques</b>. Sur des visages, la première couche repère des contours, la deuxième des yeux, un nez, une bouche, la troisième des visages entiers.</p><p>Personne ne programme ces étapes : le réseau les découvre à partir des données. Même idée pour l’audio : forme d’onde, phonèmes, mots, phrases.</p>'},
 {t:'2012 : le choc ImageNet',tag:'Repère',c:['2012','26 % → 15 %','—'],b:'<p>Au concours ImageNet, il faut classer des photos parmi mille catégories. En 2012, <b>AlexNet</b>, un réseau profond entraîné sur GPU, fait passer l’erreur de 26 % à 15 %.</p><p>Un tel écart, d’un coup, a convaincu la communauté. Les réseaux profonds dominent depuis la vision, puis le langage et l’audio.</p>'},
 {t:'Plus de données',tag:'Concept',dur:9,c:['2010s','15 %','1 / 3'],b:'<p>Avec peu de données, méthodes classiques et réseaux de neurones se valent. Quand les données augmentent, le machine learning classique <b>plafonne</b>.</p><p>Un petit réseau monte un peu plus haut. Un <b>grand réseau</b> continue de progresser : c’est lui qui profite le mieux des données massives.</p>'},
 {t:'Les trois piliers',tag:'Concept',c:['2010s','15 %','3 / 3'],b:'<p><b>Données massives</b> : Internet, smartphones, objets connectés, et des jeux annotés comme ImageNet ou COCO.</p><p><b>Puissance de calcul</b> : GPU (NVIDIA CUDA), TPU, clusters dans le cloud.</p><p><b>Innovations algorithmiques</b> : ReLU, Dropout, BatchNorm, Adam. Vous les rencontrerez toutes dans ce cours.</p>'},
 {t:'Une entrée, une sortie',tag:'Applications',c:['2010s','15 %','3 / 3'],b:'<p>En apprentissage supervisé, on apprend une fonction qui va d’une entrée $X$ à une sortie $Y$, à partir d’exemples dont on connaît la réponse.</p><p><b>Vision</b> : une image → chat ou chien. <b>Audio</b> : un enregistrement → du texte. <b>Langage</b> : une phrase anglaise → sa traduction.</p>'},
 {t:'À retenir',tag:'À retenir',c:['2010s','15 %','3 / 3'],r:['IA ⊃ machine learning ⊃ deep learning','Profond = plusieurs couches qui apprennent des représentations','2012 : AlexNet fait passer l’erreur ImageNet de 26 % à 15 %','Les grands réseaux profitent le plus des données massives','Données + calcul + algorithmes = le décollage']}
 ]},
{title:'La classification binaire',min:10,lvl:'Débutant',lede:'Une tumeur, trente mesures, une question : bénigne ou maligne ? On pose les notations de tout le cours.',counters:['Mesures n_x','Exemples m','Sortie'],scene:sc2,
 learn:[['Ce qu’est une classification binaire',0],['Décrire un exemple par un vecteur x',2],['Empiler m exemples dans X et Y',4],['Ce que le modèle doit prédire',5]],
 steps:[
 {t:'Une biopsie',tag:'Contexte',c:['—','—','—'],b:'<p>On prélève des cellules d’une tumeur et on les observe au microscope. La question du médecin est simple : la tumeur est-elle <b>bénigne</b> ou <b>maligne</b> ?</p><p>Deux réponses possibles : c’est une <b>classification binaire</b>. C’est le fil rouge du cours, avec les données Breast Cancer Wisconsin.</p>'},
 {t:'Mesurer les cellules',tag:'Concept',dur:8,c:['30','1','—'],b:'<p>Sur chaque tumeur, on mesure des caractéristiques : rayon (17.99 mm), texture (10.38), périmètre (122.8 mm)… Il y en a 30 au total.</p><p>On range ces nombres dans une colonne : c’est le vecteur d’entrée $x$, avec $n_x = 30$ composantes.</p>'},
 {t:'Un exemple = (x, y)',tag:'Notation',c:['30','1','y ∈ {0,1}'],b:'<p>Une tumeur est décrite par $x \\in \\mathbb{R}^{30}$ et par son étiquette $y \\in \\{0, 1\\}$.</p><p>$y = 0$ : bénigne. $y = 1$ : maligne. Le couple $(x, y)$ est un <b>exemple d’entraînement</b>.</p>'},
 {t:'m exemples',tag:'Notation',c:['30','m','y ∈ {0,1}'],b:'<p>On dispose de $m$ tumeurs dont on connaît le diagnostic : $\\{(x^{(1)}, y^{(1)}), \\dots, (x^{(m)}, y^{(m)})\\}$.</p><p>L’exposant entre parenthèses numérote l’exemple : $x^{(i)}$ est la i-ème tumeur, pas une puissance.</p>'},
 {t:'Empiler en colonnes',tag:'Notation',dur:9,c:['30','m','Y : 1 × m'],b:'<p>On met les $m$ vecteurs côte à côte : chaque <b>colonne</b> est une tumeur. On obtient $X \\in \\mathbb{R}^{30 \\times m}$.</p><p>Les étiquettes forment une ligne $Y \\in \\mathbb{R}^{1 \\times m}$. Cette convention servira à la vectorisation, en séance 3.</p>'},
 {t:'Prédire une probabilité',tag:'Objectif',c:['30','m','ŷ = 0.76'],b:'<p>Le modèle ne répond pas juste oui ou non : il donne une probabilité $\\hat y = f(x) \\approx P(\\text{malin} \\mid x)$.</p><p>On décide ensuite avec un seuil : maligne si $\\hat y \\ge 0.5$. Ici $\\hat y = 0.76$ : maligne, avec une probabilité de 76 %.</p>'},
 {t:'À retenir',tag:'À retenir',c:['30','m','ŷ ∈ [0, 1]'],r:['Classification binaire : y ∈ {0, 1}','Une tumeur = un vecteur x de n_x = 30 mesures','Les m exemples sont empilés en colonnes : X est 30 × m','Les étiquettes forment Y, de taille 1 × m','Le modèle prédit ŷ ≈ P(malin | x), seuil 0.5']}
 ]},
{title:'Le perceptron',min:15,lvl:'Débutant',lede:'Du neurone biologique à une formule de deux lignes, puis un calcul complet à la main sur la tumeur A.',counters:['Σ wᵢxᵢ','z','ŷ','Décision'],scene:sc3,
 learn:[['L’analogie avec le neurone biologique',0],['Les éléments d’un perceptron',2],['Calculer z = wᵀx + b à la main',4],['Passer de z à une probabilité',6],['Décider avec le seuil 0.5',7]],
 steps:[
 {t:'Le neurone biologique',tag:'Contexte',dur:9,c:[],b:'<p>Un neurone reçoit des signaux par ses <b>dendrites</b>. Les <b>synapses</b> règlent la force de chaque connexion.</p><p>Le <b>corps cellulaire</b> fait la somme et, au-delà d’un seuil, envoie un signal le long de l’<b>axone</b> vers les neurones suivants. Regardez l’influx : il converge, le corps s’allume, puis il repart.</p>'},
 {t:'La correspondance',tag:'Concept',c:[],b:'<p>Dendrites → entrées $x_1, \\dots, x_n$. Synapses → poids $w_i$. Corps cellulaire → somme $\\Sigma$ et activation. Axone → sortie $\\hat y$.</p><div class="warn"><b>Attention :</b> l’analogie reste lointaine. Un neurone artificiel est une fonction mathématique simple, pas un modèle du cerveau.</div>'},
 {t:'Anatomie d’un perceptron',tag:'Concept',c:[],b:'<p>Chaque entrée $x_i$ est multipliée par son poids $w_i$. On additionne, on ajoute le biais $b$ : c’est $z = w^\\top x + b$.</p><p>Puis une fonction d’activation $g$ donne la sortie $\\hat y = g(z)$. Avec $g = \\sigma$, la sigmoïde, ce neurone est exactement la <b>régression logistique</b>.</p>'},
 {t:'Tumeur A',tag:'Calcul',c:[],b:'<p>Trois mesures normalisées de la tumeur A : $x = (1.2,\\ -0.5,\\ 0.8)$.</p><p>Le neurone a les poids $w = (0.9,\\ 0.4,\\ 1.1)$ et le biais $b = -0.6$. Calculons sa sortie, étape par étape.</p>'},
 {t:'Les produits',tag:'Calcul',c:['1.76'],b:'<p>Chaque entrée est multipliée par son poids :</p><p>$0.9 \\times 1.2 = 1.08$<br>$0.4 \\times (-0.5) = -0.20$<br>$1.1 \\times 0.8 = 0.88$</p><p>On additionne : $\\sum_i w_i x_i = 1.76$.</p>'},
 {t:'Le biais',tag:'Calcul',c:['1.76','1.16'],b:'<p>On ajoute le biais : $z = 1.76 + (-0.6) = 1.16$.</p><p>Le biais décale le seuil : il règle à partir de quand le neurone « s’allume », indépendamment des entrées.</p>'},
 {t:'L’activation',tag:'Calcul',dur:9,c:['1.76','1.16','0.76'],b:'<p>La sigmoïde écrase $z$ entre 0 et 1 :</p><p>$\\hat y = \\sigma(1.16) = \\dfrac{1}{1 + e^{-1.16}} \\approx 0.76$</p><p>Le point rouge remonte la courbe jusqu’à $z = 1.16$. Plus $z$ est grand, plus $\\hat y$ s’approche de 1. En $z = 0$, $\\hat y = 0.5$.</p>'},
 {t:'La décision',tag:'Décision',c:['1.76','1.16','0.76','maligne'],b:'<p>$0.76 \\ge 0.5$ : le neurone classe la tumeur A comme <b>maligne</b>, avec une probabilité de 76 %.</p><p>Tout le travail du deep learning consistera à trouver de bons $w$ et $b$ automatiquement, au lieu de les donner à la main.</p>'},
 {t:'À vous !',tag:'À vous',c:['?','?','?','?'],q:'s1q1',b:'<p>Même calcul, sans calculatrice : le point de départ est dans le schéma.</p>'},
 {t:'À retenir',tag:'À retenir',c:['1.76','1.16','0.76','maligne'],r:['Un perceptron calcule z = wᵀx + b, puis ŷ = g(z)','Avec g = σ, ŷ est une probabilité','On décide « classe 1 » si ŷ ≥ 0.5','Tumeur A : z = 1.16, ŷ ≈ 0.76, maligne','Un neurone artificiel est une fonction, pas un cerveau']}
 ]},
{title:'La frontière de décision',min:15,lvl:'Débutant',lede:'Ce que w et b dessinent dans le plan des données, et la limite d’un neurone seul.',counters:['Mal classés','w','b'],scene:sc4,
 learn:[['La frontière wᵀx + b = 0 est une droite',0],['w est orthogonal à la frontière',1],['b translate, w fait tourner',3],['Multiplier w et b ne déplace rien',5],['Pourquoi le XOR est impossible',6]],
 steps:[
 {t:'Une droite dans le plan',tag:'Concept',an:1,b:'<p>Gardons deux mesures, rayon $x_1$ et texture $x_2$ : chaque tumeur devient un point du plan. Le neurone calcule $z = w_1 x_1 + w_2 x_2 + b$.</p><p>Les points où $z = 0$, donc $\\hat y = 0.5$, forment une <b>droite</b> : la frontière de décision. D’un côté $\\hat y \\to 0$, de l’autre $\\hat y \\to 1$. La couleur du fond montre $\\hat y$.</p>'},
 {t:'w est orthogonal',tag:'Concept',an:1,b:'<p>Le vecteur $w$ est perpendiculaire à la frontière et pointe vers la zone « maligne », là où $z$ augmente.</p><p>Plus on s’éloigne de la droite dans le sens de $w$, plus $\\hat y$ s’approche de 1 : suivez le point jaune sur le profil à droite.</p>'},
 {t:'Le biais translate',tag:'Concept',an:1,b:'<p>Faisons varier $b$ seul, avec $w$ fixé. La droite glisse parallèlement à elle-même : sa direction ne change pas.</p><p>Regardez le compteur : selon sa position, plus ou moins de tumeurs sont mal classées (cerclées).</p>'},
 {t:'w fait tourner',tag:'Concept',an:1,b:'<p>Faisons maintenant tourner la direction de $w$. La frontière tourne avec lui, toujours perpendiculaire.</p><p>Bilan : $b$ règle la <b>position</b>, la direction de $w$ règle l’<b>orientation</b>.</p>'},
 {t:'À vous de régler',tag:'Manipulez',ctl:'free',b:'<p>Utilisez les deux curseurs sous le schéma pour classer les 12 tumeurs sans aucune erreur.</p><p>Avec deux mesures, c’est faisable à la main. Avec 30, impossible : c’est la <b>descente de gradient</b> (séance 2) qui ajustera $w$ et $b$ automatiquement.</p>'},
 {t:'Tout multiplier par k',tag:'Piège',an:1,ctl:'scale',b:'<p>Multiplions $w$ et $b$ par un même facteur $k$. L’équation $k\\,(w^\\top x + b) = 0$ a les mêmes solutions : <b>la frontière ne bouge pas</b>.</p><p>Ce qui change : $z$ grandit plus vite quand on s’éloigne, donc la sigmoïde devient plus tranchée. Faites glisser $k$ et regardez le fond et le profil à droite.</p>'},
 {t:'Le XOR',tag:'Limite',an:1,b:'<p>Quatre points : les coins opposés ont la même classe. C’est le XOR.</p><p>Quelle que soit la droite, au moins un point reste du mauvais côté. Un seul neurone ne sépare que des classes <b>linéairement séparables</b>. D’où les réseaux à plusieurs couches, en séance 3.</p>'},
 {t:'À vous !',tag:'À vous',q:'s1q2',b:'<p>Une question pour vérifier l’étape « Tout multiplier par k ».</p>'},
 {t:'À retenir',tag:'À retenir',r:['La frontière wᵀx + b = 0 est une droite (un hyperplan)','w lui est orthogonal et pointe vers la classe 1','b translate la frontière, la direction de w la fait tourner','Multiplier w et b par k ne déplace pas la frontière','Un neurone seul ne sépare que le linéairement séparable']}
 ]}
];
export const SE=[
 {t:'Du neurone biologique au perceptron',l:LS.map(x=>x.title),on:1},
 {t:'Apprendre : coût et descente de gradient',l:['La sigmoïde','À quoi sert une fonction de coût','La log-loss','Descendre la montagne','Le taux d’apprentissage α']},
 {t:'Rétropropagation, vectorisation et premier réseau',l:['La règle de la chaîne','Pourquoi dz = a − y','Un cycle forward / backward','Vectoriser avec NumPy','Un réseau à 2 couches']},
 {t:'Activations, rétropropagation et réseaux profonds',l:['Pourquoi la non-linéarité','Les fonctions d’activation','Softmax','Rétropropagation à L couches','Vérifier ses gradients','Un réseau profond en NumPy']},
 {t:'Entraîner efficacement',l:['Gradients évanescents et explosifs','Initialisations Xavier et He','Mini-batch','Momentum, RMSProp, Adam, AdamW','Planifier α, chercher les hyperparamètres']},
 {t:'Normaliser et régulariser',l:['BatchNorm','LayerNorm','Train, dev, test','Biais et variance','L2 et dropout','Augmentation et arrêt précoce']},
 {t:'Mener un projet de deep learning',l:['Orthogonalisation','Une seule métrique','Performance humaine et biais évitable','Analyse d’erreurs','Décalage des données','Transfert, multi-tâche, bout en bout']}
];
export const Q=[
 {id:'s1q1',tag:'Séance 1 · question 1',q:'Un perceptron a $w = (2, -1)$ et $b = -1$. Pour $x = (2, 1)$, que vaut $\\hat y = \\sigma(w^\\top x + b)$ ?',o:['$\\hat y \\approx 0.12$','$\\hat y \\approx 0.88$','$\\hat y = 2$'],a:1,e:'$z = 2 \\times 2 - 1 \\times 1 - 1 = 2$, donc $\\hat y = \\sigma(2) \\approx 0.88$ : classe 1.'},
 {id:'s1q2',tag:'Séance 1 · question 2',q:'On multiplie $w$ et $b$ par 10. La frontière de décision…',o:['se déplace','ne change pas','tourne de 90°'],a:1,e:'La frontière est l’ensemble $w^\\top x + b = 0$, inchangé. Seule la sigmoïde devient plus tranchée autour.'},
 {id:'vf1',tag:'Vrai ou faux',q:'Le biais $b$ fait tourner la frontière de décision.',o:['Vrai','Faux'],a:1,e:'$b$ translate la frontière ; c’est la direction de $w$ qui la fait tourner.'},
 {id:'vf2',tag:'Vrai ou faux',q:'Le vecteur $w$ est orthogonal à la frontière $w^\\top x + b = 0$.',o:['Vrai','Faux'],a:0,e:'Pour deux points $p, q$ de la frontière, $w^\\top(p - q) = 0$ : $w$ est perpendiculaire à toute direction de la droite.'},
 {id:'vf3',tag:'Vrai ou faux',q:'Un seul neurone peut séparer les quatre points du XOR.',o:['Vrai','Faux'],a:1,e:'Un neurone trace une seule droite. Le XOR demande une frontière non linéaire, donc une couche cachée.'},
 {id:'vf4',tag:'Vrai ou faux',q:'Si $\\hat y = 0.5$, le point est exactement sur la frontière.',o:['Vrai','Faux'],a:0,e:'$\\sigma(z) = 0.5 \\iff z = 0 \\iff w^\\top x + b = 0$.'},
 {id:'dim',tag:'Dimensions',q:'On a $m = 500$ tumeurs avec $n_x = 30$ mesures chacune. Quelle est la taille de $X$ ?',o:['$30 \\times 500$','$500 \\times 30$','$1 \\times 500$'],a:0,e:'Les exemples sont empilés en colonnes : $X \\in \\mathbb{R}^{n_x \\times m}$, ici $30 \\times 500$.'}
];
