/* The threads page. What it shows comes from _projects, _data/almirah.yml, _data/links.yml and _data/map.yml, and the notes from notes.abishai.in. */
(async()=>{
const X=JSON.parse(document.getElementById('data').textContent),root=document.documentElement;
/* the page's own data and the site's, put together */
const D=(()=>{const pick=o=>o?{t:o.t,step:o.step,drawn:o.drawn}:{},M=X.map,fm=M.projects||{},nodes=[],links=[...(M.links||[])];
 for(const l of X.links)links.push({a:l.from,b:l.to,pull:l.pull,why:l.why});
 for(const p of X.projects){const m=fm[p.id]||{};if(!fm[p.id]&&(p.threads===false||p.undated))continue;const f=(p.facts||[]).filter(f=>/^(context|for)$/i.test(f.label)).map(f=>f.value).join(' ');
  nodes.push({id:p.id,hub:p.experiment?'experiments':'projects',title:p.title,when:String(p.years||p.year),t:m.t||p.year+.5,line:p.subtitle,url:'/work/'+p.id+'/',pic:m.pic?'/assets/threads/cut/'+m.pic:p.password||!p.cover?null:p.cover.replace('/images/','/tiny/'),full:p.cover,drawn:m.drawn,credit:m.credit,step:1});
  for(const[re,id]of[[/CEPT/,'cept'],[/LUCA/,'luca'],[/Castelo Branco/,'ipcb'],[/Response_Able Futures/,'resfut']])if(re.test(f))links.push({a:p.id,b:id,pull:1});
  for(const c of m.at||[])links.push({a:p.id,b:c,pull:1})}
 for(const a of X.almirah)nodes.push({id:a.id,hub:'influences',title:a.name,by:a.by,line:a.text,url:a.link||'/almirah/#'+a.id,go:a.link_name,url2:a.link2,go2:a.link2_name,...pick(M.influences?.[a.id]),pic:(M.influences?.[a.id]||{}).pic?'/assets/threads/cut/'+M.influences[a.id].pic:null});
 for(const n of M.nodes)nodes.push({...n,pic:n.pic?'/assets/threads/cut/'+n.pic:null});
 for(const n of M.nodes)if(n.in)links.push({a:n.id,b:n.in,pull:1});
 /* the areas he takes things from sit inside influences */
 for(const f of M.areas||[]){nodes.push({id:f.id,hub:'influences',title:f.title,area:true});for(const i of f.things||[])links.push({a:f.id,b:i,pull:2});for(const i of f.notes||[])links.push({a:f.id,b:i,pull:1})}
 return{...M,nodes,links}})();
const $=s=>document.getElementById(s),TAU=Math.PI*2,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return(h>>>0)/4294967296};
const calm=matchMedia('(prefers-reduced-motion:reduce)');
/* ---------- things ---------- */
const localNotes=await fetch('/assets/threads/notes.json').then(r=>r.json()).catch(()=>({}));
let raw=localNotes;
try{const c=new AbortController();setTimeout(()=>c.abort(),2500);const r=await fetch(D.notes_index,{signal:c.signal});if(r.ok){const live=await r.json();raw={};for(const k in live){const n=live[k];if(/^(tags\/|index$)|\/index$/.test(k)||!n.title)continue;if(k in localNotes||n.content)raw[k]=n}}}catch{}
const N=[],by={};const add=n=>{N.push(n);by[n.id]=n;return n};
const links=D.links.map(l=>({...l}));
for(const h of D.hubs)add({...h,isHub:true,hub:null,t:0});
for(const n of D.nodes)add({...n});
const mon='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
for(const k in raw){if(D.hide_notes?.includes(k))continue;const n=raw[k],tags=n.tags||[];let t=D.note_dates[k];
 if(!t){const m=/last synced (\d+) (\w{3})\w* (\d{4})/.exec(n.content||'');if(m)t=+m[3]+(mon.indexOf(m[2])+ .5)/12}
 if(!t)for(const g of tags)if(D.semesters[g])t=D.semesters[g];
 if(!t&&n.date){const d=new Date(n.date);if(!isNaN(d)&&!(k in localNotes))t=d.getFullYear()+d.getMonth()/12}
 const a=add({id:k,hub:'notes',title:n.title,t,note:true,url:'https://notes.abishai.in/'+k,text:/highlights/i.test((n.content||'').slice(0,400))?'':(n.content||'').replace(/\s+/g,' ').slice(0,260)});
 a.to=n.links||[];for(const g of tags){if(g.startsWith('thread-'))links.push({a:k,b:g.slice(7),pull:2});if(g=='cept'||g=='resfut'||D.areas?.some(f=>f.id==g))links.push({a:k,b:g,pull:1})}}
for(const n of N)if(n.to)for(const x of n.to)if(by[x]&&by[x]!==n&&!links.some(l=>l.a==n.id&&l.b==x||l.a==x&&l.b==n.id))links.push({a:n.id,b:x,pull:1});
const adj={};for(const n of N)adj[n.id]=[];
const E=[];const ek=(a,b)=>a<b?a+'|'+b:b+'|'+a,eBy={};
const edge=(a,b,o={})=>{const k=ek(a,b);if(eBy[k])return eBy[k];const e={k,a:by[a],b:by[b],pull:1,w:0,to:0,hot:0,ph:hash(k),pool:[],...o};E.push(e);eBy[k]=e;return e};
for(const l of links){if(!by[l.a]||!by[l.b])continue;edge(l.a,l.b,{pull:l.pull||1,why:l.why,real:true});adj[l.a].push(l.b);adj[l.b].push(l.a)}
/* things without a date borrow one from what they are tied to */
for(let r=0;r<3;r++)for(const n of N)if(!n.t&&!n.isHub){const q=adj[n.id].filter(i=>!by[i].area).map(i=>by[i].t).filter(Boolean);if(q.length)n.t=n.area?q.reduce((a,b)=>a+b)/q.length:Math.min(...q)+.001}
for(const n of N)if(!n.t&&!n.isHub)n.t=2019+hash(n.id)*7;
const kids={};for(const h of D.hubs)kids[h.id]=N.filter(n=>n.hub==h.id||n.also?.includes(h.id)).sort((a,b)=>a.t-b.t);
for(const h in kids)for(const n of kids[h])edge(h,n.id,{pull:.4,kin:true});
/* how closely the six are tied, counted from what is inside them */
const cross={};for(const e of E)if(e.real){const a=e.a.hub,b=e.b.hub;if(a&&b&&a!=b){const k=ek(a,b);cross[k]=(cross[k]||0)+1}}
for(const k in cross){const[a,b]=k.split('|');edge(a,b,{pull:Math.min(3,.6+Math.sqrt(cross[k])*.45),hubs:true,count:cross[k]})}
const areas=N.filter(n=>n.area);
const steps=['*',...D.nodes.filter(n=>n.step).map(n=>n.id).sort((a,b)=>by[a].t-by[b].t),'**'];
steps.forEach((id,i)=>{if(i>1&&i<steps.length-1)edge(steps[i-1],id,{pull:.4,spine:true})});
for(const n of N)Object.assign(n,{x:0,y:0,vx:0,vy:0,mx:0,my:0,s:0,a:0,c:0,lab:0,near:0,h1:hash(n.id),h2:hash(n.id+'y')});
/* ---------- night and day ---------- */
const DAY={bg:[1,1,1],amb:[.77,.75,.83],halo:[.71,.61,.97],free:[.74,.71,.82],line:[.17,.15,.24],hot:[.40,.17,.90],l:[84,79,96],h:[112,60,235],pulse:'118,64,242',hi:'#5a25d6',hub:'#17131f',side:'#4d475c',dot:'#625c70',txt:'#1a1525',txh:'#4c1bc4',tint:'#7038ea',clear:.13},
 NIGHT={bg:[.043,.035,.063],amb:[.30,.235,.46],halo:[.40,.235,.80],free:[.36,.28,.56],line:[.80,.78,.87],hot:[.66,.46,1],l:[176,171,190],h:[173,132,255],pulse:'160,120,255',hi:'#b79bff',hub:'#fff',side:'#c4bfd0',dot:'#a8a2b6',txt:'#f4f1fa',txh:'#c9b3ff',tint:'#9a6bff',clear:.075};
let theme='dark',Z=NIGHT;try{if(localStorage.threadsTheme=='light')theme='light'}catch{}
function setTheme(t){theme=t;Z=t=='light'?DAY:NIGHT;root.dataset.theme=t;document.querySelector('meta[name=theme-color]').content=t=='light'?'#ffffff':'#0b0910';try{localStorage.threadsTheme=t}catch{}for(const b of document.querySelectorAll('[data-to]'))b.setAttribute('aria-pressed',b.dataset.to==t);for(const n of N)n.pr=0;prepNear()}
for(const b of document.querySelectorAll('[data-to]'))b.onclick=()=>setTheme(b.dataset.to);
/* ---------- sizes and places ---------- */
let W,H,dpr,small,cx,cy;const stage=$('stage'),cv=$('cv'),g=cv.getContext('2d'),glc=$('gl');
const rem=()=>parseFloat(getComputedStyle(document.documentElement).fontSize);let R=16;
const cache={};
const txt=n=>n.isHub?1.5:n.note?.8:n.pic?0:n.area?(small?1.02:1.32):n.country?1.08:n.hub=='places'?.98:1.1;const short=n=>n.note&&n.title.length>(small?18:34)?n.title.slice(0,small?16:32).trimEnd()+'…':n.title;const face=n=>n.note?'Inter':'Newsreader';
const HP={influences:[-.6,-.5],projects:[.02,-.42],experiments:[.64,-.52],education:[.62,.26],places:[.0,.42],notes:[-.62,.24]};
function relax(P,fix,box){const L=[...P.keys()].filter(k=>k!==fix);for(let r=0;r<150;r++){for(let i=0;i<L.length;i++){const p=P.get(L[i]);
  for(const q of P.values()){if(q===p)continue;const dx=p.x-q.x||.1,dy=p.y-q.y||.1,ox=(p.w+q.w)/2+10-Math.abs(dx),oy=(p.h+q.h)/2+8-Math.abs(dy);if(ox>0&&oy>0){if(ox<oy)p.x+=Math.sign(dx)*ox*.5;else p.y+=Math.sign(dy)*oy*.5}}
  for(const b of box){const ox=Math.min(p.x+p.w/2-b[0],b[2]-p.x+p.w/2),oy=Math.min(p.y+p.h/2-b[1],b[3]-p.y+p.h/2);if(ox>0&&oy>0){if(oy<ox||b[0]<=0&&b[3]>=H)p.y-=oy*.5;else p.x+=ox*.5}}
  p.x=clamp(p.x,p.w/2+(small?10:R*7.4),W-p.w/2-(small?14:R*3.6));p.y=clamp(p.y,p.h/2+R*(small?3:3.6),H-p.h/2-14)}}}
const measure=n=>{const f=txt(n)*R;g.font='400 '+f+'px '+face(n);return[g.measureText(short(n)).width+18,f*1.3]};
function layout(id){ if(cache[id])return cache[id];const P=new Map(),shown=new Map();const show=(a,b,w)=>{const e=eBy[ek(a,b)];if(e)shown.set(e,Math.max(w,shown.get(e)||0))};
 if(id=='*'){ for(const h of D.hubs){const[u,v]=HP[h.id]||[Math.cos(hash(h.id)*TAU)*.7,Math.sin(hash(h.id)*TAU)*.7];const n=by[h.id],hx=cx+u*W*(small?.36:.4),hy=H*.47+v*H*.42;P.set(n.id,{x:hx,y:hy,s:0,hub:1,a:1});
   const K=kids[h.id].filter(k=>k.hub==h.id),rad=Math.min(W,H)*(small?.17:.155);K.forEach((k,i)=>{const a=i*2.39996+hash(h.id)*6,q=Math.sqrt((i+.9)/K.length);const z=k.pic?(small?28:R*3.6):0;P.set(k.id,{x:clamp(hx+Math.cos(a)*(.42+q*.74)*rad*1.45,z*.6+6,W-z*.6-6),y:clamp(hy+Math.sin(a)*(.42+q*.74)*rad,z*.6+6,H*.8),s:z,a:.9});show(h.id,k.id,.42)})}
  for(const e of E)if(e.hubs)shown.set(e,.75);
 }else if(id=='**'){const T=N.filter(n=>!n.isHub).sort((a,b)=>a.t-b.t),l=small?16:R*7.6,r=W-(small?24:R*4);T.forEach((n,i)=>{const band=n.area?.08:{influences:.2,projects:.36,experiments:.47,education:.6,places:.7,notes:.27}[n.hub];P.set(n.id,{x:lerp(l,r,i/(T.length-1)),y:H*(n.note?.06+.72*n.h1:clamp(band+(n.h1-.5)*.34,.07,.78)),s:n.pic?(small?24:R*2.8):0,a:1})});
  for(const e of E)if(e.real)shown.set(e,.7);
 }else{const n=by[id],hubF=n.isHub,big=n.pic?Math.min(H*.31,W*.34,340):0;const F={x:cx,y:cy,w:big||60,h:big||60,s:big,a:1,focus:1};P.set(id,F);
  let L=(id=='influences'?areas:hubF?kids[id]:[...new Set(adj[id])].map(i=>by[i])).slice().sort((a,b)=>a.t-b.t);
  const si=steps.indexOf(id),soft=new Set();if(si>0)for(const j of[si-1,si+1]){const s=steps[j];if(s&&s[0]!='*'&&!L.includes(by[s])){L.push(by[s]);soft.add(s)}}
  if(id!='influences')L.sort((a,b)=>a.t-b.t);const many=L.length>30;
  L.forEach((k,i)=>{const f=L.length>1?i/(L.length-1):.5,A=many?i*2.39996:id=='influences'?lerp(214,-62,f)*Math.PI/180:lerp(212,-32,f)*Math.PI/180,q=many?Math.sqrt((i+2)/(L.length+2)):id=='influences'?i%2?.98:.8:.74+.26*k.h1;const pic=k.pic?(many?R*2.6:soft.has(k.id)?R*4.2:small?50:R*(6.2+1.8*k.h2)):0;let w=pic,h=pic;if(!pic){if(k.note&&(many||L.length>16))w=h=10;else[w,h]=measure(k)}
   const o={x:cx+Math.cos(A)*W*(many?.4:.35)*q,y:cy-Math.sin(A)*H*(many?.43:.39)*q+(many?0:H*.05*(k.h2-.5)),w:Math.max(w,12),h:Math.max(h,12),s:pic,a:soft.has(k.id)?.55:1,name:!k.pic&&!(k.note&&(many||L.length>16))};P.set(k.id,o);show(id,k.id,soft.has(k.id)?.4:hubF?.55:1)});
  relax(P,id,[[0,H-(small?70:R*7),W*(small?.8:.62),H+400],[cx-(big*.52+16||60),cy-(big*.54+12||40),cx+(big*.52+16||60),cy+(big*.54+12||40)]]);
  if(id=='influences'){const seen=new Set();for(const f of areas){const o=P.get(f.id),M=adj[f.id].map(i=>by[i]).filter(k=>k.hub=='influences'&&!k.area);let j=0;for(const k of M){if(!seen.has(k)){seen.add(k);const own=M.filter(m=>adj[m.id].map(i=>by[i]).find(i=>i.area)==f).length,z=Math.atan2(cy-o.y,(cx-o.x)*.8)+(own>1?lerp(-1.15,1.15,j/(own-1)):.7),d=R*(2.5+.8*(j%2)),u=o.x+Math.cos(z)*d,v=o.y+Math.sin(z)*d;j++;P.set(k.id,{x:clamp(u,12,W-14),y:clamp(v,R*3.6,H-14),w:10,h:10,s:0,a:1,name:false})}show(f.id,k.id,.45)}}}
  for(const k of L){const o=P.get(k.id);if(o.name){o.flip=o.x<cx;o.x+=o.flip?o.w/2-7:7-o.w/2}}
  for(const a of L)for(const b of L)if(a!==b){const e=eBy[ek(a.id,b.id)];if(e&&e.real&&!shown.has(e))shown.set(e,.42)}
  if(!hubF)for(const h of[n.hub,...(n.also||[])])show(h,id,.7);
 }
 /* the six wait at the left when they are not the subject */
 if(id!='*')D.hubs.forEach((h,i)=>{if(!P.has(h.id))P.set(h.id,{x:small?9:R*1.25,y:small?R*4.6+i*15:R*5.4+i*R*1.75,s:0,a:1,side:1})});
 return cache[id]={P,shown}}
function home(n){const o=layout('*').P.get(n.id);return o}
/* ---------- pictures, printed in grain ---------- */
const imgs={};
function noise(n){return Math.random()}
function prep(n){if(n.pr||!n.pic)return;n.pr=1;const im=new Image();im.decoding='async';im.onload=()=>{n.ar=im.width/im.height;const make=(css,mode)=>{const k=mode=='col'?Math.min(dpr,2):Math.min(dpr,2),s=css*k,w=Math.max(1,Math.round(n.ar>1?s:s*n.ar)),h=Math.max(1,Math.round(n.ar>1?s/n.ar:s));const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';
   /* step down, so small prints stay clear */
   let src=im,sw=im.width,sh=im.height;while(sw>w*2){const t=document.createElement('canvas');sw=t.width=Math.ceil(sw/2);sh=t.height=Math.ceil(sh/2);t.getContext('2d').drawImage(src,0,0,sw,sh);src=t}
   x.drawImage(src,0,0,w,h);const d=x.getImageData(0,0,w,h),p=d.data,L=[];for(let i=0;i<p.length;i+=16)if(p[i+3]>150)L.push(p[i]*.3+p[i+1]*.59+p[i+2]*.11);L.sort((a,b)=>a-b);const lo=L[L.length*.03|0]||0,hi=Math.max(lo+40,L[L.length*.97|0]||255);
   const cell=mode=='col'?k:Math.max(1,Math.round(k*.8)),cw=Math.ceil(w/cell)+1,nz=new Float32Array(cw*(Math.ceil(h/cell)+1)).map(()=>Math.random()+Math.random()-1);
   for(let y=0;y<h;y++)for(let q=0;q<w;q++){const i=(y*w+q)*4;if(!p[i+3])continue;const v=nz[(y/cell|0)*cw+(q/cell|0)],l=p[i]*.3+p[i+1]*.59+p[i+2]*.11,t=clamp((l-lo)/(hi-lo));
    if(n.drawn){const A=clamp((p[i+3]/255-.13)*1.55);const day=Z===DAY;if(day){if(mode=='col')for(let c=0;c<3;c++)p[i+c]=p[i+c]*.92+v*40;else{p[i]=40+v*20;p[i+1]=35+v*20;p[i+2]=54+v*20}}else if(mode=='col'){const f=255-2*l,m=p[i+3]>200?.86:1;for(let c=0;c<3;c++)p[i+c]=Math.max(150,(p[i+c]+f)*m+35)+v*40}else{p[i]=236+v*19;p[i+1]=232+v*19;p[i+2]=246+v*9}p[i+3]=255*clamp(A*(1+v*(mode=='col'?.35:.75)))}
    else if(mode=='col'){const lift=Z===NIGHT&&lo<60?(60-lo)*.75*(1-t):0;for(let c=0;c<3;c++)p[i+c]=p[i+c]*.96+lift+v*54}
    else{const z=Z===DAY?28+176*t+v*60:62+178*Math.pow(t,.85)+v*66;p[i]=z*.97;p[i+1]=z*.95;p[i+2]=Math.min(255,z*1.04+6)}}
   x.putImageData(d,0,0);return c};
  const tint=c=>{const t=document.createElement('canvas');t.width=c.width;t.height=c.height;const x=t.getContext('2d');x.drawImage(c,0,0);x.globalCompositeOperation='source-atop';x.globalAlpha=.62;x.fillStyle=Z.tint;x.fillRect(0,0,t.width,t.height);return t};
  const B=Math.min(H*.31,W*.34,340);n.sm=make(R*7,'st');n.smp=tint(n.sm);n.bg=make(B,'st');n.col=make(B,'col');{const q=document.createElement('canvas');q.width=q.height=44;const x=q.getContext('2d'),e=26,w=n.ar>1?e:e*n.ar,h=n.ar>1?e/n.ar:e;for(let i=0;i<(n.drawn?9:3);i++)for(const[u,v]of[[0,0],[2,0],[-2,0],[0,2],[0,-2]])x.drawImage(n.bg,22-w/2+u,22-h/2+v,w,h);const t=document.createElement('canvas');t.width=t.height=15;t.getContext('2d').drawImage(q,0,0,15,15);x.clearRect(0,0,44,44);x.drawImage(t,0,0,44,44);x.globalCompositeOperation='source-in';x.fillStyle='#fff';x.fillRect(0,0,44,44);n.sil=q}n.ready=1};im.onerror=()=>{if(n.full&&!im.src.endsWith(n.full))im.src=n.full};im.src=n.pic}
/* ---------- grain ---------- */
const gl=glc.getContext('webgl',{antialias:false,alpha:false,preserveDrawingBuffer:false});let paper,dust,NG=0,G,buf;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o},prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n.replace('[0]','')]=gl.getUniformLocation(p,n)}return{p,u}};
if(gl){paper=prog('attribute vec2 q;void main(){gl_Position=vec4(q,0.,1.);}',`precision highp float;uniform vec2 S;uniform float d,T,scr,base;uniform vec4 M;uniform vec4 B[8];uniform vec4 C[8];uniform sampler2D K;uniform vec3 bg,am,ha;
 float h(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 float fbm(vec2 p){return n(p)*.55+n(p*2.1+7.)*.28+n(p*4.3+3.)*.17;}
 void main(){vec2 p=vec2(gl_FragCoord.x,S.y*d-gl_FragCoord.y)/d;float fine=d>1.5?.5:1.;vec2 c=floor(p/fine),c2=floor(p/fine/2.);
  float f=fbm(p*.0042+vec2(T*.02,scr*.35)),f2=fbm(p*vec2(.0016,.0075)+vec2(scr*.22,T*.012));
  float g=base*(.25+1.5*f*f),v=0.;float yy=p.y/S.y;
  float ridge=.80+.16*(f2-.5)+.10*(n(vec2(p.x*.0021+scr*.45,scr*.13))-.5);
  float hz=smoothstep(ridge-.05,ridge+.03,yy);g+=hz*mix(.40,.10,smoothstep(ridge,1.12,yy))*(.35+1.1*f);
  float r3=ridge-.15+.08*(f-.5);g+=smoothstep(r3-.03,r3+.02,yy)*.10*(1.-hz)*(.3+f);
  float fa=fbm(p*.011+T*.03);for(int i=0;i<8;i++){vec4 b=B[i];vec2 q=(p-b.xy)/b.z;float e=b.w*exp(-dot(q,q)*(.6+2.4*fa))*(.15+2.55*fa*fa);g+=e*(1.-C[i].x);v+=e*C[i].x;}
  float cl=1.-.93*smoothstep(S.x*.0+M.x*1.25,M.x*.6,p.x)*smoothstep(M.y*1.25,M.y,p.y);cl*=1.-.93*smoothstep(M.z*2.8,M.z*.5,S.x-p.x)*smoothstep(M.w*1.7,M.w*.7,S.y-p.y);g*=cl;v*=mix(cl,1.,.15);
  float hole=1.-smoothstep(.04,.95,texture2D(K,p/S).r);g*=hole;v*=hole;
  float r=h(c+17.),r2=h(c2+91.),a=0.;vec3 k=am;
  if(r<g)a=.72; if(r2<g*.32)a=max(a,.5);
  float pr=h(c+203.),pr2=h(c2+307.);if(pr<v){a=.85;k=ha;}if(pr2<v*.3){a=max(a,.6);k=ha;}
  gl_FragColor=vec4(mix(bg,k,a),1.);}`);
 dust=prog('attribute vec2 p;attribute vec3 z;uniform vec2 S;uniform float d;varying vec2 v;varying vec2 w;void main(){w=p/S;gl_Position=vec4(p.x/S.x*2.-1.,1.-p.y/S.y*2.,0.,1.);gl_PointSize=z.x*d;v=z.yz;}',
 'precision mediump float;varying vec2 v;varying vec2 w;uniform sampler2D K;uniform vec3 fr,li,ho;void main(){float a=v.y;if(a<0.)a=-a*(1.-smoothstep(.06,.62,texture2D(K,w).r));vec3 c=v.y<0.?fr:mix(li,ho,v.x);gl_FragColor=vec4(c,a);}');
 buf=gl.createBuffer();paper.q=gl.createBuffer();gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);gl.bindBuffer(gl.ARRAY_BUFFER,paper.q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)}
