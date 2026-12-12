import * as T from 'three';
const $=id=>document.getElementById(id), buttons=[...document.querySelectorAll('[data-level]')], stage=$('stage');
const ar={demo:'النسخة التجريبية ↗',skip:'اذهب إلى المختبر',navLab:'المختبر',mechanics:'كيف يعمل',concept:'نموذج واجهة',experiment:'تجربة تفاعلية / ٠١',title1:'كلمات أقوى.',title2:'أرض أصلب.',intro:'ماذا لو كان لكلمة المرور وزن؟ في مختبر سترايد، المؤشر هو الأرضية. العبارات الضعيفة تثنيها، والعبارات الأقوى تثبّتها.',jump:'جرّب الفيزياء',live:'محاكاة مباشرة',reset:'إعادة',join:'انضم لسترايد',joinDesc:'تصوّر جديد لواجهة التسجيل في تطبيق للجري.',disclaimer:'عرض تجريبي فقط. لا تسجيل أو بيانات دخول.',sample:'عبارة مرور تجريبية',choose:'اختار نقطة البداية',test:'ابدأ اختبار التحمّل',replay:'أعد اختبار التحمّل',testing:'جاري اختبار التحمّل…',viewport:'مشهد الفيزياء',weakMode:'انحناء',fairMode:'مرونة',strongMode:'ثبات',brokenMode:'انهيار',holdMode:'ثبات بعد الاختبار',foot1:'الحمل الأولي',foot2:'تأثير الصدمة',foot3:'الثبات',under:'تحت السطح',mechanicsTitle:'كيف تتفاعل الأرضية؟',bends:'تنحني.',bendsDesc:'اختار «ضعيف» وشوف إزاي العبارة القصيرة تثني الأرضية من المنتصف.',breaks:'بتتكسر.',breaksDesc:'اختبر العبارة الضعيفة وشوف الأرضية وهي بتنقسم وتسقط الحروف.',holds:'بتثبت.',holdsDesc:'اختار «قوي» وأعد الاختبار. الأرضية تنوّر وتفضل ثابتة.',footer:'تجربة واجهة مستقلة. ليس تطبيق جري حقيقيًا.',source:'الإلهام: RenderLoop ↗',repo:'الكود المصدري ↗',w:'ضعيف',m:'متوسط',s:'قوي',weak:'ضعيف: الأرضية بتنحني تحت الحمل.',fair:'متوسط: الأرضية مرنة ولسه بتتماسك.',strong:'قوي: الأرضية ثابتة.',broken:'ضعيف: الأرضية اتكسرت.',held:'قوي: الأرضية صمدت بعد الاختبار.',tested:'متوسط: الأرضية انحنت لكن صمدت.',hide:'إخفاء العبارة التجريبية',show:'عرض العبارة التجريبية'};
const alt={test:'Run stress test',replay:'Replay stress test',testing:'Stress test running…',weakMode:'FLEXING',fairMode:'YIELDING',strongMode:'STABLE',brokenMode:'FLOOR FAILED',holdMode:'IMPACT ABSORBED',weak:'Weak / The floor bends under load.',fair:'Fair / The floor flexes but holds.',strong:'Strong / The floor is solid.',broken:'Weak / The floor gave way.',held:'Strong / The floor absorbed the impact.',tested:'Fair / The floor flexed but took the hit.',hide:'Hide sample phrase',show:'Show sample phrase'};
const nodes=[...document.querySelectorAll('[data-t]')];for(const n of nodes)alt[n.dataset.t]=n.textContent;
const samples=['jog123','stride-morning','pebble drift maple ridge'];
let locale='en',level=0,phase='weak',reveal=false,testing=false,tested=false,testAt=0,clock=0,raf=0,last=0,vis=true;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const f=key=>(locale==='ar'?ar:alt)[key];
// Source link is set in index.html.
function paint(){document.body.dataset.phase=phase; const modes={weak:'weakMode',fair:'fairMode',strong:'strongMode',broken:'brokenMode',held:'holdMode'}; $('scene-state').textContent=f(modes[phase]);$('scene-id').textContent=String(level+1).padStart(2,'0')+' / 03';$('baseline').setAttribute('d',phase==='broken'?'M0 3 Q68 6 139 16 M164 20 Q230 12 300 3':phase==='weak'?'M0 3 Q150 21 300 3':phase==='fair'?'M0 3 Q150 10 300 3':'M0 3 H300');$('dots').textContent=reveal?samples[level]:'•'.repeat(Math.min(19,samples[level].length));$('reveal').setAttribute('aria-label',f(reveal?'hide':'show'));$('reveal').setAttribute('aria-pressed',reveal);$('feedback').lastElementChild.textContent=f(tested&&phase==='fair'?'tested':phase);$('stress').firstElementChild.textContent=f(testing?'testing':phase==='broken'||phase==='held'||tested?'replay':'test');$('stress').disabled=testing;buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===level));}
function go(i){level=i;phase=['weak','fair','strong'][i];testing=false;tested=false;testAt=0;resetDynamics();paint();request();}
function stress(){if(testing)return; if(phase==='broken'||phase==='held'||tested)go(level);if(!reduced.matches){testAt=clock;testing=true;}else{finishTest();}paint();request();}
function finishTest(){testing=false;tested=true;if(level===0){phase='broken';fracture();}else if(level===2){phase='held';if(web)web.flash=1;}paint();}
buttons.forEach((b,i)=>b.addEventListener('click',()=>go(i)));$('stress').addEventListener('click',stress);$('reset').addEventListener('click',()=>{reveal=false;go(0)});$('reveal').addEventListener('click',()=>{reveal=!reveal;paint()});$('lang').addEventListener('click',()=>{locale=locale==='en'?'ar':'en';document.documentElement.lang=locale;document.documentElement.dir=locale==='ar'?'rtl':'ltr';for(const n of nodes)n.textContent=f(n.dataset.t);$('lang').textContent=locale==='ar'?'EN':'عربي';$('lang').lang=locale==='ar'?'en':'ar';$('lang').setAttribute('aria-label',locale==='ar'?'English':'العربية');paint();request()});
const n=17, gap=.315, middle=(n-1)/2, palette=[new T.Color('#ff925f'),new T.Color('#ffc394'),new T.Color('#8bebac')];
const geom={}, ptr={x:0,y:0}, o=new T.Object3D();let web=null;
const rnd=(i,s)=>((Math.sin((i+1)*127.1+s*311.7)*43758.5453)%1+1)%1;
function box(w,h,d,c,opts={}){const mat=new T.MeshStandardMaterial({color:c,metalness:.35,roughness:.37,...opts});return new T.Mesh(new T.BoxGeometry(w,h,d),mat)}
function place(obj,x,y,z){obj.position.set(x,y,z);return obj;}
function linePath(points,color,opacity=.55){return new T.Line(new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(...p))),new T.LineBasicMaterial({color,transparent:true,opacity}));}
function build(){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.4));renderer.setClearColor(0,0);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.43;renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();stage.dataset.render='fallback';renderer.domElement.hidden=true;$('mode').textContent='2D'});renderer.domElement.addEventListener('webglcontextrestored',()=>{renderer.domElement.hidden=false;stage.dataset.render='webgl';$('mode').textContent='03D';request()});$('scene').appendChild(renderer.domElement);
 const scene=new T.Scene(), cam=new T.OrthographicCamera(-4.6,4.6,2.5,-2.5,.01,65);scene.add(new T.HemisphereLight('#ffd6b7','#4a3e5a',2.3));const key=new T.DirectionalLight('#ffb989',2.1),fill=new T.DirectionalLight('#a799ff',2.0);place(key,3,5,2);place(fill,-5,2,-3);scene.add(key,fill);
 const world=new T.Group();scene.add(world);
 const grid=new T.GridHelper(19,48,'#956054','#58405d');grid.position.y=-1.60;grid.material.transparent=true;grid.material.opacity=.23;world.add(grid);
 function gridFrame(y,r,c,op){world.add(linePath([[-r,y,-1.15],[-r,y,1.15],[r,y,1.15],[r,y,-1.15],[-r,y,-1.15]],c,op));}
 gridFrame(-1.58,3.7,'#d98970',.36);gridFrame(-1.58,3.88,'#6d4b6a',.40);
 for(let i=-8;i<=8;i++){const x=i*.44;for(const z of [-1.15,1.15])world.add(linePath([[x,-1.57,z],[x,-1.57,z+Math.sign(z)*.055]],'#faac8a',.62));}
 for(const x of [-3.7,3.7])for(const z of [-1.14,1.14]){world.add(linePath([[x,-1.57,z],[x,-1.57,z*.71]],'#ffb48b',.86));world.add(linePath([[x,-1.57,z],[x*.89,-1.57,z]],'#ffb48b',.86));}
 const pads=[];
 for(const sign of [-1,1]){
  const pad=new T.Group();world.add(place(pad,sign*2.87,0,0));pad.add(place(box(.89,.12,1.67,'#745363'),0,-1.5,0));pad.add(place(box(.7,.13,1.46,'#4d3a52'),0,-1.37,0));pad.add(place(box(.58,1.36,.91,'#50394e'),0,-.68,0));pad.add(place(box(.67,.14,1.26,'#a06f70'),0,.00,0));pad.add(place(box(.76,.07,1.50,'#bc7c6d'),0,.082,0));
  for(const y of [-1.18,-.99,-.80,-.61,-.42,-.23])pad.add(place(box(.51,.025,.028,'#b57f7e'),0,y,.475));
  for(const z of [-.615,.615]){const m=box(.70,.07,.05,'#f98c6c',{emissive:'#f98c6c',emissiveIntensity:.7});pad.add(place(m,0,.108,z));pads.push(m)}
 }
 const decks=[], deckmat=new T.MeshStandardMaterial({color:'#b56f61',metalness:.55,roughness:.27,emissive:'#ff925f',emissiveIntensity:.19}), edge=new T.MeshStandardMaterial({color:'#ff925f',emissive:'#ff925f',emissiveIntensity:1.35,metalness:.15,roughness:.30});
 const deckGeo=new T.BoxGeometry(gap-.027,.14,1.05), railGeo=new T.BoxGeometry(gap-.028,.061,.058), tread=new T.BoxGeometry(gap*.44,.016,.49);
 for(let i=0;i<n;i++){
  const g=new T.Group();g.add(new T.Mesh(deckGeo,deckmat));const slat=new T.Mesh(tread,new T.MeshStandardMaterial({color:'#62444d',metalness:.55,roughness:.35}));g.add(place(slat,0,.077,0));for(const z of [-.535,.535])g.add(place(new T.Mesh(railGeo,edge),0,.060,z));world.add(g);decks.push(g);
 }
 const ballMat=new T.MeshStandardMaterial({color:'#ffecda',metalness:.3,roughness:.25,emissive:'#ffb990',emissiveIntensity:.30});
 const balls=new T.InstancedMesh(new T.IcosahedronGeometry(.097,2),ballMat,14);balls.frustumCulled=false;balls.instanceMatrix.setUsage(T.DynamicDrawUsage);world.add(balls);
 const debris=new T.InstancedMesh(new T.TetrahedronGeometry(.070),new T.MeshStandardMaterial({color:'#ffc39a',emissive:'#ff784e',emissiveIntensity:1.5}),22);debris.frustumCulled=false;debris.instanceMatrix.setUsage(T.DynamicDrawUsage);world.add(debris);
 const wave=new T.Mesh(new T.RingGeometry(.93,1,42),new T.MeshBasicMaterial({color:'#9beec2',transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}));wave.rotation.x=-Math.PI/2;place(wave,0,-1.57,0);world.add(wave);
 const ro=new ResizeObserver(()=>{request()});ro.observe(stage);
 return {renderer,scene,cam,world,decks,deckmat,edge,pads,balls,ballMat,debris,wave,ro,flash:0,burst:0,deckFall:[],ballFall:[],bits:[],w:0,h:0,bend:.80};
}
try{web=build();stage.dataset.render='webgl'}catch{stage.dataset.render='fallback';$('mode').textContent='2D'}
function sag(x,d){return (-d)*(1-Math.pow(Math.min(1,Math.abs(x)/2.55),2));}
function resetDynamics(){if(web){web.burst=0;web.flash=0;web.deckFall=[];web.ballFall=[];web.bits=[];}}
function fracture(){if(!web)return;web.burst=clock;const d=web.bend;web.deckFall=Array.from({length:n},(_,i)=>{const x=(i-middle)*gap;return {x,y:sag(x,d),z:0,vx:(i-middle)*.085,vy:-.48-rnd(i,4)*.85,vz:(rnd(i,2)-.5)*1.25,rz:(rnd(i,6)-.5)*7,rx:(rnd(i,8)-.5)*5,delay:Math.abs(i-middle)*.04}});web.ballFall=Array.from({length:14},(_,i)=>{let x=(i-6.5)*.31;return {x,y:sag(x,d)+.21,z:(rnd(i,4)-.5)*.58,vx:(rnd(i,2)-.5)*3,vy:rnd(i,5)*2.3,vz:(rnd(i,3)-.5)*2.6,rz:3,rx:2,delay:rnd(i,6)*.19}});web.bits=Array.from({length:22},(_,i)=>({x:(rnd(i,1)-.5)*2.4,y:-.58+ rnd(i,2)*.36,z:(rnd(i,4)-.5)*.7,vx:(rnd(i,2)-.5)*4,vy:rnd(i,3)*4.5,vz:(rnd(i,7)-.5)*4,rz:5,rx:7,delay:rnd(i,0)*.12}));}
function fall(v,t){const s=Math.max(0,t-v.delay);const stop=Math.max(0,(v.vy+Math.sqrt(v.vy*v.vy+17*Math.max(0,v.y+1.49)))/8.5);const q=Math.min(s,stop),bounce=s>stop?.23*Math.sin(Math.min(.45,s-stop)*13)*Math.max(0,1-(s-stop)*2.8):0;return [v.x+v.vx*q,Math.max(-1.48,v.y+v.vy*q-4.25*q*q)+Math.max(0,bounce),v.z+v.vz*q,q*v.rx,q*v.rz];}
function instance(mesh,i,x,y,z,s=1,rx=0,rz=0){o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.scale.setScalar(s);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);}
function draw(now){raf=0;const dt=Math.min(.042,(now-(last||now))/1000);last=now;clock+=dt;if(testing&&clock-testAt>.68)finishTest();if(!web){if(testing)request();return;}const W=web,w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
 if(w!==W.w||h!==W.h){W.w=w;W.h=h;W.renderer.setSize(w,h,false);const a=w/h,half=Math.max(2.02,3.55/a);W.cam.left=-half*a;W.cam.right=half*a;W.cam.top=half;W.cam.bottom=-half;W.cam.updateProjectionMatrix();}
 W.cam.position.set(2.55+ptr.x*.75,3.45+ptr.y*.38,8.9);W.cam.lookAt(0,-.49,0);
 const testtime=clock-testAt, impact=testing?Math.max(0,Math.sin(Math.PI*Math.min(1,testtime/.69))):0;
 W.bend+=( (phase==='broken' ? .74 : [.79,.31,.025][level])+impact*(level===0?.31:level===1?.27:.035)-W.bend)*(reduced.matches?1:Math.min(1,dt*8));
 const busted=phase==='broken'&&W.deckFall.length>0, elapsed=reduced.matches?1.4:clock-W.burst;
 const c=phase==='broken'?new T.Color('#fc6f50'):palette[level];W.edge.color.copy(c);W.edge.emissive.copy(c);W.deckmat.emissive.copy(c);W.ballMat.emissive.copy(c);W.pads.forEach(m=>{m.material.color.copy(c);m.material.emissive.copy(c)});
 for(let i=0;i<n;i++){const g=W.decks[i],x=(i-middle)*gap;if(busted&&i>=3&&i<=13){const [px,py,pz,rx,rz]=fall(W.deckFall[i],elapsed);g.position.set(px,py,pz);g.rotation.set(rx,0,rz);}else{const y=busted?(i<3?-.095*i:-.095*(n-1-i)):sag(x,W.bend);g.position.set(x,y,0);g.rotation.set(0,0,busted?(i<3?-.17:.17):Math.atan2(sag(x+.07,W.bend)-sag(x-.07,W.bend),.14));}}
 for(let i=0;i<14;i++){const count=[6,10,14][level],active=i<count;let x=(i-(count-1)/2)*(level===0?.48:.31),z=(rnd(i,4)-.5)*.39,y=sag(x,W.bend)+.22+(reduced.matches?0:.035*Math.sin(clock*2.5+i*.72))-impact*.07,rx=0,rz=0;if(busted)[x,y,z,rx,rz]=fall(W.ballFall[i],elapsed);instance(W.balls,i,x,y,z,active?1:0,rx,rz);}
 for(let i=0;i<22;i++){const v=W.bits[i];if(busted&&elapsed<1.62&&elapsed>=v.delay){const [x,y,z,rx,rz]=fall(v,elapsed);instance(W.debris,i,x,y,z,Math.max(.15,1-elapsed*.45),rx,rz)}else instance(W.debris,i,0,0,0,0);}
 W.balls.instanceMatrix.needsUpdate=true;W.debris.instanceMatrix.needsUpdate=true;
 if(W.flash>0)W.flash=Math.max(0,W.flash-dt*1.34);const s=1+(1-W.flash)*3.1;W.wave.scale.setScalar(s);W.wave.material.opacity=reduced.matches?0:W.flash*.75;W.edge.emissiveIntensity=1.35+W.flash*1.25;
 W.renderer.render(W.scene,W.cam);if(!reduced.matches||testing)request();
}
function request(){if(!raf&&vis&&!document.hidden){if(!web&&!testing)return;raf=requestAnimationFrame(draw)}}
new IntersectionObserver(([entry])=>{vis=entry.isIntersecting;if(vis){last=0;request()}else if(testing){finishTest()}},{rootMargin:'40px'}).observe(stage);
stage.addEventListener('pointermove',e=>{if(reduced.matches||e.pointerType==='touch')return;const r=stage.getBoundingClientRect();ptr.x=2*((e.clientX-r.left)/r.width-.5);ptr.y=-2*((e.clientY-r.top)/r.height-.5);request()});stage.addEventListener('pointerleave',()=>{ptr.x=ptr.y=0;request()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&testing)finishTest();else{last=0;request()}});reduced.addEventListener('change',()=>{last=0;request()});paint();request();
