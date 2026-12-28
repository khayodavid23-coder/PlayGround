import * as THREE from 'three';
import { RARITIES, RODS, BAITS, ISLANDS, FISH } from './data.js';
import './style.css';

const $ = (s)=>document.querySelector(s);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const pick=(a)=>a[Math.floor(Math.random()*a.length)];
const SAVE_KEY='mare-profunda-save-v1';
const defaults={coins:240,level:1,xp:0,catches:[],rod:0,bait:0,baitCount:20,ownedRods:[0,1],best:[],island:0,inventoryOpen:false,mode:'walk',mutations:{}};
let save;try{save={...defaults,...JSON.parse(localStorage.getItem(SAVE_KEY)||'{}')};}catch{save={...defaults};}
if(!Array.isArray(save.catches)) save.catches=[]; if(!Array.isArray(save.ownedRods))save.ownedRods=[0,1];
let scene,camera,renderer,clock,player,boat,rodMesh,bobber,waterMesh,waterGeo,waterPositions,fishVisual;
let keys={},pointer={x:0,y:0,down:false},gameState='idle',biteTimer=0,castPower=0,catchData=null,minigame=null,activePanel='',notifyTimer=0,weather='Calmo',weatherTimer=0,dayTime=.34,fishCounter=0,isBoat=false,casting=false,perfectWindow=0,seaLevel=0;
const world={objects:[],islandMeshes:[],ripples:[],particles:[]};

