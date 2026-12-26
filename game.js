(()=>{
'use strict';
const canvas=document.getElementById('c'),ctx=canvas.getContext('2d',{alpha:false}),$=id=>document.getElementById(id);
const SAVE_KEY='royalSurvivorsSave',MAX_WAVE=10,MAX_WEAPONS=6,MAX_WLVL=5;
const colors={gold:'#ffca66',mint:'#9ae6cb',rose:'#ff7284',blue:'#7ac4ff',purple:'#c78aff'};
const QUALITY_LABEL={LOW:'NISKA',MEDIUM:'ŚREDNIA',HIGH:'WYSOKA'};

/* ---------- DEFINICJE ---------- */
const heroes=[
 {id:'warden',name:'Strażnik Korony',icon:'🛡️',desc:'Nieugięty obrońca pierwszej linii. Stworzony, by przetrwać.',trait:'+18% maks. zdrowia · +1 pancerza',weapon:'crownfire',color:'#72d8b7',hp:130,speed:205,armor:1,damage:1,rate:1,crit:.04,critMult:1.9,pickup:1,regen:0,unlock:0},
 {id:'swallow',name:'Jaskółka',icon:'🏹',desc:'Szybkie stopy i sokoli wzrok. Nigdy nie chybia.',trait:'+15% szybkości ruchu · +12% szansy na kryt.',weapon:'longshot',color:'#f4b65f',hp:95,speed:248,armor:0,damage:1.05,rate:1.1,crit:.12,critMult:1.9,pickup:1,regen:0,unlock:4},
 {id:'witch',name:'Mchowa Wiedźma',icon:'🪄',desc:'Dzika magia rozkwita tam, gdzie stąpa.',trait:'+20% zasięgu zbierania · +10% obrażeń',weapon:'briar',color:'#cb8bff',hp:100,speed:210,armor:0,damage:1.1,rate:1.05,crit:.05,critMult:1.9,pickup:1.2,regen:0,unlock:7}
];
const weaponDefs={
 crownfire:{name:'Ogień Korony',short:'Ogień',icon:'✦',kind:'rifle',desc:'Precyzyjna królewska salwa trzech pocisków.',perk:'+1 pocisk na poziomach 3 i 5',damage:17,rate:.72,range:470,color:'#ffd36d',price:24},
 longshot:{name:'Długi Strzał',short:'Długi Strzał',icon:'➶',kind:'sniper',desc:'Przebijające strzały. Jedna czysta linia przez hordę.',perk:'przebija więcej wrogów na wyższych poziomach',damage:42,rate:1.05,range:650,color:'#8ad6ff',price:28},
 briar:{name:'Cierniowa Kula',short:'Ciernie',icon:'❋',kind:'orb',desc:'Krążące ciernie siekają pobliskich wrogów.',perk:'więcej kul na orbicie (poziomy 3 i 5)',damage:19,rate:.38,range:94,color:'#c58bff',price:28},
 sparks:{name:'Bliźniacze Iskry',short:'Iskry',icon:'⚡',kind:'smg',desc:'Błyskawiczne pociski z hojnym wspomaganiem celowania.',perk:'dodatkowe iskry na poziomach 3 i 5',damage:9,rate:.2,range:380,color:'#f9e286',price:26},
 scatter:{name:'Koronny Grad',short:'Grad',icon:'✹',kind:'shotgun',desc:'Pięć jasnych śrucin w szerokim wachlarzu na bliski dystans.',perk:'więcej śrucin na poziomach 3 i 5',damage:13,rate:1.15,range:280,color:'#ff9973',price:32},
 ember:{name:'Dzwonek Żaru',short:'Dzwonek',icon:'♨',kind:'flame',desc:'Gorący podmuch ognia, który przypieka tłum i podpala wrogów.',perk:'dłuższy i szerszy podmuch',damage:8,rate:.12,range:150,color:'#ff8a61',price:30},
 comet:{name:'Młot Komet',short:'Kometa',icon:'☄',kind:'rocket',desc:'Powolna kometa z bardzo przekonującym wybuchem.',perk:'większy promień wybuchu',damage:48,rate:1.55,range:430,color:'#ff8b69',price:36}
};
const enemyDefs={
 mite:{name:'Świetlik',hp:24,speed:100,damage:8,r:10,color:'#f07280',xp:3,coin:1,kind:'chase'},
 hound:{name:'Aksamitny Ogar',hp:20,speed:165,damage:10,r:9,color:'#ffaf72',xp:4,coin:2,kind:'chase'},
 brute:{name:'Złocisty Taran',hp:105,speed:58,damage:18,r:18,color:'#b97954',xp:10,coin:5,kind:'chase'},
 hexer:{name:'Cieniopis',hp:44,speed:68,damage:12,r:12,color:'#a985ff',xp:7,coin:4,kind:'ranged'},
 wisp:{name:'Błękitny Ognik',hp:31,speed:100,damage:9,r:11,color:'#69d8e6',xp:6,coin:3,kind:'wisp'},
 bomber:{name:'Żarownik',hp:31,speed:128,damage:25,r:12,color:'#ff744f',xp:6,coin:3,kind:'bomber'},
 elite:{name:'Pozłacany Strażnik',hp:250,speed:74,damage:23,r:22,color:'#ffce71',xp:25,coin:16,kind:'elite'},
 boss:{name:'Kruszyciel Korony',hp:1500,speed:52,damage:34,r:34,color:'#f06580',xp:100,coin:100,kind:'boss'}
};
const rarityLabels={common:'Zwykły',uncommon:'Niezwykły',rare:'Rzadki',epic:'Epicki',legendary:'Legendarny'};
const rarityWeights={common:6,uncommon:5,rare:3.4,epic:2,legendary:.9};
const metaDefs=[
 {id:'might',icon:'⚔',name:'Hart broni',max:5,costs:[30,50,80,120,170],desc:'Wszystkie bronie zadają +5% obrażeń za poziom.',effect:l=>`+${l*5}% obrażeń`},
 {id:'vitality',icon:'♥',name:'Królewska krew',max:5,costs:[25,45,70,105,150],desc:'+14 maksymalnego zdrowia za poziom.',effect:l=>`+${l*14} maks. zdrowia`},
 {id:'haste',icon:'⌁',name:'Zwinne dłonie',max:5,costs:[35,60,95,140,200],desc:'Bronie atakują o 4% szybciej za poziom.',effect:l=>`+${l*4}% szybkości ataku`},
 {id:'swiftness',icon:'➤',name:'Lekki krok',max:5,costs:[25,45,70,105,150],desc:'+4% szybkości ruchu za poziom.',effect:l=>`+${l*4}% szybkości ruchu`},
 {id:'fortune',icon:'◈',name:'Złoty dotyk',max:5,costs:[30,55,85,125,175],desc:'+10% zdobywanych dukatów za poziom.',effect:l=>`+${l*10}% dukatów`},
 {id:'ward',icon:'⬡',name:'Żelazna wola',max:3,costs:[60,110,180],desc:'+1 pancerza za poziom. Każdy cios boli mniej.',effect:l=>`+${l} pancerza`},
 {id:'wisdom',icon:'✦',name:'Kronikarz',max:5,costs:[25,45,70,105,150],desc:'+6% zdobywanego doświadczenia za poziom.',effect:l=>`+${l*6}% doświadczenia`},
 {id:'magnet',icon:'◎',name:'Magnetyzm',max:5,costs:[20,35,55,80,115],desc:'+12% zasięgu zbierania przedmiotów za poziom.',effect:l=>`+${l*12}% zasięgu zbierania`}
];

/* ---------- ZAPIS ---------- */
function defaultMeta(){const m={};for(const d of metaDefs)m[d.id]=0;return m}
function defaultSave(){return{coins:0,best:0,unlocks:[0],quality:'MEDIUM',games:0,wins:0,totalKills:0,playTime:0,meta:defaultMeta(),muted:false,hero:0}}
function loadSave(){
 const base=defaultSave();let raw=null;
 try{raw=JSON.parse(localStorage.getItem(SAVE_KEY)||'null')}catch{}
 if(!raw||typeof raw!=='object')return base;
 const s={...base,...raw};
 s.coins=Math.max(0,Math.floor(Number(s.coins)||0));
 s.best=clamp(Math.floor(Number(s.best)||0),0,MAX_WAVE);
 s.games=Math.max(0,Math.floor(Number(s.games)||0));
 s.wins=Math.max(0,Math.floor(Number(s.wins)||0));
 s.totalKills=Math.max(0,Math.floor(Number(s.totalKills)||0));
 s.playTime=Math.max(0,Number(s.playTime)||0);
 s.quality=['LOW','MEDIUM','HIGH'].includes(s.quality)?s.quality:'MEDIUM';
 s.unlocks=Array.isArray(s.unlocks)?[...new Set(s.unlocks.filter(i=>Number.isInteger(i)&&i>=0&&i<heroes.length))]:[0];
 if(!s.unlocks.includes(0))s.unlocks.unshift(0);
 if(s.best>=4&&!s.unlocks.includes(1))s.unlocks.push(1);
 if(s.best>=7&&!s.unlocks.includes(2))s.unlocks.push(2);
 if(s.wins>0)s.unlocks=[0,1,2];
 s.meta={...base.meta,...(raw.meta&&typeof raw.meta==='object'?raw.meta:{})};
 for(const d of metaDefs)s.meta[d.id]=clamp(Math.floor(Number(s.meta[d.id])||0),0,d.max);
 s.muted=!!s.muted;
 s.hero=Number.isInteger(s.hero)&&s.unlocks.includes(s.hero)?s.hero:0;
 return s;
}
let save=loadSave(),heroIdx=save.hero||0,scene='menu',quality=save.quality;
function saveNow(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(save))}catch{}}