const mk=document.createElement('canvas'),mc=mk.getContext('2d',{willReadFrequently:true});let free=[];
function seed(){NG=!gl?0:small?9000:Math.min(30000,Math.round(W*H/30));G={x:new Float32Array(NG),y:new Float32Array(NG),hx:new Float32Array(NG),hy:new Float32Array(NG),t:new Float32Array(NG),j:new Float32Array(NG),r:new Float32Array(NG),e:new Array(NG).fill(null),v:new Float32Array(NG*5)};free=[];for(const e of E)e.pool.length=0;
 for(let i=0;i<NG;i++){G.x[i]=G.hx[i]=Math.random()*W;G.y[i]=G.hy[i]=Math.random()*H;let a=0;for(let k=0;k<4;k++)a+=Math.random()-.5;G.j[i]=a;G.r[i]=Math.random();free.push(i)}}
let mode='grain';try{mode=localStorage.threads2||mode}catch{}if(!gl)mode='lines';
/* ---------- where we are ---------- */
let pin=null,pinY=0,cur=null,settled=true,hov=null,listHov=null,auto=null,autoAt=0,P={x:-999,y:-999,in:false,moved:false,r:0,down:0},listen=0,listenTo=0,everything=false;
const seg=()=>innerHeight*(small?.42:.46),tall=$('tall');
const where=()=>clamp(scrollY/seg(),0,steps.length-1);
function size(){const b=stage.getBoundingClientRect();W=b.width;H=b.height;small=innerWidth<=760;R=rem();dpr=Math.min(devicePixelRatio||1,2);cx=W*(small?.5:.53);cy=H*(small?.42:.44);
 for(const c of[cv,glc]){c.width=Math.round(W*dpr);c.height=Math.round(H*dpr)}for(const k in cache)delete cache[k];tall.style.height=innerHeight+seg()*(steps.length-1)+'px';for(const n of N){n.pr=0}seed()}