function persist(){localStorage.setItem(SAVE_KEY,JSON.stringify(save));}
function showToast(text,icon='✦'){const box=$('#toast');box.innerHTML=`<span>${icon}</span>${text}`;box.classList.add('visible');clearTimeout(notifyTimer);notifyTimer=setTimeout(()=>box.classList.remove('visible'),2600);}
function fmt(n){return Math.floor(n).toLocaleString('pt-BR');}
function setHud(){
 $('#money').textContent=fmt(save.coins);$('#level').textContent=save.level;$('#xpFill').style.width=`${Math.min(100,save.xp/Math.max(1,save.level*70)*100)}%`;
 $('#rodName').textContent=RODS[save.rod]?.[0]||'Graveto';$('#baitName').textContent=BAITS[save.bait]?.name||'Minhoca';$('#baitCount').textContent=save.baitCount;
 $('#islandName').textContent=ISLANDS[save.island]?.name||'Enseada Inicial';$('#weatherName').textContent=weather;$('#clockText').textContent=dayTime>.25&&dayTime<.75?'DIA':'NOITE';
 $('#catchCount').textContent=save.catches.length;$('#bestCount').textContent=save.best.length;
}
function createScene(){
 scene=new THREE.Scene();scene.background=new THREE.Color('#9bc9cb');scene.fog=new THREE.FogExp2('#9bc9cb',.0021);
 camera=new THREE.PerspectiveCamera(54,innerWidth/innerHeight,.1,900);
 renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.13;$('#game').prepend(renderer.domElement);
 clock=new THREE.Clock();scene.add(new THREE.HemisphereLight('#d8f4ff','#315261',2.1));
 const sun=new THREE.DirectionalLight('#fff1cf',3.3);sun.position.set(-80,110,40);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-160;sun.shadow.camera.right=160;sun.shadow.camera.top=160;sun.shadow.camera.bottom=-160;scene.add(sun);
 createWater();createIsland();createDecor();createPlayer();createBoat();createFarIslands();
}
function mat(color,roughness=.8,extra={}){return new THREE.MeshStandardMaterial({color,roughness,...extra});}
function createWater(){
 const geo=new THREE.PlaneGeometry(800,800,128,128);geo.rotateX(-Math.PI/2);waterGeo=geo;waterPositions=geo.attributes.position;
 const colors=[];for(let i=0;i<waterPositions.count;i++){const y=waterPositions.getY(i);colors.push(.035,.31+Math.random()*.025,.39+Math.random()*.04);}geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.27,metalness:.08,transparent:false}));mesh.position.y=-.12;mesh.receiveShadow=true;scene.add(mesh);waterMesh=mesh;
 const shore=new THREE.Mesh(new THREE.CircleGeometry(800,96),new THREE.MeshBasicMaterial({color:'#3e999d',transparent:true,opacity:.08,side:THREE.DoubleSide}));shore.rotation.x=-Math.PI/2;shore.position.y=-.09;scene.add(shore);
}
function createIsland(){
 const base=new THREE.Mesh(new THREE.CylinderGeometry(21,27,9,10,1),mat('#a9835d'));base.position.set(0,1,1);base.castShadow=true;base.receiveShadow=true;scene.add(base);
 const top=new THREE.Mesh(new THREE.CylinderGeometry(21,25,1.5,10),mat('#4b9c84'));top.position.set(0,6,1);top.castShadow=true;top.receiveShadow=true;scene.add(top);
 const beach=new THREE.Mesh(new THREE.CylinderGeometry(23,26,.8,10),mat('#d6c18a'));beach.position.set(0,5,1);scene.add(beach);
 const hill=new THREE.Mesh(new THREE.DodecahedronGeometry(12,2),mat('#427a67'));hill.scale.set(1.25,.25,.9);hill.position.set(1,7.5,-1);hill.castShadow=true;scene.add(hill);
 // small harbor
 const dock=new THREE.Group();dock.position.set(0,5.25,22);dock.rotation.y=Math.PI;scene.add(dock);
 const planks=mat('#916b4d');for(let i=0;i<9;i++){let p=new THREE.Mesh(new THREE.BoxGeometry(7,.35,1.1),planks);p.position.set(0,0,i*1.1);p.castShadow=true;p.receiveShadow=true;dock.add(p);}
 for(const x of [-3.1,3.1])for(const z of [-.3,4,8.5]){const post=new THREE.Mesh(new THREE.CylinderGeometry(.18,.22,2.1,8),mat('#654c3b'));post.position.set(x,-.75,z);dock.add(post);}
 addLamp(0,5.5,12);addSign(-5,5.8,20,'ENSEADA');
 const palmPositions=[[-13,0,6],[12,0,2],[-16,0,-6],[15,0,-8],[6,0,-13]];for(const p of palmPositions)makePalm(...p);
 makeRock(-10,5.4,-7,2.3,'#687b70');makeRock(12,5.6,-14,2,'#829185');
 for(let i=0;i<12;i++){const x=(Math.random()-.5)*34,z=(Math.random()-.5)*29;if(Math.abs(x)<4&&z>12)continue;const bush=new THREE.Mesh(new THREE.DodecahedronGeometry(1.4+Math.random(),1),mat(pick(['#5f9a6f','#70a878','#477b64'])));bush.position.set(x,5.7,z);bush.scale.y=.7;bush.castShadow=true;scene.add(bush);}
 // market hut and NPC
 const hut=new THREE.Group();hut.position.set(-10,5.5,16);scene.add(hut);const h=new THREE.Mesh(new THREE.BoxGeometry(5,3.2,4),mat('#d2b988'));h.position.y=1.6;h.castShadow=true;hut.add(h);const roof=new THREE.Mesh(new THREE.ConeGeometry(4,2.4,4),mat('#bb7155'));roof.rotation.y=Math.PI/4;roof.position.y=4.2;roof.castShadow=true;hut.add(roof);
 const stall=new THREE.Mesh(new THREE.BoxGeometry(3,.25,.6),mat('#74513b'));stall.position.set(0,1.5,2.2);hut.add(stall);createNpc(-7,5.7,16);
}
function makePalm(x,y,z){const g=new THREE.Group();g.position.set(x,5.5+y,z);const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.3,.55,6,7),mat('#876347'));trunk.position.y=3;trunk.rotation.z=-.12;trunk.castShadow=true;g.add(trunk);for(let i=0;i<7;i++){const leaf=new THREE.Mesh(new THREE.ConeGeometry(.42,6,5),mat(i%2?'#3f8062':'#4c956a'));leaf.position.set(Math.sin(i*.9)*1.8,6+Math.cos(i*.9)*.35,Math.cos(i*.9)*1.8);leaf.rotation.z=Math.PI*.48;leaf.rotation.y=i*.9;leaf.scale.set(1,.55,1);leaf.castShadow=true;g.add(leaf);}scene.add(g);}
function makeRock(x,y,z,r,color){const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(r,1),mat(color));rock.position.set(x,y,z);rock.scale.y=.7;rock.castShadow=true;rock.receiveShadow=true;scene.add(rock);}
function addLamp(x,y,z){const g=new THREE.Group();g.position.set(x,y,z);const pole=new THREE.Mesh(new THREE.CylinderGeometry(.08,.13,4,8),mat('#5b5447'));pole.position.y=2;g.add(pole);const bulb=new THREE.Mesh(new THREE.SphereGeometry(.35,12,12),new THREE.MeshStandardMaterial({color:'#ffe5a0',emissive:'#ffb943',emissiveIntensity:2}));bulb.position.y=4.1;g.add(bulb);const light=new THREE.PointLight('#ffd796',12,22,2);light.position.y=4;g.add(light);scene.add(g);}
function addSign(x,y,z,text){const board=new THREE.Mesh(new THREE.BoxGeometry(3,.9,.16),mat('#74543b'));board.position.set(x,y,z);board.rotation.y=Math.PI;scene.add(board);const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;const c=canvas.getContext('2d');c.fillStyle='#f4ddaa';c.font='bold 54px sans-serif';c.textAlign='center';c.fillText(text,256,82);const label=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.65),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(canvas),transparent:true}));label.position.set(x,y,z-.1);scene.add(label);}
function createNpc(x,y,z){const g=new THREE.Group();g.position.set(x,y,z);const body=new THREE.Mesh(new THREE.CylinderGeometry(.42,.55,1.3,10),mat('#e0a764'));body.position.y=.9;g.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(.43,16,12),mat('#eac398'));head.position.y=1.8;g.add(head);const hat=new THREE.Mesh(new THREE.ConeGeometry(.55,.65,8),mat('#4b7468'));hat.position.y=2.3;g.add(hat);const mark=new THREE.Sprite(new THREE.SpriteMaterial({map:textureText('LOJA','#f7ddb0'),transparent:true}));mark.position.y=3.1;mark.scale.set(2.4,.6,1);g.add(mark);scene.add(g);}
function textureText(text,color){const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');x.fillStyle='rgba(8,29,39,.8)';x.roundRect(2,2,508,124,32);x.fill();x.fillStyle=color;x.font='bold 54px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(text,256,64);return new THREE.CanvasTexture(c);}
function createFarIslands(){for(let i=0;i<10;i++){const angle=i/10*Math.PI*2,r=118+Math.random()*32;const g=new THREE.Group();g.position.set(Math.cos(angle)*r,0,Math.sin(angle)*r);const rock=new THREE.Mesh(new THREE.CylinderGeometry(11,17,5,8),mat(['#729584','#857d66','#8e8d9b'][i%3]));rock.position.y=1.5;g.add(rock);const green=new THREE.Mesh(new THREE.ConeGeometry(12,10,8),mat(['#56836c','#a79c70','#aebfc2'][i%3]));green.position.y=8;green.scale.y=.7;g.add(green);scene.add(g);world.islandMeshes.push(g);}}
function createPlayer(){player=new THREE.Group();player.position.set(0,5.25,15);scene.add(player);const shadow=new THREE.Mesh(new THREE.CircleGeometry(.7,20),new THREE.MeshBasicMaterial({color:'#244d50',transparent:true,opacity:.35}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.03;player.add(shadow);
 const legs=new THREE.Mesh(new THREE.CylinderGeometry(.22,.25,.9,8),mat('#263e4d'));legs.position.y=.48;player.add(legs);
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.75,4,8),mat('#df885d'));torso.position.y=1.45;torso.castShadow=true;player.add(torso);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.38,16,12),mat('#d9a77f'));head.position.y=2.25;head.castShadow=true;player.add(head);
 const hair=new THREE.Mesh(new THREE.SphereGeometry(.4,12,8,0,Math.PI*2,0,Math.PI/2),mat('#322f32'));hair.position.y=2.39;player.add(hair);
 const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.12,.75,4,8),mat('#d9a77f'));arm.position.set(.56,1.55,.02);arm.rotation.z=-.42;player.add(arm);
 rodMesh=new THREE.Group();const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.035,.075,3.8,8),mat('#4c352b'));shaft.position.y=1.4;shaft.rotation.z=-.2;rodMesh.add(shaft);const tip=new THREE.Mesh(new THREE.SphereGeometry(.06,8,8),mat('#d5b875'));tip.position.set(.37,3.25,0);rodMesh.add(tip);rodMesh.position.set(.65,1.3,0);rodMesh.rotation.z=-.3;player.add(rodMesh);
}
function createBoat(){boat=new THREE.Group();const hull=new THREE.Mesh(new THREE.CapsuleGeometry(1.2,3.7,4,10),mat('#9a6143'));hull.rotation.z=Math.PI/2;hull.position.y=.65;hull.scale.set(1,.65,1);hull.castShadow=true;boat.add(hull);const inside=new THREE.Mesh(new THREE.BoxGeometry(2.25,.25,3.8),mat('#d0a56b'));inside.position.y=1.15;boat.add(inside);for(let z=-1.2;z<=1.2;z+=1.2){const seat=new THREE.Mesh(new THREE.BoxGeometry(2,.22,.22),mat('#664a3c'));seat.position.set(0,1.38,z);boat.add(seat);}boat.position.set(3,-.4,15);boat.visible=false;scene.add(boat);}
function addRipple(pos,color='#b5f5e8'){const ring=new THREE.Mesh(new THREE.RingGeometry(.2,.34,32),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.65,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.copy(pos);ring.position.y=.12;scene.add(ring);world.ripples.push({mesh:ring,life:0});}
function fishRoll(){
 const bait=BAITS[save.bait]||BAITS[0],rod=RODS[save.rod]||RODS[0],luck=rod[2]+bait.luck+(save.baitCount?0:-50);
 const pool=FISH.filter(f=>!f.trash||save.island===0);let weighted=pool.map(f=>{let rarity=RARITIES.find(r=>r.name===f.rarity);let w=rarity.weight;w*=Math.max(.05,1+luck/120*(RARITIES.indexOf(rarity)-2)*.24);if(f.rarity===bait.preferred)w*=3+Math.random()*7;if(f.island===ISLANDS[save.island]?.name)w*=1.8;if(f.preferredWeather===weather)w*=1.4;if(f.trash&&luck>40)w*=.3;if(f.trash&&bait.name==='Isca de Lixo')w*=3;return {f,w};});
 const total=weighted.reduce((a,b)=>a+b.w,0);let roll=Math.random()*total;for(const e of weighted){roll-=e.w;if(roll<=0)return e.f;}return pool[0];
}
function setGameState(state){gameState=state;$('#biteAlert').classList.toggle('show',state==='bite');$('#chargePrompt').classList.toggle('show',state==='charging');$('#minigame').classList.toggle('open',state==='fight');$('#castHint').classList.toggle('hidden',state!=='idle');}
function startCharge(){if(gameState!=='idle'||activePanel)return;casting=true;castPower=0;setGameState('charging');}
function finishCast(){if(!casting)return;casting=false;if(gameState!=='charging')return;castPower=clamp(castPower,.18,1);rodMesh.rotation.z=-.3+castPower*.25;setTimeout(()=>{if(player){const dir=new THREE.Vector3(0,0,-1).applyQuaternion(player.quaternion);const p=player.position.clone().add(dir.multiplyScalar(7+castPower*14));p.y=-.02;addRipple(p,'#c7f5ea');bobber=new THREE.Mesh(new THREE.SphereGeometry(.24,14,10),new THREE.MeshStandardMaterial({color:'#ef755b',roughness:.36,emissive:'#5c1e14',emissiveIntensity:.3}));bobber.position.copy(p);bobber.position.y=.15;scene.add(bobber);}
 $('#castHint').textContent='ESPERANDO A MORDIDA';setGameState('waiting');const lure=RODS[save.rod][1];biteTimer=(8+Math.random()*7)/(1+lure/100);},300);}
function beginBite(){catchData=fishRoll();perfectWindow=.15;setGameState('bite');$('#biteText').textContent='!';$('#biteSub').textContent='AGORA!';$('#biteText').style.color=RARITIES.find(r=>r.name===catchData.rarity)?.color||'#fff';$('#biteGlow').style.setProperty('--rarity',RARITIES.find(r=>r.name===catchData.rarity)?.color||'#fff');
 const biteAt=performance.now();const doFight=(perfect)=>{if(gameState!=='bite')return;const elapsed=(performance.now()-biteAt)/1000;startFight(perfect&&elapsed<=.15);};window.__biteAction=doFight;setTimeout(()=>{if(gameState==='bite')startFight(false);},1250);}
function startFight(perfect){if(gameState!=='bite')return;minigame={perfect,progress:50,fishX:.48,fishVel:(Math.random()<.5?-1:1)*(.18+Math.random()*.15),zone:.5,zoneVel:0,holding:false,time:0};$('#perfectFlag').classList.toggle('show',perfect);$('#fightFishName').textContent=catchData.name;$('#fightFishRarity').textContent=catchData.rarity;$('#fightFishRarity').style.color=RARITIES.find(r=>r.name===catchData.rarity)?.color;setGameState('fight');showToast(perfect?'PERFECT! Linha firme!':'Segure para manter na zona',perfect?'✦':'◉');}
function endFight(won){if(gameState!=='fight')return;const perfect=minigame?.perfect;$('#perfectFlag').classList.remove('show');if(won){const fish={...catchData,kg:+(catchData.kg*(.8+Math.random()*.55)*(1+castPower*.25)).toFixed(1),mutation:Math.random()<.11?pick(['Brilhante','Lunar','Ira']):'',caughtAt:Date.now()};if(fish.mutation)fish.value=Math.round(fish.value*(fish.mutation==='Brilhante'?1.85:fish.mutation==='Lunar'?2.3:3));save.catches.unshift(fish);save.coins+=Math.max(1,Math.round(fish.value*(perfect?1.18:1)));save.xp+=Math.max(4,Math.round(fish.value*.45));while(save.xp>=save.level*70&&save.level<1000){save.xp-=save.level*70;save.level++;showToast(`Nível ${save.level} alcançado!`,'⬆');}
 if(!save.best.includes(fish.name))save.best.push(fish.name);if(!fish.trash&&save.baitCount>0){}setHud();persist();renderInventory();renderBestiary();showCatchCard(fish,perfect);showToast(`${fish.name} • +${fmt(fish.value)} conchas`, '✦');
 }else{showToast('A linha se soltou… tente outra vez.','⌁');$('#catchCard').classList.remove('show');}
 if(bobber){scene.remove(bobber);bobber=null;}rodMesh.rotation.z=-.3;setTimeout(()=>{if(gameState==='result'||gameState==='fight'){setGameState('idle');$('#catchCard').classList.remove('show');$('#castHint').textContent='SEGURE PARA ARREMESSAR';}},won?2200:650);
}
function showCatchCard(fish,perfect){$('#caughtName').textContent=fish.name;$('#caughtRarity').textContent=fish.rarity;$('#caughtRarity').style.color=RARITIES.find(r=>r.name===fish.rarity)?.color;$('#caughtKg').textContent=`${fish.kg} kg`;$('#caughtValue').textContent=`${fmt(fish.value)} ¢`;$('#catchCard').classList.add('show');setGameState('result');if(fishVisual)scene.remove(fishVisual);fishVisual=makeFishModel(fish);fishVisual.position.set(-2.2,3.8,1);fishVisual.rotation.z=.4;scene.add(fishVisual);setTimeout(()=>{if(fishVisual){scene.remove(fishVisual);fishVisual=null;}},2100);}
function makeFishModel(fish){const g=new THREE.Group(),color=RARITIES.find(r=>r.name===fish.rarity)?.color||'#9cb9bd';const body=new THREE.Mesh(new THREE.SphereGeometry(.68,24,16),new THREE.MeshStandardMaterial({color,metalness:.25,roughness:.38,emissive:color,emissiveIntensity:.12}));body.scale.set(1.7,.75,.48);g.add(body);const tail=new THREE.Mesh(new THREE.ConeGeometry(.45,.7,3),new THREE.MeshStandardMaterial({color}));tail.position.x=-1.05;tail.rotation.z=Math.PI/2;g.add(tail);const fin=new THREE.Mesh(new THREE.ConeGeometry(.24,.5,3),new THREE.MeshStandardMaterial({color:'#e4d7b4'}));fin.position.set(0,.52,0);fin.rotation.z=Math.PI;g.add(fin);const eye=new THREE.Mesh(new THREE.SphereGeometry(.08,10,8),mat('#101e27'));eye.position.set(.84,.13,.34);g.add(eye);return g;}
function renderFight(dt){if(!minigame)return;const rod=RODS[save.rod],bait=BAITS[save.bait],res=rod[4]+(bait.res||0)+catchData.resilience;const control=clamp(15+rod[3]*100,3,80)/100;const zoneWidth=control;
 minigame.time+=dt;minigame.zoneVel+=(minigame.holding?1.15:-1.15)*dt;minigame.zoneVel=clamp(minigame.zoneVel,-.95,.95);minigame.zone=clamp(minigame.zone+minigame.zoneVel*dt,zoneWidth/2,1-zoneWidth/2);
 const multiplier=res<-50?2.8:res<-20?1.8:res<0?1.35:Math.max(.35,1-res/240);minigame.fishX+=minigame.fishVel*multiplier*dt;
 if(minigame.fishX<.025||minigame.fishX>.975){minigame.fishX=clamp(minigame.fishX,.025,.975);minigame.fishVel*=-1;}
 if(res<-20&&Math.random()<dt*.75)minigame.fishX=Math.random()*.8+.1;if(res<-50&&Math.random()<dt*.5)$('#fishMarker').classList.add('invisible');else $('#fishMarker').classList.remove('invisible');
 if(Math.random()<dt*(res<0?.85:.22)){minigame.fishVel*=Math.random()<.5?-1:1;minigame.fishVel=clamp(minigame.fishVel+(Math.random()-.5)*.8,-1.15,1.15);}
 const inZone=Math.abs(minigame.fishX-minigame.zone)<=zoneWidth/2;minigame.progress=clamp(minigame.progress+(inZone?26:-17)*dt,0,100);
 $('#fightProgress').style.width=`${minigame.progress}%`;$('#zoneMarker').style.left=`${minigame.zone*100}%`;$('#zoneMarker').style.width=`${zoneWidth*100}%`;$('#fishMarker').style.left=`${minigame.fishX*100}%`;$('#zoneMarker').classList.toggle('on-target',inZone);
 if(minigame.progress>=100){endFight(true);}else if(minigame.progress<=0||minigame.time>42){endFight(false);}
}
function addXP(amount){save.xp+=amount;}
function renderInventory(){const list=$('#inventoryList');if(!list)return;list.innerHTML=save.catches.slice(0,30).map((f,i)=>`<div class="inv-row"><span class="fish-dot" style="--fish:${RARITIES.find(r=>r.name===f.rarity)?.color}"></span><span class="inv-name"><b>${f.name}</b><small>${f.rarity} · ${f.kg} kg${f.mutation?` · ${f.mutation}`:''}</small></span><span class="inv-price">${fmt(f.value)}¢</span><button class="sell-one" data-sell="${i}" aria-label="Vender ${f.name}">↗</button></div>`).join('')||'<div class="empty-state">Seu diário começa com a próxima captura.<br><span>As águas estão esperando.</span></div>';list.querySelectorAll('[data-sell]').forEach(b=>b.onclick=()=>sellIndex(+b.dataset.sell));$('#invTotal').textContent=`${save.catches.length} peixes`;}
function sellIndex(i){const f=save.catches[i];if(!f)return;save.coins+=Math.round(f.value);save.catches.splice(i,1);setHud();renderInventory();persist();showToast(`${f.name} vendido por ${fmt(f.value)}¢`,'¢');}
function sellFiltered(trashOnly){const arr=trashOnly?save.catches.filter(f=>f.trash):save.catches.slice();if(!arr.length){showToast('Não há capturas para vender.','⌁');return;}const total=arr.reduce((a,f)=>a+f.value,0);save.coins+=Math.round(total);save.catches=trashOnly?save.catches.filter(f=>!f.trash):[];setHud();renderInventory();persist();showToast(`${arr.length} capturas vendidas • +${fmt(total)}¢`,'¢');}
function renderBestiary(){const list=$('#bestList');if(!list)return;const caught=new Set(save.best);const unique=[...new Map(FISH.map(f=>[f.name,f])).values()];const visible=unique.slice(0,48);list.innerHTML=visible.map(f=>{const known=caught.has(f.name),color=RARITIES.find(r=>r.name===f.rarity)?.color;return `<div class="best-row ${known?'':'unknown'}"><span class="fish-dot" style="--fish:${known?color:'#53656b'}"></span><span>${known?f.name:'???'}</span><small>${f.rarity}</small></div>`;}).join('');$('#bestProgress').textContent=`${caught.size} / ${unique.length} descobertos`;}