/* ---------- NARZĘDZIA ---------- */
let W=0,H=0,dpr=1;
function rand(a,b){return a+Math.random()*(b-a)}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function dist2(a,b){const x=a.x-b.x,y=a.y-b.y;return x*x+y*y}
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function fmt(n){return Math.round(n).toLocaleString('pl-PL')}
function fmtTime(sec){const s=Math.max(0,Math.floor(sec));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function plural(n,one,few,many){n=Math.abs(Math.round(n));if(n===1)return one;const d=n%10,t=n%100;if(d>=2&&d<=4&&(t<12||t>14))return few;return many}
function resize(){
 const cap=quality==='LOW'?1:quality==='HIGH'?2:1.5;
 dpr=Math.min(window.devicePixelRatio||1,cap);W=window.innerWidth;H=window.innerHeight;
 canvas.width=Math.max(1,Math.round(W*dpr));canvas.height=Math.max(1,Math.round(H*dpr));
 canvas.style.width=W+'px';canvas.style.height=H+'px';
 ctx.setTransform(dpr,0,0,dpr,0,0);
}
resize();
addEventListener('resize',()=>{resize();if(scene==='playing'){setMobileControls(isTouchUI());updateHud()}});

/* ---------- INTERFEJS: MENU / NAKŁADKI ---------- */
const overlayIds=['menu','meta','shop','pause','result'];
function syncOverlayClass(){const open=overlayIds.find(id=>$(id).style.display!=='none')||null;$('game').classList.toggle('overlay-open',!!open);for(const id of overlayIds)$('game').classList.toggle('overlay-'+id,open===id)}
function showOverlay(id){for(const o of overlayIds)$(o).style.display=o===id?'flex':'none';syncOverlayClass()}
function hideOverlays(){for(const o of overlayIds)$(o).style.display='none';syncOverlayClass()}
function isTouchUI(){return ((window.matchMedia&&matchMedia('(pointer: coarse)').matches)&&navigator.maxTouchPoints>0)||innerWidth<700}
function setMobileControls(show){$('mobile-controls').style.display=show&&scene==='playing'?'block':'none'}
function toast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),1900)}
function updateSoundButtons(){
 const b=$('soundBtn');if(b){b.textContent=save.muted?'DŹWIĘK: WYŁ.':'DŹWIĘK: WŁ.';b.classList.toggle('active',!save.muted)}
 const m=$('muteBtn');if(m){m.textContent=save.muted?'🔇':'🔊';m.title=save.muted?'Włącz dźwięk':'Wycisz dźwięk';m.setAttribute('aria-label',m.title)}
 const p=$('pauseMuteBtn');if(p){p.textContent=save.muted?'🔇 DŹWIĘK: WYŁ.':'🔊 DŹWIĘK: WŁ.'}
}
function updateMenu(){
 if(!save.unlocks.includes(heroIdx))heroIdx=0;
 $('menuCoins').textContent=fmt(save.coins);$('bestWave').textContent=save.best;
 quality=save.quality||'MEDIUM';resize();renderHeroes();updateSoundButtons();
 document.querySelectorAll('[data-quality]').forEach(b=>b.classList.toggle('active',b.dataset.quality===quality));
}
function renderHeroes(){
 const root=$('heroes');root.innerHTML='';
 heroes.forEach((h,i)=>{
  const unlocked=save.unlocks.includes(i),d=weaponDefs[h.weapon];
  const b=document.createElement('button');b.type='button';b.className='hero-card'+(i===heroIdx?' selected':'');b.disabled=!unlocked;
  b.setAttribute('aria-pressed',i===heroIdx?'true':'false');
  if(unlocked){
   b.innerHTML=`<div class="hero-avatar" style="color:${h.color}">${h.icon}</div><div class="hero-name">${h.name}</div><div class="hero-meta">${h.desc}</div><div class="hero-trait">${h.trait}</div><span class="tag" style="color:${d.color};background:${d.color}18">${d.icon} ${d.name}</span>`;
  }else{
   b.innerHTML=`<div class="hero-avatar">🔒</div><div class="hero-name">${h.name}</div><div class="hero-meta">Dotrzyj do fali ${h.unlock}, aby odblokować tego bohatera.</div><div class="hero-trait">Zablokowany</div><span class="tag">Wymaga fali ${h.unlock}</span>`;
  }
  b.onclick=()=>{if(!save.unlocks.includes(i))return;heroIdx=i;save.hero=i;saveNow();renderHeroes()};
  root.appendChild(b);
 });
}

/* ---------- AUDIO ---------- */
let audioCtx=null,audioMaster=null,musicStep=0,nextMusic=0;
function initAudio(){
 if(audioCtx){if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});return}
 try{
  audioCtx=new (window.AudioContext||window.webkitAudioContext)();
  audioMaster=audioCtx.createGain();audioMaster.gain.value=save.muted?0:.12;audioMaster.connect(audioCtx.destination);
  nextMusic=audioCtx.currentTime;audioCtx.resume().catch(()=>{});
 }catch{audioCtx=null}
}
function applyAudioGain(){if(audioMaster&&audioCtx)audioMaster.gain.setTargetAtTime(save.muted?0:.12,audioCtx.currentTime,.02)}
function tone(freq,duration,wave='sine',volume=.12,slide=0){
 if(!audioCtx||save.muted)return;
 const now=audioCtx.currentTime,o=audioCtx.createOscillator(),g=audioCtx.createGain();
 o.type=wave;o.frequency.setValueAtTime(freq,now);
 if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(25,freq+slide),now+duration);
 g.gain.setValueAtTime(.001,now);g.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),now+.012);g.gain.exponentialRampToValueAtTime(.001,now+duration);
 o.connect(g);g.connect(audioMaster);o.start(now);o.stop(now+duration+.03);
}
function sfx(kind){
 if(!audioCtx||save.muted)return;
 if(kind==='boss'){tone(95,.65,'sawtooth',.25,-55);tone(145,.5,'triangle',.13,-70)}
 else if(kind==='level'){tone(560,.13,'sine',.16,180);setTimeout(()=>tone(820,.2,'sine',.12,160),90)}
 else if(kind==='hit'){tone(190,.065,'triangle',.09,-90)}
 else if(kind==='explosion'){tone(105,.22,'sawtooth',.2,-75)}
 else if(kind==='ability'){tone(196,.34,'sawtooth',.16,120);tone(392,.46,'sine',.12,170)}
 else if(kind==='buy'){tone(520,.08,'sine',.1,120);setTimeout(()=>tone(780,.12,'sine',.09,80),55)}
 else if(kind==='deny'){tone(150,.1,'square',.06,-40)}
 else{const f={rifle:340,sniper:210,orb:680,smg:480,shotgun:145,flame:260,rocket:115}[kind]||320;tone(f,kind==='rocket'?.24:.07,kind==='flame'?'sawtooth':'triangle',.07,kind==='rocket'?-65:-30)}
}
function musicTick(){
 if(!audioCtx||save.muted||scene==='paused'||scene==='shop'||scene==='result')return;
 const now=audioCtx.currentTime;if(now<nextMusic)return;
 const notes=[196,0,246.94,293.66,0,246.94,220,0,164.81,0,196,246.94,0,220,196,0];const n=notes[musicStep%notes.length];
 if(n){tone(n,.33,'sine',.035);if(musicStep%4===0)tone(n/2,.48,'triangle',.025)}
 musicStep++;nextMusic=now+.34;
}

/* ---------- INTERFEJS: SKARBIEC ---------- */
function renderMeta(){
 $('metaCoins').textContent=fmt(save.coins);
 const root=$('metaGrid');root.innerHTML='';
 metaDefs.forEach(d=>{
  const lvl=save.meta[d.id]||0,maxed=lvl>=d.max,cost=maxed?0:d.costs[lvl],can=!maxed&&save.coins>=cost;
  const card=document.createElement('div');card.className='meta-card'+(maxed?' maxed':'');
  const pips=Array.from({length:d.max},(_,i)=>`<i class="${i<lvl?'on':''}"></i>`).join('');
  const label=maxed?'MAKSYMALNY POZIOM':can?`ULEPSZ · ◈ ${fmt(cost)}`:`BRAKUJE ◈ ${fmt(cost-save.coins)}`;
  card.innerHTML=`<div class="meta-top"><div class="meta-icon">${d.icon}</div><div><div class="meta-name">${d.name}</div><div class="meta-level">Poziom ${lvl} / ${d.max}</div></div></div><p class="meta-desc">${d.desc}</p><div class="pips">${pips}</div><div class="meta-effect">Teraz: ${lvl?d.effect(lvl):'brak bonusu'}${maxed?'':` → Następnie: ${d.effect(lvl+1)}`}</div><button type="button" class="btn meta-buy" ${can?'':'disabled'}>${label}</button>`;
  const btn=card.querySelector('button');
  btn.onclick=()=>buyMeta(d.id);
  root.appendChild(card);
 });
}
function buyMeta(id){
 const d=metaDefs.find(m=>m.id===id);if(!d)return;
 const lvl=save.meta[id]||0;if(lvl>=d.max)return;
 const cost=d.costs[lvl];if(save.coins<cost){sfx('deny');toast(`Brakuje ◈ ${fmt(cost-save.coins)} na ulepszenie „${d.name}”.`);return}
 save.coins-=cost;save.meta[id]=lvl+1;saveNow();initAudio();sfx('buy');
 renderMeta();toast(`${d.name} · poziom ${lvl+1} — ${d.effect(lvl+1)}`);
}
function openMeta(){
 initAudio();scene='meta';showOverlay('meta');renderMeta();
}
function closeMeta(){scene='menu';showOverlay('menu');updateMenu()}
/* ---------- STAN GRY ---------- */
let player=null,enemies=[],shots=[],enemyShots=[],shockwaves=[],gems=[],particles=[],floats=[],weapons=[];
let wave=1,waveTime=0,waveDuration=35,spawnClock=0,level=1,xp=0,xpNeed=30,coins=0,kills=0,gameTime=0,runCoins=0;
let aim={x:0,y:0,active:false},stickMove={x:0,y:0},manualAim=false,keys=new Set();
let last=0,bossAlive=false,bossSpawned=false,shopOffers=[],shopBought={},shopSeen=new Set(),rerolls=0,shopBonus=0,shake=0,hurtFlash=0;
let bannerTimer=0;