let rs;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{const i=Math.round(where());size();scrollTo(0,i*seg());prepNear()},120)});
function prepNear(){const i=Math.round(where());steps.map((id,k)=>[Math.abs(k-i),by[id]]).filter(a=>a[1]).sort((a,b)=>a[0]-b[0]).forEach((a,k)=>setTimeout(()=>prep(a[1]),k*22));prep(by['kenya-hara']||{})}
let trail=[];const go=(id,quiet)=>{panel.classList.remove('about');if(!quiet&&cur&&cur!=id&&cur!='*')trail.push(cur);if(id=='*'||id=='**')trail=[];names=false;tb();const i=steps.indexOf(id);if(i>=0){pin=null;scrollTo({top:Math.ceil(i*seg()),behavior:'instant'})/* the things themselves glide; a smooth scroll can stall halfway */}else if(by[id]){pin=id;pinY=scrollY;prep(by[id])}};
addEventListener('scroll',()=>{if(pin&&Math.abs(scrollY-pinY)>innerHeight*.12)pin=null},{passive:true});
for(const e of['wheel','touchmove'])addEventListener(e,()=>{if(trail.length&&!panel.matches(':hover')){trail=[];tb()}},{passive:true});
let names=false;const tb=()=>{const b=$('back'),t=trail[trail.length-1];b.hidden=!t;if(t)b.title='Back to '+(t=='**'?'everything':by[t].title),b.setAttribute('aria-label',b.title)};$('back').onclick=()=>{const t=trail.pop();if(t)go(t,1);tb()};
/* ---------- the right-hand side ---------- */
const panel=$('panel'),info=$('info'),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const kind={projects:'project',experiments:'experiment',influences:'influence',areas:'area',places:'place',notes:'note',education:'education'};
const yr=n=>n.when||(n.note?Math.floor(n.t):'');
const notesOf=id=>by[id]&&!by[id].isHub?[...new Set(adj[id])].filter(i=>by[i].note).length:0,crowd=id=>new Set(adj[id]).size>15;
function hint(){const c=notesOf(cur),n=by[cur],w=c==1?'the note':`the ${c} notes`;$('hint').textContent=cur=='*'?'Scroll, or click anything':cur=='**'?'Hover to follow a thread':n.isHub?(n.id=='notes'?'Hover to find a note, click to open it':''):n.note?'Read the note ↗':c&&crowd(cur)?'Hover to find a note, click to open it':c?(names?'Hide '+w:`Click to see ${w} tied to this`):''}
/* the address keeps your place, so going back from a project brings you here again */
const place=()=>{const h=cur=='*'?'':cur=='**'?'#everything':'#'+encodeURIComponent(cur);if(location.hash!=h)history.replaceState(null,'',location.pathname+h)};
$('hint').onclick=()=>{const n=by[cur];if(n?.note)open(n.url,'_blank','noopener');else if(notesOf(cur)&&!crowd(cur)){names=!names;hint()}else if(cur=='*')go(steps[1])};
const out=u=>/^\//.test(u)?'':'target="_blank" rel="noopener"';
function tell(id){names=false;const n=by[id];let tail='',lead='',L=[],say='',extra='',when='';
 if(id=='*'){say='Pull a project and see what comes with it.';L=D.hubs.map(h=>[by[h.id],'',kids[h.id].length]);when='2018 to 2026'}
 else if(id=='**'){const e=E.filter(e=>e.real);say=`${N.length-D.hubs.length} things, ${e.length} threads.`;L=D.hubs.map(h=>[by[h.id],'',kids[h.id].length]);when='all of it'}
 else{when=n.isHub?kids[id].length+' things':yr(n)||kind[n.hub];
  if(id=='influences'){say='The areas I take things from.';const inf=k=>adj[k.id].map(i=>by[i]).filter(i=>i.hub=='influences'&&!i.area);L=areas.map(k=>[k,'',adj[k.id].length,inf(k)]);when=kids[id].length-areas.length+' influences'}
  else if(n.isHub){L=kids[id].slice().reverse().map(k=>[k,'',yr(k)])}
  else{say=n.line||'';const seen=new Set();L=adj[id].map(i=>by[i]).filter(k=>!seen.has(k)&&seen.add(k)).sort((a,b)=>eBy[ek(id,b.id)].pull-eBy[ek(id,a.id)].pull||a.t-b.t).map(k=>[k,eBy[ek(id,k.id)].why||'',k.area?'area':kind[k.hub]]);if(n.area)when='area';
   if(n.text)extra+=`<p>${esc(n.text)}…</p>`;if(n.credit)tail=`<p class="credit">${esc(n.credit)}</p>`;
   if(n.url)lead=`<p class="go"><a href="${esc(n.url)}" ${out(n.url)}>${n.note?'Read the note':n.go?esc(n.go[0].toUpperCase()+n.go.slice(1)):n.hub=='influences'?'Go and see':n.hub=='education'?'Go to their site':'Open the project'}${/^\//.test(n.url)?'':' ↗'}</a>${n.url2?`<br><a href="${esc(n.url2)}" ${out(n.url2)}>${esc(n.go2[0].toUpperCase()+n.go2.slice(1))} ↗</a>`:''}</p>`;if(n.note&&n.text){say='';lead=`<p class="by" style="margin:0;font-size:.92rem;color:#cdc8d8">${esc(n.text)}…</p>`+lead;extra=''}}}
 const lim=id=='influences'?99:8,row=([k,why,s,mem])=>`<li data-id="${esc(k.id)}"${k.note?' class="n"':''}><button type="button">${esc(k.title)}${k.note?'':`<small>${esc(s)}</small>`}</button>${k.note?`<a href="${esc(k.url)}" target="_blank" rel="noopener" aria-label="Read ${esc(k.title)}">read ↗</a>`:''}${why?`<p>${esc(why)}</p>`:''}${mem?.length?`<div class="mem">${mem.map(i=>`<button type="button" data-id="${esc(i.id)}">${esc(i.title)}</button>`).join('')}</div>`:''}</li>`;
 const more=extra||L.length>lim||L.some(l=>l[1]);
 info.innerHTML=(n?.by?`<p class="by">${esc(n.by)}</p>`:'')+(say?`<p class="say">${esc(say)}</p>`:'')+lead+tail+(L.length?`<ul class="ties">${L.slice(0,lim).map(row).join('')}</ul>`:'')+(L.length>lim?`<div class="extra"><ul class="ties" style="margin:0">${L.slice(lim).map(row).join('')}</ul></div>`:'')+`<div class="extra">${extra}</div>`+(more?`<button type="button" class="more" aria-expanded="false">Read more</button>`:'');
 panel.classList.remove('open');panel.scrollTop=0;$('when').textContent=when;$('title').textContent=id=='*'?'Threads':id=='**'?'Everything':n.title;stage.style.setProperty('--th',$('title').offsetHeight+'px');$('all').setAttribute('aria-current',id=='**');way(id);hint();
 const y=n&&!n.isHub?Math.floor(n.t):0;for(const b of $('years').children)b.setAttribute('aria-current',String(+b.dataset.y==y));place();auto=null;autoAt=performance.now()+1100;listHov=null;shownAuto=undefined}
