/* =============== НАСТРОЙКИ ТЕМПА =============== */
const PACE={
  codeLine:130,   // пауза между строками псевдокода в boot (мс)
  termType:60,    // печать строк терминала (мс/символ)
  progress:60,    // шаг прогресс-бара (мс)
  headType:100,   // печать заголовков секций (мс/символ)
  lineStep:200,   // пауза между строками содержимого блока (мс)
  blockGap:450,   // пауза между блоками при проявке (мс)
  fadeBack:60     // шаг обратного гашения блоков при выходе (мс)
};
/* ============================================================ */

const page=document.getElementById('page'),
      boot=document.getElementById('boot'),
      bootCode=document.getElementById('bootCode'),
      bootTerm=document.getElementById('bootTerm'),
      bootBtns=document.getElementById('bootBtns'),
      skipBtn=document.getElementById('skipBtn'),
      drawer=document.getElementById('drawer'),
      backdrop=document.getElementById('backdrop'),
      menuBtn=document.getElementById('menuBtn'),
      themeBtn=document.getElementById('themeBtn'),
      drawerThemeBtn=document.getElementById('drawerThemeBtn');

const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const delay=ms=>new Promise(r=>setTimeout(r,ms));
let revealing=false,skipReveal=false;
const lock=on=>{document.body.style.overflow=on?'hidden':''};
const secCards=[...document.querySelectorAll('main section .card')];
const RV_SEL='p,li,h3.sub,.chips,.fact,.stat,.photo,.salary';

/* ---------- Слайдер ---------- */
/*
const sliderTrack=document.getElementById('sliderTrack');
const slides=[...sliderTrack.children];
const totalSlides=slides.length;
let currentIndex=0;

function getSlidesPerView(){
  if(window.innerWidth<=760)return 1;
  if(window.innerWidth<=1024)return 2;
  return 3;
}

function updateSlider(){
  // Получаем реальную ширину одного слайда
  const slideWidth=slides[0].getBoundingClientRect().width;
  // Получаем gap из CSS
  const gap=parseFloat(getComputedStyle(sliderTrack).gap)||0;
  // Смещение = (ширина слайда + gap) × индекс
  const offset=-currentIndex*(slideWidth+gap);
  sliderTrack.style.transform=`translateX(${offset}px)`;
}

document.getElementById('nextBtn').addEventListener('click',()=>{
  const slidesPerView=getSlidesPerView();
  const maxIndex=totalSlides-slidesPerView;
  currentIndex=(currentIndex+1)%(maxIndex+1);
  updateSlider();
});

document.getElementById('prevBtn').addEventListener('click',()=>{
  const slidesPerView=getSlidesPerView();
  const maxIndex=totalSlides-slidesPerView;
  currentIndex=(currentIndex-1+maxIndex+1)%(maxIndex+1);
  updateSlider();
});

window.addEventListener('resize',updateSlider);
updateSlider();
*/
/* ---------- Drawer ---------- */
const openD=()=>{drawer.classList.add('open');backdrop.classList.add('show')};
const closeD=()=>{drawer.classList.remove('open');backdrop.classList.remove('show')};
menuBtn.addEventListener('click',()=>drawer.classList.contains('open')?closeD():openD());
backdrop.addEventListener('click',closeD);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeD();if(revealing)skipReveal=true}});

/* ---------- Вспышка после остановки прокрутки ---------- */
function flashCard(card){
  card.classList.remove('flash');void card.offsetWidth;card.classList.add('flash');
  setTimeout(()=>card.classList.remove('flash'),1000);
}
document.querySelectorAll('.drawer a').forEach(a=>{
  a.addEventListener('click',e=>{
    e.preventDefault();
    const sec=document.querySelector(a.getAttribute('href'));
    const card=sec.querySelector('.card')||sec;
    closeD();
    if(reduced){sec.scrollIntoView();flashCard(card);return}
    sec.scrollIntoView({behavior:'smooth',block:'start'});
    let last=window.scrollY,stable=0;const t0=performance.now();
    (function check(){
      const y=window.scrollY;
      if(Math.abs(y-last)<1)stable++;else{stable=0;last=y}
      if(stable>=4||performance.now()-t0>2600)flashCard(card);
      else requestAnimationFrame(check);
    })();
  });
});

/* ---------- CRT ---------- */
function pageOff(cb){if(reduced){cb();return}page.classList.add('crt-off');setTimeout(cb,500)}
function pageOn(){page.classList.remove('crt-off');if(reduced)return;page.classList.add('crt-on');setTimeout(()=>page.classList.remove('crt-on'),750)}