/* ---------- HUD / BANERY ---------- */
function updateAbilityHud(){
 const btn=$('abilityBtn');if(!btn)return;
 const ready=!!player&&player.abilityCd<=0;
 btn.classList.toggle('ready',ready);btn.classList.toggle('cooling',!ready);
 const frac=player&&player.abilityMax?clamp(player.abilityCd/player.abilityMax,0,1):0;
 btn.style.setProperty('--cd',frac.toFixed(3));
 $('abilityCd').textContent=ready?'':String(Math.ceil(player.abilityCd));
}
function updateHud(){
 $('waveNum').textContent=wave;
 const boss=enemies.find(e=>e.type==='boss');
 $('phaseText').textContent=bossAlive?'BOSS':waveTime>=waveDuration?'KOŃCZ FALĘ':'PRZETRWAJ';
 $('timer').textContent=fmtTime(Math.max(0,waveDuration-waveTime));
 $('hpFill').style.width=(player?clamp(player.hp/player.maxHp*100,0,100):100)+'%';
 $('hpText').textContent=player?`${Math.ceil(Math.max(0,player.hp))}/${Math.ceil(player.maxHp)}${player.shield>0?' +'+Math.ceil(player.shield):''}`:'0/0';
 $('xpFill').style.width=clamp(xp/xpNeed*100,0,100)+'%';
 $('level').textContent=level;$('xpText').textContent=`${Math.floor(xp)}/${xpNeed}`;
 $('coins').textContent=fmt(coins);
 $('bossbar').style.display=bossAlive&&boss?'block':'none';
 if(boss)$('bossFill').style.width=clamp(boss.hp/boss.maxHp*100,0,100)+'%';
 updateAbilityHud();
}
function renderWeaponSlots(){
 const root=$('weaponSlots');root.innerHTML='';
 for(let i=0;i<MAX_WEAPONS;i++){
  const w=weapons[i],d=w?weaponDefs[w.id]:null,el=document.createElement('div');
  el.className='weapon-slot'+(w?'':' empty')+(w&&w.level>=MAX_WLVL?' awake':'');
  if(w){el.title=`${d.name} · poziom ${w.level}`;el.innerHTML=`<div class="wi" style="color:${d.color}">${d.icon}</div><span class="wlvl">${w.level>=MAX_WLVL?'★':w.level}</span><small>${d.short||d.name}</small>`}
  else el.innerHTML='<div class="wi">＋</div><small>WOLNE</small>';
  root.appendChild(el);
 }
}
const waveFlavor=['Horda nadciąga ze wszystkich stron areny.','Zbieraj klejnoty i rośnij w siłę.','Nie daj się otoczyć.','Twoja korona wciąż czeka.','Każdy cios przybliża cię do legendy.'];
function waveBanner(w){
 if(w===1)return showBanner(`FALA 1 / ${MAX_WAVE}`,'ARENA CZEKA','Przetrwaj noc, zbieraj dukaty i buduj swoją potęgę.');
 if(w===5)return showBanner(`FALA 5 / ${MAX_WAVE}`,'BOSS NADCHODZI','Kruszyciel Korony wkracza na arenę.',true);
 if(w===MAX_WAVE)return showBanner(`FALA ${MAX_WAVE} / ${MAX_WAVE}`,'OSTATNIA NOC','Pokonaj Kruszyciela Korony i odzyskaj tron.',true);
 showBanner(`FALA ${w} / ${MAX_WAVE}`,'PRZETRWAJ NOC',pick(waveFlavor));
}
function showBanner(kicker,title,sub,boss=false){
 $('bannerKicker').textContent=kicker;$('bannerTitle').textContent=title;$('bannerSub').textContent=sub;
 $('bannerTitle').classList.toggle('boss',!!boss);
 const b=$('banner');b.classList.remove('show');void b.offsetWidth;b.classList.add('show');
 clearTimeout(bannerTimer);bannerTimer=setTimeout(()=>b.classList.remove('show'),2400);
}

/* ---------- START WYPRAWY ---------- */
function startRun(){
 initAudio();
 const h=heroes[heroIdx],m=save.meta;
 const hp=Math.round(h.hp+m.vitality*14);
 player={x:W/2,y:H/2,r:13,hp,maxHp:hp,speed:h.speed*(1+.04*m.swiftness),armor:h.armor+m.ward,damage:h.damage*(1+.05*m.might),attackRate:h.rate*(1+.04*m.haste),crit:h.crit,critMult:h.critMult,pickup:h.pickup*(1+.12*m.magnet),regen:h.regen,xpMult:1+.06*m.wisdom,coinMult:1+.1*m.fortune,range:1,projSpeed:1,invuln:0,luck:.14,executeMult:1,killHeal:0,abilityCd:0,abilityCdMult:1,abilityPower:1,abilityMax:16,shield:0,shieldMax:0,shieldDelay:0};
 enemies=[];shots=[];enemyShots=[];shockwaves=[];gems=[];particles=[];floats=[];
 weapons=[{id:h.weapon,level:1,cd:.15}];
 wave=1;waveTime=0;waveDuration=35;spawnClock=.5;level=1;xp=0;xpNeed=30;kills=0;gameTime=0;coins=save.coins;runCoins=0;
 bossAlive=false;bossSpawned=false;rerolls=0;shopBought={};shopSeen=new Set();shopOffers=[];shopBonus=0;shake=0;hurtFlash=0;
 manualAim=false;aim.active=false;stickMove.x=0;stickMove.y=0;keys.clear();
 scene='playing';hideOverlays();$('topbar').style.display='flex';$('hudbottom').style.display='flex';setMobileControls(isTouchUI());$('hurtFlash').style.opacity='0';
 last=performance.now();updateHud();renderWeaponSlots();waveBanner(1);
}