info.addEventListener('click',e=>{const m=e.target.closest('.more');if(m){const o=panel.classList.toggle('open');m.textContent=o?'Less':'Read more';m.setAttribute('aria-expanded',o);return}const l=e.target.closest('button')?.closest('[data-id]');if(l)go(l.dataset.id)});
info.addEventListener('pointerover',e=>{listHov=e.target.closest('[data-id]')?.dataset.id||null});info.addEventListener('pointerleave',()=>listHov=null);
info.addEventListener('focusin',e=>{listHov=e.target.closest('li')?.dataset.id||null});info.addEventListener('focusout',()=>listHov=null);
$('about').onclick=()=>{const o=panel.classList.toggle('about');$('about').setAttribute('aria-pressed',o)};
const setMode=m=>{if(!gl)m='lines';mode=m;try{localStorage.threads2=m}catch{}for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',b.dataset.mode==m)};
for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>setMode(b.dataset.mode);
$('all').onclick=()=>go('**');
/* ---------- the bar at the top: where this thing sits, its neighbours, and the thread that is lit ---------- */
const parent=n=>{if(n.hub=='influences'&&!n.area)return adj[n.id].map(i=>by[i]).find(i=>i.area);if(n.hub=='places'&&n.in)return by[n.in];if(n.hub=='notes')return adj[n.id].map(i=>by[i]).find(i=>i.area)};
let round=[];
function way(id){const n=by[id],w=[['*',id=='*'?'the whole landscape':'landscape']];if(id=='**')w.push(['**','everything at once']);
 else if(n){if(!n.isHub)w.push([n.hub,by[n.hub].title]);const p=!n.isHub&&parent(n);if(p)w.push([p.id,p.title]);w.push([id,n.title])}
 $('path').innerHTML=w.map(([i,t],k)=>`<li${i==id?' class="now"':''}><button type="button" data-go="${esc(i)}"${i==id?' aria-current="page"':''}>${esc(t)}</button></li>`).join('');
 const p=n&&!n.isHub&&parent(n);round=!n?[]:n.isHub?D.hubs.map(h=>h.id):n.area?areas.map(a=>a.id):p?kids[n.hub].filter(k=>adj[p.id].includes(k.id)).map(k=>k.id):kids[n.hub].map(k=>k.id);if(n&&round.length<2)round=kids[n.hub].map(k=>k.id);
 const i=round.indexOf(id);for(const[b,d]of[['prev',-1],['next',1]]){const k=round.length>1&&i>=0&&by[round[(i+d+round.length)%round.length]];$(b).hidden=!k;if(k){$(b).title=k.title;$(b).setAttribute('aria-label',(d<0?'Before: ':'Next: ')+k.title);$(b).onclick=()=>go(k.id)}}
 $('q').placeholder=n&&(id=='influences'||n.hub=='influences')&&!small?'Search influences':'Search';}
function tie(id){const t=$('tie'),e=id&&cur&&by[cur]&&eBy[ek(cur,id)];if(!id||id==cur||!e){t.classList.remove('on');return}t.innerHTML=(e.why?`<i>${esc(e.why)}</i>`:'')+`<button type="button" data-go="${esc(id)}">${esc(by[id].title)}</button>`;t.classList.add('on')}
$('way').onclick=e=>{const b=e.target.closest('[data-go]');if(b)go(b.dataset.go)};
/* ---------- search ---------- */
const plain=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),q=$('q'),res=$('res');let found=[],at=-1;
function search(){const s=plain(q.value).trim(),near=by[cur]&&(cur=='influences'||by[cur].hub=='influences');
 if(!s)found=near||cur=='*'?areas:[];
 else{const w=s.split(/\s+/);found=N.map(n=>{const t=plain(n.title),more=plain([n.by,n.line,n.text,n.note?'':adj[n.id]?.map(i=>by[i].area?by[i].title:'').join(' ')].join(' '));let v=0;for(const x of w){const a=t.startsWith(x)?6:(' '+t).includes(' '+x)?5:t.includes(x)&&x.length>2?3:n.by&&(' '+plain(n.by)).includes(' '+x)?5.8:(' '+more).includes(' '+x)?1.2:0;if(!a)return[0,n];v+=a}return[v/w.length+(near&&n.hub=='influences'?2:0)+(n.isHub||n.area?.8:0)-(n.note?.4:0),n]}).filter(a=>a[0]).sort((a,b)=>b[0]-a[0]).slice(0,9).map(a=>a[1])}
 at=s&&found.length?0:-1;show();}