/* ---------- Boot ---------- */
const CODE_LINES=[
'> INIT MODULE: CV.re$ume :: v2.077',
'> load kernel.netos ............... [OK]',
'> mount /dev/memory ............... [OK]',
'> link frost_side@netcity ......... [OK]',
'> decrypt profile.dat ............. [OK]'
];
async function typeTerm(text,keepCursor=true){
  bootTerm.querySelectorAll('.cursor').forEach(d=>d.classList.remove('cursor'));
  const div=document.createElement('div');div.className='cursor';bootTerm.appendChild(div);
  for(const ch of text){div.textContent+=ch;await delay(PACE.termType)}
  if(!keepCursor)div.classList.remove('cursor');
  await delay(200);return div;
}
async function showBoot(){
  boot.hidden=false;boot.classList.add('on');
  bootCode.textContent='';bootTerm.innerHTML='';bootBtns.hidden=true;
  for(const l of CODE_LINES){bootCode.textContent+=l+'\n';await delay(PACE.codeLine)}
  await delay(250);
  await typeTerm('Соединение с базами NetOS и Net City установлено...');
  const pdiv=await typeTerm('Собираю информацию...',false);
  const bar=document.createElement('span');bar.className='pbar';bar.innerHTML='<i></i>';
  const pct=document.createElement('span');pct.className='pct';pct.textContent=' 0%';
  pdiv.appendChild(bar);pdiv.appendChild(pct);
  for(let p=0;p<=100;p+=4){bar.firstElementChild.style.width=p+'%';pct.textContent=' '+p+'%';await delay(PACE.progress)}
  await typeTerm('Готово.');
  await typeTerm('Готовы продолжить?');
  bootBtns.hidden=false;
}
document.getElementById('btnGo').addEventListener('click',async()=>{
  bootBtns.hidden=true;
  await typeTerm('> run render(interface=cyber, mode=positive)');
  await typeTerm('> load blocks[11] ........... [OK]');
  await typeTerm('> typewriter.enabled = true');
  await typeTerm('> welcome, operator frost_side_');
  await delay(350);
  boot.classList.add('off');
  setTimeout(()=>{
    boot.hidden=true;boot.classList.remove('on','off');
    lock(false);
    prepareReveal();
    window.scrollTo({top:0,behavior:'auto'});
    pageOn();
    reveal();
  },480);
});
document.getElementById('btnBack').addEventListener('click',()=>{
  boot.classList.add('off');
  setTimeout(()=>{
    boot.hidden=true;boot.classList.remove('on','off');
    document.body.classList.remove('cyberpunk');
    clearRevealState();
    lock(false);pageOn();
  },480);
});

/* ---------- Переключение темы ---------- */
function toggleTheme(){
  if(document.body.classList.contains('cyberpunk')){
    exitCyber();
  }else{
    if(reduced){document.body.classList.add('cyberpunk');return}
    lock(true);
    pageOff(()=>{document.body.classList.add('cyberpunk');showBoot()});
  }
}
themeBtn.addEventListener('click',toggleTheme);
drawerThemeBtn.addEventListener('click',()=>{closeD();toggleTheme()});

async function exitCyber(){
  if(revealing)finalizeReveal();
  await fadeOutBlocks();
  pageOff(()=>{
    document.body.classList.remove('cyberpunk');
    clearRevealState();
    pageOn();
  });
}
async function fadeOutBlocks(){
  if(reduced)return;
  const rev=[...secCards].reverse();
  for(const card of rev){
    card.classList.remove('typed');
    card.querySelectorAll(RV_SEL).forEach(el=>el.classList.add('rv-hidden'));
    await delay(PACE.fadeBack);
  }
  await delay(250);
}

/* ---------- Проявление блоков ---------- */
function prepareReveal(){
  document.body.classList.add('no-trans');
  secCards.forEach(card=>{
    const t=card.querySelector('.sec-t');
    if(t){
      if(!t.dataset.full)t.dataset.full=t.textContent;
      t.textContent='';
    }
    card.classList.remove('typed');
    card.querySelectorAll(RV_SEL).forEach(el=>el.classList.add('rv-hidden'));
  });
  void document.body.offsetWidth;
  document.body.classList.remove('no-trans');
}
function clearRevealState(){
  document.body.classList.add('no-trans');
  document.querySelectorAll('.rv-hidden').forEach(el=>el.classList.remove('rv-hidden'));
  secCards.forEach(c=>{c.classList.remove('typed');
    const t=c.querySelector('.sec-t');if(t&&t.dataset.full)t.textContent=t.dataset.full});
  skipBtn.hidden=true;
  void document.body.offsetWidth;
  document.body.classList.remove('no-trans');
}
async function typeInto(el,text,speed){
  el.textContent='';
  for(const ch of text){if(skipReveal){el.textContent=text;return}el.textContent+=ch;await delay(speed)}
}
async function reveal(){
  if(reduced){clearRevealState();return}
  revealing=true;skipReveal=false;
  skipBtn.hidden=false;
  for(const card of secCards){
    if(skipReveal)break;
    const t=card.querySelector('.sec-t');
    if(t){await typeInto(t,t.dataset.full,PACE.headType);card.classList.add('typed')}
    for(const el of card.querySelectorAll('.rv-hidden')){
      if(skipReveal)break;
      el.classList.remove('rv-hidden');await delay(PACE.lineStep);
    }
    if(!skipReveal)await delay(PACE.blockGap);
  }
  finalizeReveal();
}
function finalizeReveal(){
  skipReveal=true;revealing=false;
  skipBtn.hidden=true;
  document.querySelectorAll('.rv-hidden').forEach(el=>el.classList.remove('rv-hidden'));
  secCards.forEach(c=>{const t=c.querySelector('.sec-t');if(t&&t.dataset.full)t.textContent=t.dataset.full;c.classList.add('typed')});
}
skipBtn.addEventListener('click',()=>{skipReveal=true});
document.addEventListener('pointerdown',e=>{if(revealing&&e.pointerType==='mouse')skipReveal=true});

/* ---------- Амбиентные глитчи ---------- */
const cards=[...document.querySelectorAll('.card')];
cards.forEach(c=>c.style.setProperty('--fd',(Math.random()*8).toFixed(2)+'s'));
(function ambient(){
  if(document.body.classList.contains('cyberpunk')&&!revealing){
    const c=cards[Math.floor(Math.random()*cards.length)];
    const mode=Math.random()<0.6?'glitching':'dip';
    c.classList.add(mode);
    setTimeout(()=>c.classList.remove(mode),mode==='glitching'?400:260);
  }
  setTimeout(ambient,3500+Math.random()*6000);
})();