/* ---------- ULEPSZENIA / ZBROJOWNIA ---------- */
const upgradeDefs=[
 {id:'dmg',name:'Zahartowana stal',icon:'⚔',rarity:'common',base:20,desc:'+12% obrażeń wszystkich broni.',apply:()=>{player.damage*=1.12}},
 {id:'rate',name:'Szybka ręka',icon:'⌁',rarity:'uncommon',base:26,desc:'Ataki są o 10% szybsze.',apply:()=>{player.attackRate*=1.1}},
 {id:'maxhp',name:'Królewski pancerz',icon:'⬡',rarity:'common',base:22,desc:'+20 maks. zdrowia i tyle samo leczenia.',apply:()=>{player.maxHp+=20;player.hp=Math.min(player.maxHp,player.hp+20)}},
 {id:'speed',name:'Zwinne buty',icon:'➤',rarity:'common',base:20,desc:'+8% szybkości ruchu.',apply:()=>{player.speed*=1.08}},
 {id:'crit',name:'Sokoli wzrok',icon:'✧',rarity:'rare',base:30,desc:'+5% szansy na cios krytyczny i +15% obrażeń krytycznych.',apply:()=>{player.crit+=.05;player.critMult+=.15}},
 {id:'critdmg',name:'Bezlitosny cios',icon:'🗡️',rarity:'rare',base:30,desc:'+25% obrażeń krytycznych.',apply:()=>{player.critMult+=.25}},
 {id:'range',name:'Daleki zasięg',icon:'◎',rarity:'uncommon',base:24,desc:'+12% zasięgu broni i +8% szybkości pocisków.',apply:()=>{player.range*=1.12;player.projSpeed*=1.08}},
 {id:'regen',name:'Amulet odnowy',icon:'♡',rarity:'uncommon',base:28,desc:'+1,2 zdrowia regenerowanego każdej sekundy.',apply:()=>{player.regen+=1.2}},
 {id:'armor',name:'Żelazne serce',icon:'▣',rarity:'rare',base:34,desc:'+1 pancerza. Każdy cios zabiera mniej zdrowia.',apply:()=>{player.armor+=1}},
 {id:'heal',name:'Eliksir królewski',icon:'✚',rarity:'common',base:16,scale:false,cond:()=>player.hp<player.maxHp-1,desc:'Leczy 60% brakującego zdrowia.',apply:()=>{player.hp=Math.min(player.maxHp,player.hp+(player.maxHp-player.hp)*.6)}},
 {id:'pickup',name:'Magnes dusz',icon:'◉',rarity:'common',base:18,desc:'+25% zasięgu zbierania.',apply:()=>{player.pickup*=1.25}},
 {id:'greed',name:'Chciwość',icon:'◈',rarity:'uncommon',base:28,desc:'+15% zdobywanych dukatów.',apply:()=>{player.coinMult*=1.15}},
 {id:'wisdom',name:'Mądrość korony',icon:'✦',rarity:'uncommon',base:26,desc:'+12% zdobywanego doświadczenia.',apply:()=>{player.xpMult*=1.12}},
 {id:'luck',name:'Szczęście gracza',icon:'🍀',rarity:'rare',base:30,desc:'+8% szansy na dodatkowy klejnot z dukatami.',apply:()=>{player.luck+=.08}},
 {id:'ability',name:'Głos monarchy',icon:'♛',rarity:'rare',base:32,desc:'Fala Korony: -15% czasu odnowienia i +15% obrażeń.',apply:()=>{player.abilityCdMult*=.85;player.abilityPower*=1.15;player.abilityMax=16*player.abilityCdMult}},
 {id:'hunter',name:'Trofeum łowcy',icon:'💀',rarity:'epic',base:38,desc:'Każdy pokonany wróg leczy cię o 1 punkt zdrowia.',apply:()=>{player.killHeal+=1}},
 {id:'shield',name:'Bariera',icon:'🛡️',rarity:'epic',base:40,desc:'Zyskujesz barierę 25 pkt. Odnawia się po chwili bez obrażeń.',apply:()=>{player.shieldMax+=25;player.shield=player.shieldMax;player.shieldDelay=0}},
 {id:'execute',name:'Egzekutor',icon:'⚔️',rarity:'epic',base:40,desc:'+30% obrażeń przeciwko wrogom poniżej 35% zdrowia.',apply:()=>{player.executeMult+=.3}},
 {id:'royal',name:'Dar królowej',icon:'👑',rarity:'legendary',base:56,minWave:3,desc:'+8% obrażeń, +8% szybkości ataku, +10 maks. zdrowia i +5% szybkości ruchu.',apply:()=>{player.damage*=1.08;player.attackRate*=1.08;player.maxHp+=10;player.hp=Math.min(player.maxHp,player.hp+10);player.speed*=1.05}},
 {id:'titan',name:'Serce tytana',icon:'💎',rarity:'legendary',base:58,minWave:4,desc:'+45 maks. zdrowia, +2 pancerza i pełne uleczenie.',apply:()=>{player.maxHp+=45;player.armor+=2;player.hp=player.maxHp}}
];
const milestone={
 crownfire:{3:'+1 pocisk',5:'+1 pocisk i +15% obrażeń'},
 longshot:{3:'+2 przebicia',5:'+3 przebicia i +15% obrażeń'},
 briar:{3:'+1 kula na orbicie',5:'+1 kula, większy zasięg i +15% obrażeń'},
 sparks:{3:'+1 iskra',5:'+1 iskra i +15% obrażeń'},
 scatter:{3:'+2 śruciny',5:'+3 śruciny i +15% obrażeń'},
 ember:{3:'dłuższy podmuch',5:'szerszy podmuch i +15% obrażeń'},
 comet:{3:'większy wybuch',5:'jeszcze większy wybuch i +15% obrażeń'}
};
function upgradePrice(u){return u.scale===false?u.base:Math.max(2,Math.round(u.base*Math.pow(1.3,shopBought[u.id]||0)/2)*2)}
function makeUpgradeCard(u){
 return{key:'u:'+u.id,type:'upgrade',id:u.id,name:u.name,icon:u.icon,rarity:u.rarity,desc:u.desc,price:upgradePrice(u),apply:()=>{shopBought[u.id]=(shopBought[u.id]||0)+1;u.apply();return `${u.name} — kupiono!`}};
}
function makeWeaponCard(id){
 const d=weaponDefs[id];
 return{key:'w:'+id,type:'weapon',id,name:d.name,icon:d.icon,rarity:id==='comet'||id==='scatter'?'rare':'uncommon',desc:d.desc,perk:d.perk,price:d.price,apply:()=>{weapons.push({id,level:1,cd:.15});return `Nowa broń: ${d.name}!`}};
}
function makeWeaponUpgradeCard(id){
 const d=weaponDefs[id],w=weapons.find(x=>x.id===id);if(!w||w.level>=MAX_WLVL)return null;
 const cur=w.level,next=cur+1,ms=milestone[id]?.[next];
 return{key:'wu:'+id,type:'weaponUpgrade',weaponId:id,id,name:`${d.name} · poz. ${cur} → ${next}`,icon:d.icon,rarity:next>=5?'epic':'uncommon',desc:`+24% obrażeń i szybsze ataki.${next>=5?' Dodatkowo +15% obrażeń.':''}`,perk:ms?`Nowość na poziomie ${next}: ${ms}.`:`Kolejny próg: poziom ${cur<3?3:5}.`,price:20+cur*6,apply:()=>{const ww=weapons.find(x=>x.id===id);if(!ww)return '';ww.level++;return ww.level>=MAX_WLVL?`PRZEBUDZENIE: ${d.name}!`:`${d.name} · poziom ${ww.level}`}};
}
function rollCard(exclude){
 const ex=exclude instanceof Set?exclude:new Set(exclude||[]),pool=[];
 if(weapons.length<MAX_WEAPONS)for(const id of Object.keys(weaponDefs))if(!weapons.some(w=>w.id===id)&&!ex.has('w:'+id))pool.push({w:4.5,make:()=>makeWeaponCard(id)});
 for(const w of weapons)if(w.level<MAX_WLVL&&!ex.has('wu:'+w.id))pool.push({w:3.2,make:()=>makeWeaponUpgradeCard(w.id)});
 for(const u of upgradeDefs){if((u.minWave||1)>wave)continue;if(u.cond&&!u.cond())continue;if(ex.has('u:'+u.id))continue;pool.push({w:rarityWeights[u.rarity]||2,make:()=>makeUpgradeCard(u)})}
 if(!pool.length)return null;
 let total=0;for(const p of pool)total+=p.w;let r=Math.random()*total;
 for(const p of pool){r-=p.w;if(r<=0)return p.make()}
 return pool[pool.length-1].make();
}
function rollShopOffers(){
 const offers=[],seen=new Set();
 const newW=Object.keys(weaponDefs).filter(id=>!weapons.some(w=>w.id===id));
 if(newW.length&&weapons.length<MAX_WEAPONS&&Math.random()<.78){const c=makeWeaponCard(pick(newW));offers.push(c);seen.add(c.key)}
 if(!offers.length&&Math.random()<.55){const up=weapons.filter(w=>w.level<MAX_WLVL);if(up.length){const c=makeWeaponUpgradeCard(pick(up).id);if(c){offers.push(c);seen.add(c.key)}}}
 let guard=0;
 while(offers.length<4&&guard++<50){const c=rollCard(seen);if(!c)break;offers.push(c);seen.add(c.key)}
 return offers;
}
function renderBuildStrip(){
 const root=$('shopBuild');root.innerHTML='';
 const add=cls=>{const s=document.createElement('span');s.className='chip '+cls;root.appendChild(s);return s};
 weapons.forEach(w=>{const d=weaponDefs[w.id],s=add('weapon');s.innerHTML=`${d.icon} <b>${d.name}</b> · poz. ${w.level}${w.level>=MAX_WLVL?' ★':''}`});
 const stats=[`⚔ Obrażenia <b>×${player.damage.toFixed(2)}</b>`,`⌁ Atak <b>×${player.attackRate.toFixed(2)}</b>`,`♥ Życie <b>${Math.ceil(player.hp)}/${Math.ceil(player.maxHp)}</b>${player.shield>0?` <b>+${Math.ceil(player.shield)}</b>`:''}`,`⬡ Pancerz <b>${player.armor}</b>`,`✧ Kryt <b>${Math.round(player.crit*100)}%</b> ×${player.critMult.toFixed(2)}`,`➤ Ruch <b>${Math.round(player.speed)}</b>`];
 if(player.regen>0)stats.push(`♡ Regen <b>${player.regen.toFixed(1)}/s</b>`);
 if(player.executeMult>1)stats.push(`⚔ Egzekucja <b>+${Math.round((player.executeMult-1)*100)}%</b>`);
 stats.forEach(t=>{const s=add('');s.innerHTML=t});
}
function showShop(){
 scene='shop';$('topbar').style.display='none';$('hudbottom').style.display='none';$('mobile-controls').style.display='none';showOverlay('shop');
 const final=wave>=MAX_WAVE;
 $('shopKicker').textContent=final?'FINAŁOWA FALA UKOŃCZONA':`FALA ${wave} UKOŃCZONA`;
 $('shopSub').textContent=final?'Finałowa noc za tobą. Wydaj resztę dukatów i odbierz koronę.':`Premia za falę: +◈ ${fmt(shopBonus)}. Następna noc nie będzie czekać.`;
 $('nextWave').innerHTML=final?'ODBIERZ KORONĘ&nbsp; →':'NASTĘPNA FALA&nbsp; →';
 rerolls=0;shopOffers=rollShopOffers();shopSeen=new Set(shopOffers.map(c=>c.key));drawShop();
}
function drawShop(){
 $('shopCoins').textContent=fmt(coins);renderBuildStrip();
 const root=$('choices');root.innerHTML='';
 shopOffers.forEach((card,i)=>{
  const b=document.createElement('button');b.type='button';b.className='choice r-'+card.rarity;b.disabled=coins<card.price;
  const typeLabel=card.type==='weapon'?'BROŃ':card.type==='weaponUpgrade'?'ROZWÓJ BRONI':'ULEPSZENIE';
  const iconColor=(card.type==='weapon'||card.type==='weaponUpgrade')?weaponDefs[card.weaponId||card.id].color:colors.gold;
  const missing=card.price-coins;
  b.innerHTML=`<div class="choice-top"><span class="choice-icon" style="color:${iconColor}">${card.icon}</span><span class="rarity ${card.rarity}">${rarityLabels[card.rarity]} · ${typeLabel}</span></div><h3>${card.name}</h3><p>${card.desc}</p>${card.perk?`<div class="perk">${card.perk}</div>`:''}<div class="price${missing>0?' missing':''}">◈ ${fmt(card.price)} ${missing>0?`· BRAKUJE ${fmt(missing)} ◈`:'· KUP'}</div>`;
  b.onclick=()=>buyOffer(i);root.appendChild(b);
 });
 $('rerollBtn').disabled=coins<8;
 const n=shopOffers.length;$('shopHint').textContent=`${n} ${plural(n,'oferta','oferty','ofert')} · możesz kupić kilka · ekwipunek zostaje na wyprawę`;
}
function buyOffer(i){
 if(scene!=='shop')return;
 const card=shopOffers[i];if(!card||coins<card.price){sfx('deny');return}
 coins-=card.price;const msg=card.apply();sfx('buy');
 shopSeen.add(card.key);
 let rep=rollCard(shopSeen);if(!rep)rep=rollCard(new Set());
 if(rep){shopSeen.add(rep.key);shopOffers[i]=rep}else shopOffers.splice(i,1);
 renderWeaponSlots();drawShop();updateHud();toast(msg||`Kupiono: ${card.name}`);
}
function rerollShop(){
 if(scene!=='shop'||coins<8){sfx('deny');if(scene==='shop')toast('Brakuje dukatów na przelosowanie ofert.');return}
 coins-=8;rerolls++;shopOffers=rollShopOffers();shopSeen=new Set(shopOffers.map(c=>c.key));sfx('buy');drawShop();toast('Nowe oferty w Zbrojowni!');
}