function show(){res.hidden=!found.length&&!q.value.trim();q.setAttribute('aria-expanded',!res.hidden);res.innerHTML=found.map((n,i)=>`<li role="option" id="o${i}" data-id="${esc(n.id)}" aria-selected="${i==at}"><span>${esc(n.title)}</span><small>${n.isHub?'':n.area?'area':kind[n.hub]}</small></li>`).join('')||'<li class="none">Nothing here by that name</li>';q.setAttribute('aria-activedescendant',at>=0?'o'+at:'');res.children[at]?.scrollIntoView({block:'nearest'})}
const shutq=()=>{res.hidden=true;q.setAttribute('aria-expanded',false)},pickq=id=>{q.value='';shutq();q.blur();go(id)};
q.oninput=q.onfocus=search;q.onblur=()=>setTimeout(shutq,150);
q.onkeydown=e=>{if(e.key=='ArrowDown'||e.key=='ArrowUp'){e.preventDefault();if(found.length){at=(at+(e.key=='ArrowDown'?1:-1)+found.length)%found.length;show()}}else if(e.key=='Enter'&&found[Math.max(at,0)])pickq(found[Math.max(at,0)].id);else if(e.key=='Escape'){q.value='';shutq();q.blur()}};
res.onpointerdown=e=>{e.preventDefault();const l=e.target.closest('[data-id]');if(l)pickq(l.dataset.id)};
$('hubs').innerHTML=D.hubs.map(h=>`<button type="button" data-h="${h.id}">${h.title}</button>`).join('');$('hubs').onclick=e=>e.target.dataset.h&&go(e.target.dataset.h);
const ys=[...new Set(steps.map(i=>by[i]&&Math.floor(by[i].t)).filter(Boolean))];$('years').innerHTML=ys.map(y=>`<button type="button" data-y="${y}">${y}</button>`).join('');
$('years').onclick=e=>{const y=+e.target.dataset.y;if(!y)return;const q=steps.filter(i=>by[i]&&Math.floor(by[i].t)==y);go(q[(q.indexOf(cur)+1)%q.length])};
addEventListener('keydown',e=>{if(e.target.closest?.('.find'))return;if(e.key=='/'){e.preventDefault();$('q').focus();return}if(e.key=='Escape')go(trail.length?trail.pop():'*',1);if(e.metaKey||e.ctrlKey||e.altKey)return;const d=e.key=='ArrowRight'||e.key=='ArrowDown'?1:e.key=='ArrowLeft'||e.key=='ArrowUp'?-1:0;if(d){e.preventDefault();pin=null;scrollTo({top:clamp(Math.round(where())+d,0,steps.length-1)*seg(),behavior:calm.matches?'auto':'smooth'})}});
/* ---------- the pointer listens ---------- */
let lx=-1,ly=-1;const over=e=>e.target.closest('button,a,input,nav,.find');
stage.addEventListener('pointermove',e=>{if(e.pointerType=='touch')return;if(over(e)){P.in=false;lx=-1;return}if(e.clientX==lx&&e.clientY==ly)return;lx=e.clientX;ly=e.clientY;P.x=lx;P.y=ly;P.in=true});
stage.addEventListener('pointerleave',()=>{P.in=false;hov=null;if(!everything)listenTo=0;P.down=0});
stage.addEventListener('pointerdown',e=>{if(over(e))return;P.dx=e.clientX;P.dy=e.clientY;if(e.pointerType!='touch'&&e.button==0){P.down=1;if(!hov)listenTo=1}});
addEventListener('pointerup',()=>{P.down=0;if(!everything)listenTo=0});
const hit=(x,y)=>{let b=null,bd=1e9;const pin2=layoutNow();for(const n of N){if(n.a<.25&&listen<.5&&!(n.sp>.7))continue;const o=pin2.P.get(n.id);if(!o&&listen<.5&&!(n.sp>.7))continue;let d;const px=n.x+n.mx,py=n.y+n.my;if(n.isHub&&n.side&&n.tw)d=x>px-10&&x<px+n.tw+18&&Math.abs(y-py)<(small?8:R*.86)?0:99;else if(n.tw&&!n.pic&&!n.mid&&n.shown>.3|0){const l=n.flip?px-n.tw-8:px-8;d=x>l&&x<l+n.tw+16&&Math.abs(y-py)<Math.max(11,n.th*.7)?0:Math.hypot(x-px,y-py)}else if(n.isHub&&n.mid)d=Math.max(0,Math.hypot((x-px)/2.2,y-py)-n.tw*.2);else d=Math.max(0,Math.hypot(x-px,y-py)-n.s*.4);if(d<13&&d<bd){bd=d;b=n}}return b};
stage.addEventListener('click',e=>{if(over(e)||Math.hypot(e.clientX-P.dx,e.clientY-P.dy)>8)return;const n=hit(e.clientX,e.clientY);if(n&&n.id!=cur)go(n.id);else if(n&&n.note)open(n.url,'_blank','noopener');else if(n&&notesOf(cur)&&!crowd(cur)){names=!names;hint()}else if(!n&&trail.length){go(trail.pop(),1);tb()}});
const layoutNow=()=>layout(pin||steps[Math.round(where())]);
/* ---------- drawing ---------- */
let spotId=null;const ring=new Map();
function light(id){ring.clear();for(const n of N)n.lok=0;if(!id)return;const n0=by[id];ring.set(id,1);const near=n=>n.isHub?kids[n.id].map(k=>k.id):adj[n.id];const one=near(n0);for(const i of one)if(!ring.has(i))ring.set(i,.8);if(!n0.isHub)for(const i of one)for(const j of near(by[i]))if(!ring.has(j)&&!by[j].isHub)ring.set(j,.34);
 const Rk=[],L=layout(cur).P;for(const n of N)if(n.tw&&!ring.has(n.id)&&L.get(n.id)?.name)Rk.push([n.X-(n.flip?n.tw+9:0),n.Y-9,n.X+(n.flip?0:n.tw+9),n.Y+9]);
 for(const[i,v]of[...ring].sort((a,b)=>b[1]-a[1])){const n=by[i];if(n.isHub)continue;const f=(n.pic?.95:txt(n))*R;g.font=`400 ${f}px ${face(n)}`;const t=g.measureText(short(n)).width,o=L.get(i),B=n.pic&&n.s>3?[n.X-t/2,n.Y+n.s*.5,n.X+t/2,n.Y+n.s*.5+f*1.3]:(o?.name?o.flip:n.X+t+16>W-(small?6:R*2.6))?[n.X-t-9,n.Y-f*.6,n.X,n.Y+f*.6]:[n.X,n.Y-f*.6,n.X+t+9,n.Y+f*.6];if(v==1||!Rk.some(q=>B[0]<q[2]&&B[2]>q[0]&&B[1]<q[3]&&B[3]>q[1])){Rk.push(B);n.lok=1}}}
