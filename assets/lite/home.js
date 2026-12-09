const validRoutes = new Set(['home','products','lite','development','support']);
const titles = {home:'오덴토리 | 제품 소개',products:'제품 | 오덴토리',lite:'오덴토리 라이트 | 오덴토리',development:'개발 중인 제품 | 오덴토리',support:'고객지원 | 오덴토리'};
const nav = document.querySelector('.main-nav');
const toggle = document.querySelector('.menu-toggle');
let activeRoute;
function closeMenu(){toggle.setAttribute('aria-expanded','false');nav.classList.remove('open');}
function render(moveFocus){
  const key = location.hash.slice(1);
  if (key==='main-content' && activeRoute) return;
  const route = validRoutes.has(key) ? key : 'home';
  document.querySelectorAll('[data-screen]').forEach(screen => {screen.hidden = screen.dataset.screen !== route;});
  nav.querySelectorAll('a[data-route]').forEach(link => {if(link.dataset.route===route)link.setAttribute('aria-current','page');else if(route==='lite' && link.dataset.route==='products')link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});
  document.title=titles[route];
  if(moveFocus && activeRoute!==route){window.scrollTo({top:0,behavior:'instant'});document.querySelector('[data-screen="'+route+'"] h1').focus({preventScroll:true});}
  activeRoute=route;
  closeMenu();
}
toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);});
document.addEventListener('click', event=>{
  if(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  const route=event.target.closest('a[data-route]');
  if(route && route.dataset.route===activeRoute){closeMenu();window.scrollTo({top:0,behavior:'smooth'});}
});
addEventListener('hashchange',()=>render(true));

const demoModel = [{"name": "재고 현황", "description": "최소재고를 기준으로 정상·부족·품절을 구분합니다.", "x": 0.9010000000000001, "y": 0.40700000000000003}, {"name": "입고 미리보기", "description": "입고를 확정하기 전에 48박스가 60박스로 바뀌는 것을 확인합니다.", "x": 0.589, "y": 0.7705}, {"name": "재고 실사", "description": "장부 수량과 실제 수량을 대조하고 차이의 사유를 남깁니다.", "x": 0.5005, "y": 0.527}, {"name": "기간별 사용량", "description": "선택한 기간의 사용량을 품목·부서별로 보고 엑셀로 내보냅니다.", "x": 0.586, "y": 0.379}];
const demoSlides = [...document.querySelectorAll('.demo-shot')];
const demoTabs = [...document.querySelectorAll('[data-slide]')];
const playButton = document.querySelector('.play-toggle');
const captionText = document.querySelector('#shot-description');
const demoLive = document.querySelector('#demo-live');
const viewer = document.querySelector('#screen-modal');
const capture = document.querySelector('#screen-large');
const pictureScroll = viewer.querySelector('.screen-scroll');
const zoomButtons = [...viewer.querySelectorAll('[data-zoom]')];
const zoomAnnouncement = document.querySelector('#zoom-announcement');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let shotIndex=0, playing=!reducedMotion.matches, timer, viewerTrigger, zoomLevel='150';
function showShot(index, interactive = false){
  shotIndex=index;
  demoSlides.forEach((slide,i) => {slide.classList.toggle('is-active', i===index);slide.setAttribute('aria-hidden',String(i!==index));});
  demoTabs.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
  captionText.textContent = demoModel[index].description;
  if(interactive) demoLive.textContent = demoModel[index].name + '. ' + demoModel[index].description;
}
function scheduleShots(){
  clearInterval(timer);
  playButton.textContent=playing?'일시정지':'자동 재생';
  playButton.setAttribute('aria-label',playing?'화면 자동 전환 일시정지':'화면 자동 전환 시작');
  if(playing && activeRoute==='home' && !document.hidden && !viewer.open){
    timer=setInterval(()=>showShot((shotIndex+1)%demoSlides.length),6400);
  }
}
demoTabs.forEach((button,i)=>button.addEventListener('click',()=>{playing=false;showShot(i,true);scheduleShots();}));
playButton.addEventListener('click',()=>{playing=!playing;scheduleShots();});
document.querySelectorAll('[data-jump-slide]').forEach(button=>button.addEventListener('click',()=>{
  playing=false;const num=Number(button.dataset.jumpSlide);showShot(num,true);scheduleShots();
  document.querySelector('#actual-demo').scrollIntoView({block:'center',behavior:reducedMotion.matches?'instant':'smooth'});
  demoTabs[num].focus({preventScroll:true});
}));
function setZoom(value, preserve = true, announce = true){
  const oldWidth = capture.offsetWidth || 1240;
  const oldHeight = capture.offsetHeight || 800;
  const x = (pictureScroll.scrollLeft + pictureScroll.clientWidth/2 - capture.offsetLeft) / oldWidth;
  const y = (pictureScroll.scrollTop + pictureScroll.clientHeight/2 - capture.offsetTop) / oldHeight;
  zoomLevel=String(value);
  const width = zoomLevel==='fit'
    ? Math.min(1240, pictureScroll.clientWidth, pictureScroll.clientHeight*1240/800)-1
    : Math.round(1240*Number(zoomLevel)/100);
  pictureScroll.style.setProperty('--capture-width', Math.max(1,Math.floor(width))+'px');
  zoomButtons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.zoom===zoomLevel)));
  if(preserve){
    pictureScroll.scrollLeft=capture.offsetLeft+x*capture.offsetWidth-pictureScroll.clientWidth/2;
    pictureScroll.scrollTop=capture.offsetTop+y*capture.offsetHeight-pictureScroll.clientHeight/2;
  }
  if(announce) zoomAnnouncement.textContent=zoomLevel==='fit'?'화면 맞춤':zoomLevel+'% 확대';
}
function jumpToDetail(){
  if(zoomLevel==='fit' || Number(zoomLevel)<125) setZoom('150',false);
  const detail=demoModel[shotIndex];
  pictureScroll.scrollLeft=capture.offsetLeft+detail.x*capture.offsetWidth-pictureScroll.clientWidth/2;
  pictureScroll.scrollTop=capture.offsetTop+detail.y*capture.offsetHeight-pictureScroll.clientHeight/2;
  pictureScroll.focus({preventScroll:true});
}
zoomButtons.forEach(button => button.addEventListener('click',()=>setZoom(button.dataset.zoom)));
viewer.querySelector('.screen-jump').addEventListener('click',jumpToDetail);
addEventListener('resize',()=>{if(viewer.open && zoomLevel==='fit')setZoom('fit',false,false);});
function openCapture(from){
  viewerTrigger=from;
  const original=demoSlides[shotIndex].querySelector('img');
  capture.src=original.src;capture.alt=original.alt;
  document.querySelector('#screen-title').textContent=demoModel[shotIndex].name+' — 실제 화면';
  viewer.showModal();
  pictureScroll.scrollTo({left:0,top:0,behavior:'instant'});
  setZoom(innerWidth < 670 ? '100' : '150', false, false);
  scheduleShots();
}
document.querySelector('.demo-expand').addEventListener('click',event=>openCapture(event.currentTarget));
viewer.addEventListener('close',()=>{if(viewerTrigger)viewerTrigger.focus();scheduleShots();});
addEventListener('hashchange',scheduleShots);
document.addEventListener('visibilitychange',scheduleShots);
reducedMotion.addEventListener('change',event=>{if(event.matches)playing=false;scheduleShots();});
render(false);
scheduleShots();