/* ---------- FALE / WALKA ---------- */
function spawnEnemy(type){
 const side=Math.floor(Math.random()*4),pad=28;let x,y;
 if(side===0){x=rand(0,W);y=-pad}else if(side===1){x=W+pad;y=rand(0,H)}else if(side===2){x=rand(0,W);y=H+pad}else{x=-pad;y=rand(0,H)}
 const d=enemyDefs[type],scale=1+(wave-1)*.14;
 const e={type,x,y,r:d.r,hp:d.hp*scale,maxHp:d.hp*scale,speed:d.speed*(1+(wave-1)*.025),damage:d.damage*(1+(wave-1)*.08),color:d.color,xp:d.xp,coin:d.coin,kind:d.kind,attack:rand(.3,1.3),flash:0,phase:rand(0,7),knock:0,slowT:0,burn:0,burnDps:0};
 enemies.push(e);
 if(type==='boss'){bossAlive=true;sfx('boss');toast('⚠ KRUSZYCIEL KORONY NADCHODZI!')}
}
function chooseEnemy(){
 const pool=['mite','mite','mite','hound'];if(wave>=2)pool.push('brute','wisp');if(wave>=3)pool.push('hexer','bomber');if(wave>=4)pool.push('hound','brute');if(wave>=6)pool.push('elite');return pick(pool);
}
function nearest(range=Infinity){let best=null,bd=range*range;for(const e of enemies){const d=dist2(player,e);if(d<bd){bd=d;best=e}}return best}
function addParticle(x,y,color,n=6,speed=100){
 for(let i=0;i<n;i++){const a=rand(0,Math.PI*2),v=rand(speed*.3,speed);particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rand(.18,.5),max:.5,r:rand(1,3),color})}
}
function floatText(x,y,text,color='#fff0b0'){floats.push({x,y,text,color,life:.8})}
function weaponBaseDamage(w){const d=weaponDefs[w.id];return d.damage*player.damage*(1+(w.level-1)*.24)*(w.level>=MAX_WLVL?1.15:1)}
function orbCount(w){return 1+Math.floor((w.level-1)/2)}
function orbRadius(w){return (76+(w.level>=MAX_WLVL?14:0))*(player?player.range:1)}
function projectileRange(w){return weaponDefs[w.id].range*player.range}
function shoot(w,target){
 const d=weaponDefs[w.id],dx=target.x-player.x,dy=target.y-player.y,a=Math.atan2(dy,dx);
 const crit=Math.random()<player.crit,dmg=weaponBaseDamage(w)*(crit?player.critMult:1);
 sfx(d.kind);
 const speedMul=player.projSpeed,range=projectileRange(w);
 function projectile(angle,damage,speed,rad,pierce,color,blast=0){
  const sp=speed*speedMul;
  shots.push({x:player.x+Math.cos(angle)*15,y:player.y+Math.sin(angle)*15,vx:Math.cos(angle)*sp,vy:Math.sin(angle)*sp,damage,r:rad,pierce,color,life:Math.min(3,range/sp+.22),blast,crit});
 }
 if(d.kind==='orb')return;
 if(d.kind==='rifle'){const n=3+(w.level>=3?1:0)+(w.level>=5?1:0);for(let i=0;i<n;i++)projectile(a+rand(-.07,.07),dmg*.58,590,4,0,d.color)}
 else if(d.kind==='sniper')projectile(a,dmg,900,5,4+(w.level>=3?2:0)+(w.level>=5?3:0),d.color);
 else if(d.kind==='smg'){const n=1+(w.level>=3?1:0)+(w.level>=5?1:0);for(let i=0;i<n;i++)projectile(a+rand(-.12,.12),dmg,640,3,0,d.color)}
 else if(d.kind==='shotgun'){const n=5+(w.level>=3?2:0)+(w.level>=5?3:0);for(let i=0;i<n;i++)projectile(a+rand(-.42,.42),dmg*.58,440,4,0,d.color)}
 else if(d.kind==='flame'){
  const r=range+(w.level>=3?25:0)+(w.level>=5?35:0),half=.65+(w.level>=5?.15:0);
  for(const e of [...enemies]){const ex=e.x-player.x,ey=e.y-player.y,ea=Math.atan2(ey,ex);if(Math.hypot(ex,ey)<r&&Math.abs(Math.atan2(Math.sin(ea-a),Math.cos(ea-a)))<half){damageEnemy(e,dmg*.42,0);if(enemies.includes(e)){e.burn=1.5;e.burnDps=Math.max(e.burnDps||0,dmg*.15)}}}
  addParticle(player.x+Math.cos(a)*62,player.y+Math.sin(a)*62,d.color,12,75);
 }
 else if(d.kind==='rocket')projectile(a,dmg,320,7,0,d.color,78+(w.level>=3?14:0)+(w.level>=5?22:0));
 if(crit&&enemies.includes(target))floatText(target.x,target.y-12,'KRYT!','#ffe58c');
}
function hurtPlayer(amount){
 if(!player||player.invuln>0||scene!=='playing')return false;
 let dmg=Math.max(1,amount-player.armor);
 if(player.shield>0){
  const absorbed=Math.min(player.shield,dmg);player.shield-=absorbed;dmg-=absorbed;player.shieldDelay=5;
  if(absorbed>0){floatText(player.x,player.y-28,'-'+Math.round(absorbed)+' bariera','#8ad6ff');addParticle(player.x,player.y,'#8ad6ff',6,110)}
 }
 if(dmg>0){
  player.hp-=dmg;player.invuln=.35;hurtFlash=Math.min(1,hurtFlash+.55);shake=Math.max(shake,6+Math.min(8,dmg*.2));
  addParticle(player.x,player.y,'#ff7789',8,140);floatText(player.x,player.y-20,'-'+Math.round(dmg),'#ff8190');
 }else player.invuln=.2;
 if(player.hp<=0){player.hp=0;updateHud();finishRun(false);return true}
 return false;
}
function damageEnemy(e,amount,knock=0){
 if(!e||!enemies.includes(e))return;
 if(player.executeMult>1&&e.hp>0&&e.hp/e.maxHp<.35)amount*=player.executeMult;
 e.hp-=amount;e.flash=.1;
 if(knock){const a=Math.atan2(e.y-player.y,e.x-player.x);e.knock+=knock;e.kx=Math.cos(a);e.ky=Math.sin(a)}
 if(e.hp<=0){
  const ix=enemies.indexOf(e);if(ix<0)return;enemies.splice(ix,1);
  if(e.type==='boss'){
   bossAlive=false;
   waveTime=Math.max(waveTime,waveDuration);
   shake=Math.max(shake,18);
   floatText(e.x,e.y-24,'BOSS POKONANY!','#ffd982');
   toast('☠ Kruszyciel Korony pokonany! Dokończ pozostałych wrogów.');
  }
  sfx(e.type==='bomber'||e.type==='boss'?'explosion':'hit');
  kills++;
  if(player.killHeal>0)player.hp=Math.min(player.maxHp,player.hp+player.killHeal);
  const gainXp=Math.max(1,Math.round(e.xp*player.xpMult)),gainCoin=Math.max(1,Math.round(e.coin*player.coinMult));
  gems.push({x:e.x,y:e.y,r:e.type==='boss'?10:6,xp:gainXp,coin:gainCoin,color:e.type==='boss'?'#ffcd68':'#74e3c2',life:30});
  if(Math.random()<player.luck)gems.push({x:e.x+rand(-12,12),y:e.y+rand(-12,12),r:5,xp:0,coin:Math.max(1,Math.round(e.coin*player.coinMult*.6)),color:'#ffca66',life:24});
  addParticle(e.x,e.y,e.color,e.type==='boss'?35:9,e.type==='boss'?230:130);floatText(e.x,e.y-8,'+'+gainCoin,'#ffcb71');
 }
}
function collectGem(g){
 if(g.xp){xp+=g.xp;while(xp>=xpNeed){xp-=xpNeed;level++;xpNeed=Math.floor(xpNeed*1.25+8);player.maxHp+=3;player.hp=Math.min(player.maxHp,player.hp+8);player.damage*=1.03;floatText(player.x,player.y-28,'POZIOM '+level+'!','#a6f5c9');sfx('level');addParticle(player.x,player.y,'#9ae6cb',18,180);toast(`POZIOM ${level} · +3 MAKS. ŻYCIA · +3% OBRAŻEŃ`)}}
 if(g.coin){coins+=g.coin;runCoins+=g.coin}
}
function useAbility(){
 if(scene!=='playing'||!player)return;
 if(player.abilityCd>0){sfx('deny');toast(`Fala Korony gotowa za ${Math.ceil(player.abilityCd)} s.`);return}
 const R=236;player.abilityCd=player.abilityMax;player.invuln=Math.max(player.invuln,.55);
 const dmg=(55+level*9)*player.damage*player.abilityPower;
 for(const e of [...enemies]){if(dist2(player,e)<R*R){e.slowT=Math.max(e.slowT||0,1.6);damageEnemy(e,dmg,130)}}
 for(let i=enemyShots.length-1;i>=0;i--)if(dist2(player,enemyShots[i])<R*R)enemyShots.splice(i,1);
 const heal=Math.round(player.maxHp*.10);player.hp=Math.min(player.maxHp,player.hp+heal);
 shockwaves.push({x:player.x,y:player.y,r:18,max:R,life:.5,maxLife:.5});
 addParticle(player.x,player.y,'#ffd982',34,280);addParticle(player.x,player.y,'#9ae6cb',18,190);
 floatText(player.x,player.y-34,'FALA KORONY!','#ffe59b');sfx('ability');shake=Math.max(shake,14);updateHud();
}
function clearWave(){
 for(const g of [...gems])collectGem(g);
 gems=[];shopBonus=Math.ceil((14+wave*3)*player.coinMult);coins+=shopBonus;runCoins+=shopBonus;
 enemyShots=[];shots=[];particles=[];floats=[];shake=0;updateHud();showShop();
}