let shownAuto,last=performance.now(),T=0,busy=0;
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;const still=calm.matches;if(!still)T+=dt;
 const w=where(),i=Math.floor(w),fr=ss(.24,.76,w-i),A=layout(pin||steps[i]),B=pin||i>=steps.length-1?A:layout(steps[i+1]),m=pin?0:fr;
 const id=pin||steps[Math.round(w)];if(id!==cur){cur=id;tell(id)}
 $('title').classList.toggle('out',!pin&&m>.06&&m<.94);
 const f=by[cur],L=layout(cur),k=still?1:1-Math.exp(-dt*9);listen=still?listenTo:listen+(listenTo-listen)*(1-Math.exp(-dt*(listenTo?2.2:6)));if(listen<.002)listen=0;
 /* what is lit: under the pointer, in the list, or each thread in its turn */
 hov=P.in?hit(P.x,P.y):null;stage.classList.toggle('hot',!!hov&&(hov.id!=cur||!!hov.url));
 if(f&&now>autoAt){const Q=(f.id=='influences'?areas.map(n=>n.id):f.isHub?kids[f.id].map(n=>n.id):[...new Set(adj[f.id])]);if(Q.length){const q=Q.indexOf(auto);auto=Q[(q+1)%Q.length]}autoAt=now+(still?1e9:2600)}
 const spot=listHov||(hov&&hov.id!=cur?hov.id:null);if(spot!==spotId){spotId=spot;light(spot)}const lit=spot||(hov?null:auto);if(lit!==shownAuto){shownAuto=lit;tie(lit);for(const li of info.querySelectorAll('li'))li.classList.toggle('on',li.dataset.id==lit)}
 const HO=layout('*').P,sway=still?0:1,rad=lerp(small?0:120,Math.hypot(W,H),listen*listen);
 for(const n of N){const a=A.P.get(n.id),b=B.P.get(n.id),h=HO.get(n.id);const bx=h.x+(n.h1-.5)*W*.16,byy=((h.y-w*H*(.05+.05*n.h2)+n.h2*H*.5)%H+H)%H;
  const g1=a||{x:bx,y:byy,s:0,a:0},g2=b||{x:bx,y:byy,s:0,a:0};let tx=lerp(g1.x,g2.x,m),ty=lerp(g1.y,g2.y,m);const ts=lerp(g1.s||0,g2.s||0,m),ta=lerp(a?g1.a:0,b?g2.a:0,m);
  tx+=Math.sin(T*.32+n.h1*40)*3*sway*(ta>0&&!g1.side?1:.6);ty+=Math.cos(T*.27+n.h2*40)*3*sway*(g1.side?0:1);
  if(!n.on){n.x=tx;n.y=ty;n.on=1}
  if(Math.abs(ty-n.y)>H*.7&&ta==0){n.y=ty;n.x=tx}n.x+=(tx-n.x)*k;n.y+=(ty-n.y)*k;n.s+=(ts-n.s)*k;n.a+=(Math.max(ta,listen*.9)-n.a)*k;
  const isF=cur==n.id;n.c+=((isF&&!(m>.12&&m<.88)||hov===n&&isF?1:0)-n.c)*(still?1:1-Math.exp(-dt*4));n.focus=isF;n.side=(m<.5?g1:g2).side;n.asHub=lerp(g1.hub||0,g2.hub||0,m);
  /* a little magnetism */
  const dx=P.x-n.x,dy=P.y-n.y,d=Math.hypot(dx,dy),q=P.in&&n.a>.05?Math.max(0,1-d/150):0,pull=q*q*(isF?.16:.42);n.near+=((P.in&&d<rad&&n.a>.05?1:0)*(isF?0:1)-n.near)*k;
  n.vx+=((dx*pull-n.mx)*130-n.vx*15)*dt;n.vy+=((dy*pull-n.my)*130-n.vy*15)*dt;if(still){n.mx=n.my=0}else{n.mx+=n.vx*dt;n.my+=n.vy*dt}
  const want=(hov===n||lit===n.id?1:0);n.lab+=(want-n.lab)*(1-Math.exp(-dt*10));const rg=spotId?ring.get(n.id)||0:0;n.sp=(n.sp||0)+(rg-(n.sp||0))*(1-Math.exp(-dt*9));n.dim=(n.dim??1)+((spotId&&!rg&&!isF?.38:1)-(n.dim??1))*(1-Math.exp(-dt*7));n.X=n.x+n.mx;n.Y=n.y+n.my;n.rad=n.s?n.s*.46:n.asHub?26:5}
 for(const e of E){const v=lerp(A.shown.get(e)||0,B.shown.get(e)||0,m);e.to=Math.max(v,e.real?listen*.75*(Math.hypot((e.a.X+e.b.X)/2-P.x,(e.a.Y+e.b.Y)/2-P.y)<rad||everything?1:0):0);if(spotId&&e.real){const u=ring.get(e.a.id)||0,v2=ring.get(e.b.id)||0;if(u&&v2)e.to=Math.max(e.to,Math.max(u,v2)==1?1:Math.min(u,v2)>.5||Math.max(u,v2)>.5?.4:.0)}e.dim=(e.dim??1)+((spotId&&!((ring.get(e.a.id)||0)&&(ring.get(e.b.id)||0))&&!e.hot?.28:1)-(e.dim??1))*k;e.w+=(e.to-e.w)*k;if(e.w<.004)e.w=0;
  const h=lit&&(e.a.id==lit||e.b.id==lit)&&(e.a.id==cur||e.b.id==cur||spotId&&e.real)?1:listen>.3&&e.real?listen*.55:0;e.hot+=((e.to>.02?h:0)-e.hot)*(1-Math.exp(-dt*7));
  if(e.w){const dx=e.b.X-e.a.X,dy=e.b.Y-e.a.Y,l=Math.hypot(dx,dy)||1,r1=Math.min(e.a.rad,l*.4),r2=Math.min(e.b.rad,l*.4);e.x1=e.a.X+dx/l*r1;e.y1=e.a.Y+dy/l*r1;e.x2=e.b.X-dx/l*r2;e.y2=e.b.Y-dy/l*r2;e.l=l-r1-r2;e.nx=-dy/l;e.ny=dx/l}}
 paint(dt,m,f,w,lit)}
