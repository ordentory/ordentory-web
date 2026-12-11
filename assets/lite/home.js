// 오덴토리 회사 홈페이지: 실제 라이트 화면 확대 보기(배율·스크롤). 주문·결제·계정 코드는 없다.
const viewer = document.querySelector('#screen-modal');
const capture = document.querySelector('#screen-large');
const pictureScroll = viewer.querySelector('.screen-scroll');
const zoomButtons = [...viewer.querySelectorAll('[data-zoom]')];
const zoomAnnouncement = document.querySelector('#zoom-announcement');
let zoomLevel = '150', viewerTrigger;
function setZoom(value, preserve = true, announce = true){
  const oldWidth = capture.offsetWidth || 1240, oldHeight = capture.offsetHeight || 800;
  const x = (pictureScroll.scrollLeft + pictureScroll.clientWidth/2 - capture.offsetLeft) / oldWidth;
  const y = (pictureScroll.scrollTop + pictureScroll.clientHeight/2 - capture.offsetTop) / oldHeight;
  zoomLevel = String(value);
  const width = zoomLevel === 'fit'
    ? Math.min(1240, pictureScroll.clientWidth, pictureScroll.clientHeight*1240/800) - 1
    : Math.round(1240*Number(zoomLevel)/100);
  pictureScroll.style.setProperty('--capture-width', Math.max(1, Math.floor(width)) + 'px');
  zoomButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.zoom === zoomLevel)));
  if (preserve) {
    pictureScroll.scrollLeft = capture.offsetLeft + x*capture.offsetWidth - pictureScroll.clientWidth/2;
    pictureScroll.scrollTop = capture.offsetTop + y*capture.offsetHeight - pictureScroll.clientHeight/2;
  }
  if (announce) zoomAnnouncement.textContent = zoomLevel === 'fit' ? '화면 맞춤' : zoomLevel + '% 확대';
}
zoomButtons.forEach(b => b.addEventListener('click', () => setZoom(b.dataset.zoom)));
addEventListener('resize', () => { if (viewer.open && zoomLevel === 'fit') setZoom('fit', false, false); });
document.querySelectorAll('[data-open-capture]').forEach(button => button.addEventListener('click', () => {
  viewerTrigger = button;
  const original = document.querySelector('.product-spot img');
  capture.src = original.src; capture.alt = original.alt;
  viewer.showModal();
  pictureScroll.scrollTo({left: 0, top: 0, behavior: 'instant'});
  setZoom(innerWidth < 670 ? 'fit' : '100', false, false);
}));
viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
viewer.addEventListener('close', () => { if (viewerTrigger) viewerTrigger.focus(); });