/* ---------- PAUZA / WYNIK / WYCOFANIE ---------- */
function togglePause(){
 if(scene==='playing'){scene='paused';$('pause').style.display='flex';syncOverlayClass();setMobileControls(false);keys.clear();stickMove.x=0;stickMove.y=0}
 else if(scene==='paused'){$('pause').style.display='none';scene='playing';last=performance.now();syncOverlayClass();setMobileControls(isTouchUI())}
}
function returnToMenu(saveCoins=true){
 if(player&&saveCoins){save.coins=Math.max(0,coins);saveNow()}
 player=null;scene='menu';keys.clear();hideOverlays();$('topbar').style.display='none';$('hudbottom').style.display='none';$('mobile-controls').style.display='none';showOverlay('menu');updateMenu();
}
function retreatRun(){
 if(!player||scene!=='paused')return;
 const earned=runCoins,cleared=wave-1;
 save.coins=Math.max(0,coins);save.totalKills+=kills;save.playTime+=gameTime;save.games++;save.best=Math.max(save.best,cleared);
 if(cleared>=4&&!save.unlocks.includes(1))save.unlocks.push(1);
 if(cleared>=7&&!save.unlocks.includes(2))save.unlocks.push(2);
 saveNow();returnToMenu(false);toast(`Wycofano się · ◈ ${fmt(earned)} w skarbcu`);
}
function finishRun(win){
 if(!player)return;
 let bonus=0;
 if(win){bonus=Math.ceil(100*player.coinMult);coins+=bonus;runCoins+=bonus}
 const reached=win?MAX_WAVE:wave,newly=[],prevBest=save.best,newRecord=reached>prevBest;
 save.coins=Math.max(0,coins);save.best=Math.max(save.best,reached);save.games++;save.totalKills+=kills;save.playTime+=gameTime;if(win)save.wins++;
 const addUnlock=i=>{if(!save.unlocks.includes(i)){save.unlocks.push(i);newly.push(heroes[i].name)}};
 if(reached>=4)addUnlock(1);if(reached>=7)addUnlock(2);if(win){addUnlock(1);addUnlock(2)}
 saveNow();
 scene='result';$('topbar').style.display='none';$('hudbottom').style.display='none';$('mobile-controls').style.display='none';showOverlay('result');
 $('resultIcon').textContent=win?'👑':'💔';
 $('resultKicker').textContent=win?'KORONA PRZETRWAŁA':'TWIERDZA ZAPAMIĘTA';
 $('resultTitle').textContent=win?'ZWYCIĘSTWO':'UPADEK';
 $('resultCopy').textContent=win?'Przetrwałeś dziesięć nocy. Królestwo znów należy do ciebie, a łupy bezpiecznie spoczywają w skarbcu.':`Horda zdobyła arenę, ale każda wyprawa czyni cię silniejszym. Zebrane dukaty (◈ ${fmt(runCoins)}) trafiły do skarbca.`;
 $('resultStats').innerHTML=`<div>FALE<b>${win?MAX_WAVE:wave} / ${MAX_WAVE}</b></div><div>POKONANI WROGOWIE<b>${fmt(kills)}</b></div><div>ZDOBYTE DUKATY<b>+${fmt(runCoins)}</b></div><div>CZAS<b>${fmtTime(gameTime)}</b></div>`;
 const notes=[];if(win)notes.push(`Premia za zwycięstwo: +◈ ${fmt(bonus)}`);if(newRecord)notes.push(`Nowy rekord: fala ${reached}!`);if(newly.length)notes.push(`Nowy bohater: ${newly.join(', ')}!`);
 $('resultNote').textContent=notes.join(' · ');
}
/* ---------- STEROWANIE ---------- */
function setupStick(el,type){
 const nub=el.querySelector('.nub');let activeId=null;
 const moveStick=e=>{
  if(activeId!==e.pointerId)return;
  const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,max=38,len=Math.hypot(dx,dy)||1,m=Math.min(1,max/len);
  nub.style.transform=`translate(${dx*m}px,${dy*m}px)`;
  if(type==='move'){stickMove.x=dx*m/max;stickMove.y=dy*m/max}
  else{aim.x=e.clientX;aim.y=e.clientY;aim.active=true;manualAim=true}
 };
 el.addEventListener('pointerdown',e=>{e.preventDefault();activeId=e.pointerId;try{el.setPointerCapture(activeId)}catch{};moveStick(e)});
 el.addEventListener('pointermove',moveStick);
 const end=e=>{if(e.pointerId!==activeId)return;activeId=null;nub.style.transform='';if(type==='move'){stickMove.x=0;stickMove.y=0}else{aim.active=false;manualAim=false}};
 el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
}
setupStick($('moveStick'),'move');setupStick($('aimStick'),'aim');