function paint(dt,m,f,w,lit){
 const grain=mode=='grain',O=layout(cur).P;
 if(gl){gl.viewport(0,0,glc.width,glc.height);
  /* the grain parts around whatever is being shown */
  const q4=.25;if(mk.width!=Math.ceil(W*q4)||mk.height!=Math.ceil(H*q4)){mk.width=Math.ceil(W*q4);mk.height=Math.ceil(H*q4)}mc.setTransform(1,0,0,1,0,0);mc.globalAlpha=1;mc.fillStyle='#000';mc.fillRect(0,0,mk.width,mk.height);mc.setTransform(mk.width/W,0,0,mk.height/H,0,0);
  for(const n of N)if(n.sil&&n.s>3){const z=n.s*44/26*(n.focus?(n.drawn?1:.93):1.04);mc.globalAlpha=Math.min(1,n.a)*(n.dim*.5+.5);mc.drawImage(n.sil,n.X-z/2,n.Y-z/2,z,z);if(n.focus&&n.drawn)mc.drawImage(n.sil,n.X-z/2,n.Y-z/2,z,z)}
  mc.fillStyle='#fff';for(const n of N)if(n.tw&&n.shown>.3&&!n.side){const x=n.X+(n.mid?0:(n.flip?-1:1)*(n.tw/2+9)),y=n.Y;mc.globalAlpha=Z.clear*n.shown;for(let i=0;i<4;i++){mc.beginPath();mc.ellipse(x,y+(n.ty||0),n.tw/2+4+i*5,n.th*.62+i*3.2,0,0,TAU);mc.fill()}}
  gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,mk);
  gl.disable(gl.BLEND);gl.useProgram(paper.p);const b=new Float32Array(32),c=new Float32Array(32);let j=0;const put=(x,y,r,s,v)=>{if(j<8&&s>.004){b.set([x,y,r,s],j*4);c[j*4]=v;j++}};
  const u=Math.min(W,H);for(const h of D.hubs){const n=by[h.id];put(n.X,n.Y,u*.2,n.asHub*.7*n.dim,.7+.3*n.lab)}
  if(f)put(f.X,f.Y,u*(f.pic?.37:.24),(f.pic?.85:.95)*(1-2*Math.min(m,1-m)),1);if(listen>.01&&P.in)put(P.x,P.y,u*.3*(1+listen),.4*listen,1);
  gl.uniform3fv(paper.u.bg,Z.bg);gl.uniform3fv(paper.u.am,Z.amb);gl.uniform3fv(paper.u.ha,Z.halo);gl.uniform2f(paper.u.S,W,H);gl.uniform1f(paper.u.d,dpr);gl.uniform1f(paper.u.T,T);gl.uniform1f(paper.u.scr,w);gl.uniform1f(paper.u.base,grain?.045:.055);gl.uniform4f(paper.u.M,small?1:R*9.5,R*16,small?28:R*3.4,R*12);gl.uniform4fv(paper.u.B,b);gl.uniform4fv(paper.u.C,c);
  gl.bindBuffer(gl.ARRAY_BUFFER,paper.q);const q=gl.getAttribLocation(paper.p,'q');gl.enableVertexAttribArray(q);gl.vertexAttribPointer(q,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,3);
  if(grain||busy>0)dusts(dt,grain)}
 g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);g.lineCap='round';
 for(const e of E){if(!e.w)continue;const a=e.w*e.dim,x=e.hot;
  /* a hairline runs down the middle of the grain, so the thread stays taut */
  g.beginPath();g.moveTo(e.x1,e.y1);g.lineTo(e.x2,e.y2);g.lineWidth=grain?.5:.55+.42*e.pull*(e.real||e.hubs?1:.4)+x*.5;g.strokeStyle=`rgba(${lerp(Z.l[0],Z.h[0],x)|0},${lerp(Z.l[1],Z.h[1],x)|0},${lerp(Z.l[2],Z.h[2],x)|0},${(.22+.62*a)*Math.min(1,a*2.2)*(e.kin&&!x?.6:1)*(e.spine&&!e.real?.6:1)*(grain?.55:1)})`;if(e.spine&&!e.real)g.setLineDash([.1,6]);g.stroke();g.setLineDash([]);
  if(!grain&&!calm.matches&&(e.real||e.hubs)&&a>.2){const p=(T*(.16+.05*e.pull)+e.ph*3)%2.6;if(p<1.12){const t2=Math.min(1,p),t1=Math.max(0,p-.12);g.beginPath();g.moveTo(lerp(e.x1,e.x2,t1),lerp(e.y1,e.y2,t1));g.lineTo(lerp(e.x1,e.x2,t2),lerp(e.y1,e.y2,t2));g.strokeStyle=`rgba(${Z.pulse},${a})`;g.lineWidth=1.1+.45*e.pull;g.stroke()}}}
 if(P.in&&!small){g.lineWidth=.6;for(const n of N)if(n.near>.02&&!n.side&&!n.focus){g.strokeStyle=`rgba(${Z.h},${n.near*.4*(listen>.3?.4:1)})`;g.beginPath();g.moveTo(P.x,P.y);g.lineTo(n.X,n.Y);g.stroke()}g.fillStyle=Z.hi;g.beginPath();g.arc(P.x,P.y,2,0,TAU);g.fill()}
 const dot=(x,y,q,fill)=>{g.beginPath();g.arc(x,y,q,0,TAU);fill?g.fill():g.stroke()};
 for(const n of N.slice().sort((a,b)=>(a.isHub||0)-(b.isHub||0)||a.s-b.s)){const sx=n.X,sy=n.Y,al=Math.max(n.a*n.dim,n.sp);n.tw=0;n.shown=0;n.mid=0;n.ty=0;const hi=n.lab>.4||n.sp>.95;
  if(n.isHub){if(n.focus)continue;const sd=n.asHub,fs=lerp(small?0:.98*R,(small?1.15:1.7)*R,sd),on=f&&(f.hub==n.id||f.also?.includes(n.id));g.globalAlpha=Math.max(.45,al);g.fillStyle=g.strokeStyle=hi||on?Z.hi:sd>.5?Z.hub:Z.side;g.lineWidth=1;
   if(sd<.5||small)dot(sx,sy,on||hi?3.4:2.6,on||hi);
   if(fs>4){g.font=`400 ${fs}px Newsreader`;g.textBaseline='middle';const c=sd>.35;g.textAlign=c?'center':'left';const tw=g.measureText(n.title).width;g.fillText(n.title,c?sx:sx+9,sy+1);n.tw=tw;n.th=fs;n.flip=0;n.shown=sd;n.mid=c;if(c)n.rad=Math.max(24,tw*.3)}g.globalAlpha=1;continue}
  if(n.s>3&&n.ready){const z=n.s*(1+.07*n.lab*(n.focus?0:1)),wd=n.ar>1?z:z*n.ar,hg=n.ar>1?z/n.ar:z,x=sx-wd/2,y=sy-hg/2,big=clamp((n.s-R*8.5)/(R*4)),ga=Math.min(1,al);if(big<1){g.globalAlpha=ga*(1-big);g.drawImage(n.sm,x,y,wd,hg);const t=Math.max(n.lab,n.sp>.9?1:0);if(t>.02){g.globalAlpha=ga*t*(1-big);g.drawImage(n.smp,x,y,wd,hg)}}
   if(big>0){g.globalAlpha=ga*big*(1-n.c);if(n.c<.99)g.drawImage(n.bg,x,y,wd,hg);g.globalAlpha=ga*big*n.c;if(n.c>.01)g.drawImage(n.col,x,y,wd,hg)}g.globalAlpha=1}
  else{g.globalAlpha=lerp(.4,1,clamp(al))*n.dim;g.fillStyle=g.strokeStyle=hi||n.focus?Z.hi:Z.dot;if(n.focus)dot(sx,sy,5,1);else if(al>.5&&!n.note){g.lineWidth=1;dot(sx,sy,2.6+1.4*n.lab,hi)}else dot(sx,sy,1.2+al*.8+n.lab*1.4+n.sp*.6,1);g.globalAlpha=1}
  if(n.focus)continue;
  const o=O.get(n.id),named=o?.name&&(!n.note||names);let la=Math.max(named?ss(.4,.95,n.a)*n.dim:0,n.lab,n.lok?n.sp:0);
  if(la>.02&&!(!o&&n.lab<.1&&n.sp<.02)){const pic=n.pic&&n.s>3,fs=(n.pic?.95:txt(n))*R,t=n.lab>.4||n.sp>.9?(n.note&&!named?n.title:short(n)):short(n);g.font=`400 ${fs}px ${face(n)}`;g.textBaseline='middle';const tw=g.measureText(t).width;let x,y;
   if(pic){g.textAlign='center';x=clamp(sx,tw/2+6,W-tw/2-6);y=sy+(n.ar>1?n.s/n.ar:n.s)/2+fs;n.mid=1;n.ty=y-sy}else{const fl=o?.name?o.flip:sx+tw+14>W-(small?6:R*2.6);g.textAlign=fl?'right':'left';x=sx+(fl?-9:9);y=sy+1;n.flip=fl}
   n.tw=tw;n.th=fs;n.shown=la;g.globalAlpha=la;g.fillStyle=hi?Z.txh:Z.txt;g.fillText(t,x,y);g.globalAlpha=1}}
 /* a word beside the pointer, saying what a click does */
 const tip=$('tip');let tt='';if(P.in&&hov&&!small){tt=hov.id!=cur?(hov.note?'click to open this note':'click to follow'):hov.note?'click to read the note ↗':notesOf(cur)&&!crowd(cur)?(names?'click to hide the notes':'click to see its notes'):''}tip.style.opacity=tt?1:0;if(tt){if(tip.textContent!=tt)tip.textContent=tt;tip.style.transform=`translate(${Math.min(P.x+14,W-170)}px,${P.y-30}px)`}
}
/* grains leave the page and line up along a thread */
function dusts(dt,on){let need=0;for(const e of E){e.q=on&&e.w>.03?e.l*(e.real||e.hubs?1.5+.8*e.pull:e.spine?.3:layoutNow().P.size<60?.8:.35)*(e.w)*(1+e.hot*.5):0;need+=e.q}const cap=NG*.86,sc=need>cap?cap/need:1;busy=0;
 for(const e of E){const q=Math.round(e.q*sc),p=e.pool;if(p.length>q){const n=Math.ceil((p.length-q)*(q==0?.12:.3));for(let i=0;i<n;i++){const g=p.pop();G.e[g]=null;free.push(g)}}
  else if(p.length<q&&free.length){let n=Math.min(free.length,Math.ceil((q-p.length)*(calm.matches?1:.14)));while(n--){const t=Math.random(),tx=lerp(e.x1,e.x2,t),ty=lerp(e.y1,e.y2,t);let b=-1,bd=1e12;for(let c=0;c<14;c++){const j=Math.random()*free.length|0,g=free[j],d=(G.x[g]-tx)**2+(G.y[g]-ty)**2;if(d<bd){bd=d;b=j}}const g=free[b];free[b]=free[free.length-1];free.pop();G.e[g]=e;G.t[g]=t;p.push(g)}}busy+=p.length}
 const v=G.v,still=calm.matches;for(let i=0,o=0;i<NG;i++,o+=5){const e=G.e[i];let tx,ty,s=.95,c=0,a=.34,sp=2.2+G.r[i]*2.6;if(e){if(!still)G.t[i]+=dt*(.018+.02*G.r[i]);if(G.t[i]>1)G.t[i]-=1;const t=G.t[i],ph=(T*(.17+.05*e.pull)+e.ph*3)%2.4,pu=still?0:Math.exp(-(((t-ph)/.06)**2)),sd=(.12+.12*e.pull*(e.real||e.hubs?1:.4))*(1+pu*9),z=G.j[i]*sd*1.9;tx=lerp(e.x1,e.x2,t)+e.nx*z;ty=lerp(e.y1,e.y2,t)+e.ny*z;c=Math.max(e.hot,pu*.95);a=(.45+.5*Math.min(1,e.w)*(e.kin?.5:1))*(e.dim||1);s=.78+.3*G.r[i]+pu*.45;sp=7+G.r[i]*9;
   if(P.in){const dx=tx-P.x,dy=ty-P.y,d=dx*dx+dy*dy;if(d<9000){const u=(1-d/9000)**2*.28;tx-=dx*u;ty-=dy*u}}
  }else{tx=G.hx[i];ty=G.hy[i]}
  const k=still?1:1-Math.exp(-dt*sp);G.x[i]+=(tx-G.x[i])*k;G.y[i]+=(ty-G.y[i])*k;v[o]=G.x[i];v[o+1]=G.y[i];v[o+2]=s;v[o+3]=c;v[o+4]=a*(e?1:on?-1:0)}
 gl.useProgram(dust.p);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.uniform3fv(dust.u.fr,Z.free);gl.uniform3fv(dust.u.li,Z.line);gl.uniform3fv(dust.u.ho,Z.hot);gl.uniform2f(dust.u.S,W,H);gl.uniform1f(dust.u.d,dpr);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,v,gl.DYNAMIC_DRAW);const p=gl.getAttribLocation(dust.p,'p'),z=gl.getAttribLocation(dust.p,'z');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(z);gl.vertexAttribPointer(z,3,gl.FLOAT,false,20,8);gl.drawArrays(gl.POINTS,0,NG)}
await Promise.race([Promise.all(['16px Newsreader','italic 16px Newsreader','16px Inter'].map(f=>document.fonts.load(f))),new Promise(r=>setTimeout(r,1500))]);
history.scrollRestoration='manual';size();setMode(mode);setTheme(theme);const start=()=>{let h='';try{h=decodeURIComponent(location.hash.slice(1))}catch{}go(h=='everything'?'**':by[h]?h:'*',1);prepNear()};start();addEventListener('hashchange',start);requestAnimationFrame(frame);window.threads={by,steps,go,seg,E,N};
})();