addEventListener('keydown',e=>{
 const k=e.key.toLowerCase(),tag=(e.target&&e.target.tagName)||'',interactive=['BUTTON','INPUT','SELECT','TEXTAREA','A'].includes(tag);
 if(['arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();
 if(k===' '){
  if((scene==='playing'||scene==='paused')&&!interactive){e.preventDefault();togglePause()}
  return;
 }
 if(k==='escape'){if(scene==='playing')togglePause();else if(scene==='meta')closeMeta();return}
 if(k==='e'||k==='q'){if(scene==='playing')useAbility();return}
 if(k==='enter'){if(scene==='menu'&&!interactive&&$('menu').style.display!=='none'){e.preventDefault();startRun()}return}
 if(scene==='playing'&&['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k))keys.add(k);
});
addEventListener('keyup',e=>{keys.delete(e.key.toLowerCase())});
addEventListener('blur',()=>{keys.clear();stickMove.x=0;stickMove.y=0;aim.active=false;manualAim=false});

canvas.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){aim.x=e.clientX;aim.y=e.clientY}});
canvas.addEventListener('pointerdown',e=>{if(scene==='playing'&&e.pointerType==='mouse'){e.preventDefault();aim.x=e.clientX;aim.y=e.clientY;aim.active=true;manualAim=true}});
addEventListener('pointerup',e=>{if(e.pointerType==='mouse'){aim.active=false;manualAim=false}});
canvas.addEventListener('pointercancel',()=>{aim.active=false;manualAim=false});
canvas.addEventListener('contextmenu',e=>e.preventDefault());

function toggleMute(){save.muted=!save.muted;saveNow();initAudio();applyAudioGain();updateSoundButtons();if(!save.muted)sfx('buy')}
$('soundBtn').onclick=toggleMute;$('muteBtn').onclick=toggleMute;$('pauseMuteBtn').onclick=toggleMute;
$('startBtn').onclick=startRun;
$('openMetaBtn').onclick=openMeta;$('metaBackBtn').onclick=closeMeta;$('metaCloseBtn').onclick=closeMeta;
$('pauseBtn').onclick=togglePause;$('resumeBtn').onclick=togglePause;$('quitBtn').onclick=retreatRun;
$('abilityBtn').onclick=()=>{if(scene==='playing')useAbility()};
$('rerollBtn').onclick=rerollShop;
$('returnBtn').onclick=()=>returnToMenu(false);
$('resultMetaBtn').onclick=()=>{player=null;openMeta()};
document.querySelectorAll('[data-quality]').forEach(b=>b.onclick=()=>{save.quality=b.dataset.quality;saveNow();updateMenu()});
$('nextWave').onclick=()=>{
 if(scene!=='shop')return;
 if(wave>=MAX_WAVE){finishRun(true);return}
 wave++;waveTime=0;waveDuration=wave>=8?40:35;spawnClock=.45;bossAlive=false;bossSpawned=false;
 scene='playing';hideOverlays();$('topbar').style.display='flex';$('hudbottom').style.display='flex';setMobileControls(isTouchUI());
 player.invuln=Math.max(player.invuln,.8);last=performance.now();updateHud();waveBanner(wave);
};

/* ---------- AKTUALIZACJA ---------- */
function update(dt){
 if(!player||scene!=='playing')return;
 gameTime+=dt;waveTime+=dt;
 player.invuln=Math.max(0,player.invuln-dt);player.abilityCd=Math.max(0,player.abilityCd-dt);
 if(player.regen>0)player.hp=Math.min(player.maxHp,player.hp+player.regen*dt);
 if(player.shieldMax>0){player.shieldDelay=Math.max(0,player.shieldDelay-dt);if(player.shieldDelay<=0&&player.shield<player.shieldMax)player.shield=Math.min(player.shieldMax,player.shield+7*dt)}

 let mx=stickMove.x,my=stickMove.y;
 const kx=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0);
 const ky=(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0);
 if(kx||ky){mx=kx;my=ky}
 const ml=Math.hypot(mx,my);if(ml>1){mx/=ml;my/=ml}
 const padX=Math.min(36,W*.08),padTop=Math.min(76,H*.1),padBottom=Math.min(80,H*.1);
 player.x=clamp(player.x+mx*player.speed*dt,padX,W-padX);player.y=clamp(player.y+my*player.speed*dt,padTop,H-padBottom);

 spawnClock-=dt;
 const maxEnemies=quality==='LOW'?55:quality==='HIGH'?115:82;
 if(waveTime<Math.min(waveDuration,34)&&spawnClock<=0&&enemies.length<maxEnemies){spawnEnemy(chooseEnemy());spawnClock=Math.max(.22,.96-wave*.055)*rand(.7,1.25)}
 if((wave===5||wave===MAX_WAVE)&&!bossSpawned&&waveTime>1.5){bossSpawned=true;spawnEnemy('boss');if(wave===MAX_WAVE){const b=enemies[enemies.length-1];b.hp*=1.5;b.maxHp=b.hp;b.damage*=1.25}}

 for(const w of weapons){
  const d=weaponDefs[w.id];w.cd-=dt;
  if(d.kind==='orb'){
   w.angle=(w.angle||0)+dt*(2.5+(w.level-1)*.15);
   const count=orbCount(w),rad=orbRadius(w);
   for(let i=0;i<count;i++){
    const a=w.angle+i*Math.PI*2/count,ox=player.x+Math.cos(a)*rad,oy=player.y+Math.sin(a)*rad;
    for(const e of [...enemies])if(enemies.includes(e)&&dist2({x:ox,y:oy},e)<(e.r+10)**2&&(!e.orbCd||e.orbCd<gameTime)){damageEnemy(e,weaponBaseDamage(w)*dt*28,0);if(enemies.includes(e))e.orbCd=gameTime+.3}
   }
   continue;
  }
  if(w.cd<=0&&enemies.length){
   const range=projectileRange(w);let target=null;
   if(manualAim&&aim.active){
    const an=Math.atan2(aim.y-player.y,aim.x-player.x);let score=Infinity;
    for(const e of enemies){const dx=e.x-player.x,dy=e.y-player.y,dd=Math.hypot(dx,dy),ea=Math.atan2(dy,dx),off=Math.abs(Math.atan2(Math.sin(ea-an),Math.cos(ea-an)));if(dd<range&&off<.24+e.r/Math.max(dd,1)&&dd+off*220<score){target=e;score=dd+off*220}}
   }else target=nearest(range);
   if(target){shoot(w,target);w.cd=d.rate/player.attackRate*(1-(w.level-1)*.055)}
  }
 }

 for(let i=shots.length-1;i>=0;i--){
  const s=shots[i];s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;let hit=false;
  for(let j=enemies.length-1;j>=0;j--){
   const e=enemies[j];if(dist2(s,e)<(s.r+e.r)**2){
    if(s.blast){
     addParticle(s.x,s.y,s.color,22,210);shake=Math.max(shake,5);
     for(const t of [...enemies])if(dist2(s,t)<s.blast*s.blast)damageEnemy(t,s.damage*(1-Math.sqrt(dist2(s,t))/s.blast*.45),25);
     hit=true;break;
    }else{
     damageEnemy(e,s.damage,6);addParticle(s.x,s.y,s.color,3,80);
     if(s.pierce>0)s.pierce--;else{hit=true;break}
    }
   }
  }
  if(hit||s.life<=0||s.x<-30||s.y<-30||s.x>W+30||s.y>H+30)shots.splice(i,1);
 }

 for(let i=enemyShots.length-1;i>=0;i--){
  const s=enemyShots[i];s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;
  if(dist2(s,player)<(s.r+player.r)**2){enemyShots.splice(i,1);if(hurtPlayer(s.damage))return;continue}
  if(s.life<=0||s.x<0||s.y<0||s.x>W||s.y>H)enemyShots.splice(i,1);
 }

 for(let i=enemies.length-1;i>=0;i--){
  const e=enemies[i];if(!e||!enemies.includes(e))continue;
  e.flash=Math.max(0,e.flash-dt);
  if(e.burn>0){e.burn-=dt;if(e.burnDps>0)damageEnemy(e,e.burnDps*dt,0);if(!enemies.includes(e))continue;if(e.burn<=0)e.burnDps=0}
  e.attack-=dt;e.touchCd=(e.touchCd||0)-dt;e.slowT=Math.max(0,e.slowT||0);
  if(e.knock>0){e.x+=e.kx*e.knock*dt;e.y+=e.ky*e.knock*dt;e.knock=Math.max(0,e.knock-240*dt)}
  const dx=player.x-e.x,dy=player.y-e.y,dd=Math.hypot(dx,dy)||1;let vx=dx/dd,vy=dy/dd;
  if(e.kind==='ranged'){
   if(dd<210){vx*=-.7;vy*=-.7}else if(dd<300){vx=-dy/dd*.6;vy=dx/dd*.6}
   if(e.attack<=0&&dd<440){const a=Math.atan2(dy,dx),sp=220;enemyShots.push({x:e.x,y:e.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:5,damage:e.damage,life:2,color:e.color});e.attack=rand(1.35,2.1)}
  }else if(e.kind==='boss'&&e.attack<=0&&dd<500){
   for(let k=0;k<12;k++){const a=k*Math.PI/6+gameTime*.25;enemyShots.push({x:e.x,y:e.y,vx:Math.cos(a)*185,vy:Math.sin(a)*185,r:6,damage:e.damage*.72,life:2.6,color:e.color})}
   e.attack=1.65;addParticle(e.x,e.y,e.color,12,120);
  }else if(e.kind==='elite'&&e.attack<=0&&dd<360){
   const a=Math.atan2(dy,dx);for(let k=-1;k<=1;k++)enemyShots.push({x:e.x,y:e.y,vx:Math.cos(a+k*.2)*205,vy:Math.sin(a+k*.2)*205,r:5,damage:e.damage*.55,life:2,color:e.color});e.attack=1.8;
  }
  if(e.kind==='wisp'){e.phase+=dt*3;vx+=Math.sin(e.phase)*.55;vy+=Math.cos(e.phase*.8)*.55}
  const slowMul=e.slowT>0?.45:1;
  e.x+=vx*e.speed*slowMul*dt;e.y+=vy*e.speed*slowMul*dt;
  if(dist2(e,player)<(e.r+player.r+2)**2&&e.touchCd<=0){
   e.touchCd=e.kind==='boss'?.65:.85;
   if(hurtPlayer(e.damage))return;
   if(e.kind==='bomber'&&enemies.includes(e)){addParticle(e.x,e.y,e.color,22,210);sfx('explosion');shake=Math.max(shake,6);enemies.splice(enemies.indexOf(e),1)}
  }
 }

 for(let i=gems.length-1;i>=0;i--){
  const g=gems[i];g.life-=dt;let d=Math.hypot(g.x-player.x,g.y-player.y);
  if(d<115*player.pickup){const t=1-Math.exp(-dt*5.5);g.x+=(player.x-g.x)*t;g.y+=(player.y-g.y)*t;d=Math.hypot(g.x-player.x,g.y-player.y)}
  if(d<player.r+g.r+5){collectGem(g);gems.splice(i,1)}else if(g.life<=0)gems.splice(i,1);
 }
 for(let i=shockwaves.length-1;i>=0;i--){shockwaves[i].life-=dt;if(shockwaves[i].life<=0)shockwaves.splice(i,1)}
 for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.96;p.vy*=.96;p.life-=dt;if(p.life<=0)particles.splice(i,1)}
 for(let i=floats.length-1;i>=0;i--){floats[i].y-=24*dt;floats[i].life-=dt;if(floats[i].life<=0)floats.splice(i,1)}

 if(waveTime>=waveDuration){spawnClock=999;if(enemies.length===0){clearWave();return}}
 updateHud();
}
/* ---------- RYSOWANIE ---------- */
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
function draw(){
 ctx.setTransform(dpr,0,0,dpr,0,0);
 ctx.fillStyle='#11151d';ctx.fillRect(0,0,W,H);
 const bg=ctx.createRadialGradient(W*.5,H*.45,30,W*.5,H*.45,Math.max(W,H)*.75);bg.addColorStop(0,'#1c252b');bg.addColorStop(1,'#10131c');
 ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 const pad=18;rr(pad,pad,W-pad*2,H-pad*2,24);ctx.fillStyle='#1b2428';ctx.fill();
 ctx.save();rr(pad,pad,W-pad*2,H-pad*2,24);ctx.clip();
 if(shake>0)ctx.translate(rand(-1,1)*shake*.55,rand(-1,1)*shake*.55);

 ctx.fillStyle='#ffffff';ctx.globalAlpha=.035;const grid=quality==='LOW'?90:quality==='HIGH'?42:48;
 for(let x=36;x<W;x+=grid)for(let y=36;y<H;y+=grid){ctx.beginPath();ctx.arc(x,y,1,0,Math.PI*2);ctx.fill()}
 ctx.globalAlpha=1;
 ctx.strokeStyle='#d5c2930d';ctx.lineWidth=1;ctx.beginPath();ctx.arc(W/2,H/2,Math.min(W,H)*.29,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(W/2,H/2,Math.min(W,H)*.3,0,Math.PI*2);ctx.stroke();
 ctx.save();ctx.translate(W/2,H/2);ctx.rotate(performance.now()/52000);ctx.strokeStyle='#ffca660f';ctx.lineWidth=20;ctx.setLineDash([3,19]);ctx.beginPath();ctx.arc(0,0,Math.min(W,H)*.22,0,Math.PI*2);ctx.stroke();ctx.restore();

 if(player&&scene!=='menu'&&scene!=='meta'){
  for(const g of gems){
   const pulse=1+Math.sin(gameTime*6+g.x)*.18;ctx.save();ctx.translate(g.x,g.y);ctx.rotate(Math.PI/4);ctx.shadowBlur=14;ctx.shadowColor=g.color;ctx.fillStyle=g.color;ctx.fillRect(-g.r*pulse/2,-g.r*pulse/2,g.r*pulse,g.r*pulse);ctx.restore();
  }
  for(const s of shots){
   ctx.strokeStyle=s.color;ctx.lineWidth=s.r*1.25;ctx.globalAlpha=.35;ctx.beginPath();ctx.moveTo(s.x-s.vx*.035,s.y-s.vy*.035);ctx.lineTo(s.x,s.y);ctx.stroke();ctx.globalAlpha=1;
   ctx.fillStyle=s.color;ctx.shadowBlur=10;ctx.shadowColor=s.color;ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
  }
  for(const s of enemyShots){
   ctx.fillStyle=s.color;ctx.shadowBlur=8;ctx.shadowColor=s.color;ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
  }
  for(const e of enemies){
   ctx.save();ctx.translate(e.x,e.y);ctx.shadowBlur=e.type==='elite'||e.type==='boss'?18:9;ctx.shadowColor=e.color;
   const r=e.r;ctx.fillStyle=e.flash>0?'#fff':e.color;
   if(e.kind==='wisp'){
    ctx.globalAlpha=.85;ctx.beginPath();ctx.ellipse(0,0,r*.78,r*1.05,Math.sin(gameTime*4+e.phase)*.18,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#d8ffff';ctx.beginPath();ctx.arc(-3,-2,2,0,Math.PI*2);ctx.arc(4,-2,2,0,Math.PI*2);ctx.fill();
   }else if(e.kind==='ranged'){
    ctx.rotate(Math.PI/4);rr(-r*.72,-r*.72,r*1.44,r*1.44,4);ctx.fill();ctx.rotate(-Math.PI/4);
    ctx.fillStyle='#fff9';ctx.beginPath();ctx.arc(-3,-2,2,0,Math.PI*2);ctx.arc(4,-2,2,0,Math.PI*2);ctx.fill();
   }else if(e.type==='boss'){
    ctx.rotate(gameTime*.35);for(let k=0;k<8;k++){ctx.rotate(Math.PI/4);ctx.fillRect(-r*.22,-r*1.18,r*.44,r*.45)}
    ctx.beginPath();ctx.arc(0,0,r*.84,0,Math.PI*2);ctx.fill();ctx.fillStyle='#321b35';ctx.beginPath();ctx.arc(0,0,r*.43,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#ffe0a6';ctx.beginPath();ctx.arc(-7,-3,3,0,Math.PI*2);ctx.arc(7,-3,3,0,Math.PI*2);ctx.fill();
   }else if(e.kind==='bomber'){
    ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(r,r*.8);ctx.lineTo(-r,r*.8);ctx.closePath();ctx.fill();ctx.fillStyle='#ffe0a0';ctx.beginPath();ctx.arc(0,0,3,0,Math.PI*2);ctx.fill();
   }else{
    ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();ctx.fillStyle='#341e36';ctx.beginPath();ctx.arc(-r*.28,-r*.12,2.1,0,Math.PI*2);ctx.arc(r*.28,-r*.12,2.1,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(-r*.5,-r-3,r,2);
   }
   ctx.restore();
   if(e.slowT>0){ctx.strokeStyle='#9ae6cb99';ctx.lineWidth=2;ctx.beginPath();ctx.arc(e.x,e.y,e.r+5,0,Math.PI*2);ctx.stroke()}
   if(e.burn>0){ctx.fillStyle='#ffad5c';ctx.globalAlpha=.6+.4*Math.sin(gameTime*20+e.phase);ctx.beginPath();ctx.arc(e.x+Math.sin(e.phase)*e.r*.5,e.y-e.r-6,2.3,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1}
   if(e.hp<e.maxHp){ctx.fillStyle='#0009';ctx.fillRect(e.x-e.r,e.y-e.r-8,e.r*2,3);ctx.fillStyle=e.type==='boss'?'#ff8b89':'#9ae6cb';ctx.fillRect(e.x-e.r,e.y-e.r-8,e.r*2*clamp(e.hp/e.maxHp,0,1),3)}
  }
  if(player){
   const h=heroes[heroIdx],blink=player.invuln>0&&Math.floor(gameTime*22)%2===0;
   ctx.save();ctx.translate(player.x,player.y);ctx.rotate(Math.sin(gameTime*9)*.035);ctx.shadowBlur=20;ctx.shadowColor=h.color+'88';
   ctx.fillStyle='#20262e';ctx.beginPath();ctx.ellipse(0,7,12,8,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle=h.color;ctx.beginPath();ctx.ellipse(0,2,11,13,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#f1c99a';ctx.beginPath();ctx.arc(0,-8,8,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#f8d472';ctx.beginPath();ctx.moveTo(-7,-14);ctx.lineTo(-6,-21);ctx.lineTo(-1,-17);ctx.lineTo(3,-23);ctx.lineTo(5,-16);ctx.lineTo(8,-13);ctx.closePath();ctx.fill();
   ctx.fillStyle='#27212a';ctx.beginPath();ctx.arc(-3,-9,1,0,Math.PI*2);ctx.arc(3,-9,1,0,Math.PI*2);ctx.fill();
   if(player.shield>0){ctx.shadowBlur=0;ctx.strokeStyle='#8ad6ffcc';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,21,0,Math.PI*2);ctx.stroke()}
   ctx.restore();
   if(blink){ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(player.x,player.y,17,0,Math.PI*2);ctx.stroke()}
   for(const w of weapons){
    if(weaponDefs[w.id].kind==='orb'){
     const count=orbCount(w),rad=orbRadius(w),col=weaponDefs[w.id].color;
     for(let i=0;i<count;i++){const a=(w.angle||0)+i*Math.PI*2/count,ox=player.x+Math.cos(a)*rad,oy=player.y+Math.sin(a)*rad;ctx.fillStyle=col;ctx.shadowBlur=14;ctx.shadowColor=col;ctx.beginPath();ctx.arc(ox,oy,w.level>=MAX_WLVL?7.5:6,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0}
    }
   }
  }
  for(const s of shockwaves){
   const t=1-s.life/s.maxLife,r=s.r+(s.max-s.r)*(1-Math.pow(1-t,2)),a=clamp(s.life/s.maxLife,0,1);
   ctx.globalAlpha=a*.9;ctx.strokeStyle='#ffd982';ctx.lineWidth=5*a+1;ctx.beginPath();ctx.arc(s.x,s.y,r,0,Math.PI*2);ctx.stroke();
   ctx.strokeStyle='#9ae6cb';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(s.x,s.y,r*.86,0,Math.PI*2);ctx.stroke();
  }
  ctx.globalAlpha=1;
  for(const p of particles){ctx.globalAlpha=clamp(p.life/(p.max||.5),0,1);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill()}
  ctx.globalAlpha=1;
  for(const f of floats){ctx.globalAlpha=clamp(f.life*1.5,0,1);ctx.fillStyle=f.color;ctx.font='700 12px Outfit,sans-serif';ctx.textAlign='center';ctx.fillText(f.text,f.x,f.y)}
  ctx.globalAlpha=1;
 }
 ctx.restore();

 rr(pad,pad,W-pad*2,H-pad*2,24);ctx.strokeStyle='#d9c89626';ctx.lineWidth=2;ctx.stroke();
 ctx.strokeStyle='#ffffff0b';ctx.lineWidth=1;rr(pad+5,pad+5,W-(pad+5)*2,H-(pad+5)*2,20);ctx.stroke();

 if(scene==='menu'||scene==='meta'){
  const t=performance.now()/1000;ctx.globalAlpha=.11;
  for(let i=0;i<5;i++){const x=W*.7+Math.sin(t*.3+i*8)*W*.12,y=H*.4+Math.cos(t*.25+i*5)*H*.2;ctx.strokeStyle=['#9ae6cb','#ffca66','#cb8bff'][i%3];ctx.lineWidth=1;ctx.beginPath();ctx.arc(x,y,28+i*8,0,Math.PI*2);ctx.stroke()}
  ctx.globalAlpha=1;
 }
}

/* ---------- PĘTLA GRY ---------- */
function frame(now){
 const dt=Math.min(.04,(now-last)/1000||0);last=now;
 if(scene==='playing')update(dt);
 musicTick();
 if(shake>0)shake=Math.max(0,shake-dt*34);
 const hf=$('hurtFlash');
 if(hurtFlash>0){hurtFlash=Math.max(0,hurtFlash-dt*1.9);hf.style.opacity=hurtFlash.toFixed(2)}
 else if(hf.style.opacity!=='0')hf.style.opacity='0';
 draw();requestAnimationFrame(frame);
}

/* ---------- START ---------- */
syncOverlayClass();updateMenu();last=performance.now();requestAnimationFrame(frame);

if(new URLSearchParams(location.search).has('debug')){
 window.__RS__={
  state:()=>({scene,wave,waveTime,waveDuration,level,xp,xpNeed,coins,kills,runCoins,enemyCount:enemies.length,enemyShots:enemyShots.length,weapons:weapons.map(w=>({id:w.id,level:w.level})),offers:shopOffers.map(c=>({key:c.key,type:c.type,id:c.id,weaponId:c.weaponId,name:c.name,rarity:c.rarity,price:c.price})),shopBonus,shopBought:{...shopBought},bossAlive,save:JSON.parse(JSON.stringify(save)),player:player?{...player}:null}),
  startRun,finishRun,showShop,clearWave,useAbility,buyOffer,rerollShop,retreatRun,openMeta,closeMeta,returnToMenu,
  addCoins:n=>{coins+=n;runCoins+=n;updateHud()},
  setWave:(w,t=0)=>{wave=w;waveTime=t;bossAlive=false;bossSpawned=false;updateHud()},
  setTime:t=>{waveTime=t;updateHud()},
  hurt:n=>hurtPlayer(n),
  killAll:()=>{for(const e of [...enemies])damageEnemy(e,1e9,0)},
  goToShop:()=>{enemies=[];enemyShots=[];waveTime=waveDuration;clearWave()},
  togglePause,nextWave:()=>$('nextWave').click()
 };
}
})();
