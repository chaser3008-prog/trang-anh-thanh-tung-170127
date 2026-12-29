const viewer = document.querySelector('.viewer');
const enlarged = viewer.querySelector('img');
for (const link of document.querySelectorAll('.gallery a')) {
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (link.getAttribute('aria-current') !== 'true') {
      selectPhoto(photos.indexOf(link), true);
      return;
    }
    enlarged.src = link.href;
    enlarged.alt = link.querySelector('img').alt;
    viewer.showModal();
  });
}
viewer.addEventListener('click', (event) => {
  if (event.target === viewer) viewer.close();
});

const sections = [
  document.querySelector('.entrance'),
  document.querySelector('#buoi-le'),
  document.querySelector('#album'),
];
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const openInvitation = document.querySelector('#mo-thiep');
const entrance = document.querySelector('.entrance');
const introduction = document.querySelector('.cover');
const coupleHeading = document.querySelector('#ten');
let openingInvitation = false;

const backgroundMusic = document.querySelector('#nhac-nen');
if (window.WEDDING_CONFIG?.musicUrl) backgroundMusic.src = window.WEDDING_CONFIG.musicUrl;
const musicToggle = document.querySelector('.music-toggle');

function playWeddingMusic() {
  if (!backgroundMusic.hasAttribute('src')) return;
  musicToggle.hidden = false;
  backgroundMusic.play().catch(() => {
    // A new tap on the music button can retry if playback was blocked.
  });
}

backgroundMusic.addEventListener('play', () => {
  musicToggle.textContent = 'Tạm dừng nhạc nền';
});
backgroundMusic.addEventListener('pause', () => {
  musicToggle.textContent = 'Bật nhạc nền';
});
musicToggle.addEventListener('click', () => {
  if (backgroundMusic.paused) playWeddingMusic();
  else backgroundMusic.pause();
});

openInvitation.addEventListener('click', async (event) => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  playWeddingMusic();
  if (motion.matches || !entrance.animate) return;
  event.preventDefault();
  if (openingInvitation) return;
  openingInvitation = true;

  const card = entrance.querySelector('.entrance-card');
  const front = card.querySelector('.envelope-front');
  const flap = card.querySelector('.envelope-flap');
  const copy = card.querySelector('.entrance-copy');
  const animations = [];
  const gentle = 'cubic-bezier(.36, 0, .18, 1)';
  card.classList.add('unsealing');
  try {
    // Let the wax seal and folded paper settle into view before the flap opens.
    animations.push(front.animate(
      [{ opacity: 0 }, { opacity: 1, offset: .17 }, { opacity: 1, offset: .7 }, { opacity: 0 }],
      { duration: 1740, easing: 'ease-in-out', fill: 'both' },
    ));
    animations.push(copy.animate(
      [{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-5px)' }],
      { duration: 440, easing: 'ease-in-out', fill: 'forwards' },
    ));
    const opening = flap.animate(
      [{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(174deg)' }],
      { delay: 180, duration: 1180, easing: gentle, fill: 'both' },
    );
    animations.push(opening);
    await opening.finished;
    const fade = entrance.animate(
      [{ opacity: 1 }, { opacity: 0 }],
      { duration: 620, easing: 'ease-in-out', fill: 'forwards' },
    );
    animations.push(fade);
    await fade.finished;
    const reveal = introduction.animate(
      [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'translateY(0)' }],
      { duration: 850, easing: gentle, fill: 'both' },
    );
    animations.push(reveal);
    if (location.hash !== '#thiep') history.pushState(null, '', '#thiep');
    window.scrollTo({ top: entrance.offsetHeight, behavior: 'instant' });
    coupleHeading.focus({ preventScroll: true });
    fade.cancel();
    await reveal.finished;
  } finally {
    for (const animation of animations) animation.cancel();
    card.classList.remove('unsealing');
    openingInvitation = false;
  }
});

const activeLinks = new Map(
  Array.from(document.querySelectorAll('.top nav a'), (link) => [
    link.hash,
    link,
  ]),
);

if ('IntersectionObserver' in window) {
  const arrivals = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      if (!motion.matches) entry.target.classList.add('entering');
      observer.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -14% 0px' });

  for (const element of document.querySelectorAll('.events .intro, .event-grid, .album .intro, .gallery, .guest-form, .gift-box, .calendar-card, .reception-date')) {
    arrivals.observe(element);
  }

  const currentSection = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const hash = entry.target.id ? '#' + entry.target.id : '#dau';
      for (const [destination, link] of activeLinks) {
        if (destination === hash) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      }
    }
  }, { rootMargin: '-28% 0px -55% 0px' });

  for (const section of sections) currentSection.observe(section);
}

const gallery = document.querySelector('.gallery');
const photos = [...gallery.querySelectorAll('a')];
const controls = document.querySelector('.gallery-controls');
const position = controls.querySelector('.gallery-position');
const playback = controls.querySelector('.album-playback');
let selectedPhoto = 0;
let autoplay = !motion.matches;
let resumeAfter = 0;
let galleryVisible = false;
let touchStart = null;
let swiped = false;

function selectPhoto(index, manual = false) {
  selectedPhoto = (index + photos.length) % photos.length;
  if (manual) resumeAfter = Date.now() + 6000;
  for (const [photoIndex, photo] of photos.entries()) {
    let distance = (photoIndex - selectedPhoto + photos.length) % photos.length;
    if (distance > photos.length / 2) distance -= photos.length;
    photo.dataset.slot = Math.abs(distance) <= 2 ? String(distance) : 'off';
    if (distance === 0) photo.setAttribute('aria-current', 'true');
    else photo.removeAttribute('aria-current');
    photo.tabIndex = distance === 0 ? 0 : -1;
    if (Math.abs(distance) <= 2) photo.querySelector('img').loading = 'eager';
  }
  position.textContent = `${selectedPhoto + 1} / ${photos.length}`;
}

function syncPlayback() {
  playback.textContent = autoplay ? 'Ⅱ' : '▶';
  playback.setAttribute('aria-label', autoplay ? 'Tạm dừng tự chuyển ảnh' : 'Bật tự chuyển ảnh');
}

for (const button of controls.querySelectorAll('[data-album-step]')) {
  button.addEventListener('click', () => selectPhoto(selectedPhoto + Number(button.dataset.albumStep), true));
}
playback.addEventListener('click', () => {
  autoplay = !autoplay;
  resumeAfter = 0;
  syncPlayback();
});
motion.addEventListener('change', () => {
  autoplay = !motion.matches;
  syncPlayback();
});
gallery.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  selectPhoto(selectedPhoto + (event.key === 'ArrowRight' ? 1 : -1), true);
});
gallery.addEventListener('touchstart', (event) => {
  const touch = event.changedTouches[0];
  touchStart = touch && { x: touch.clientX, y: touch.clientY };
  swiped = false;
  resumeAfter = Date.now() + 6000;
}, { passive: true });
gallery.addEventListener('touchend', (event) => {
  const touch = event.changedTouches[0];
  if (!touch || !touchStart) return;
  const horizontal = touch.clientX - touchStart.x;
  const vertical = touch.clientY - touchStart.y;
  touchStart = null;
  if (Math.abs(horizontal) < 36 || Math.abs(horizontal) < Math.abs(vertical)) return;
  swiped = true;
  selectPhoto(selectedPhoto + (horizontal < 0 ? 1 : -1), true);
}, { passive: true });
gallery.addEventListener('click', (event) => {
  if (!swiped) return;
  swiped = false;
  event.preventDefault();
  event.stopPropagation();
}, true);

if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    galleryVisible = entry.isIntersecting;
  }, { threshold: .25 }).observe(gallery);
} else {
  galleryVisible = true;
}

setInterval(() => {
  if (autoplay && galleryVisible && !document.hidden && !viewer.open &&
      Date.now() >= resumeAfter && !gallery.contains(document.activeElement)) {
    selectPhoto(selectedPhoto + 1);
  }
}, 2000);
gallery.classList.add('is-coverflow');
controls.hidden = false;
selectPhoto(0);
syncPlayback();

const countdown = document.querySelector('.countdown');
const weddingTime = Date.parse(countdown.dataset.weddingStart);

function updateCountdown() {
  const seconds = Math.max(0, Math.ceil((weddingTime - Date.now()) / 1000));
  if (!seconds) return false;
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor(seconds / 3600) % 24;
  const minutes = Math.floor(seconds / 60) % 60;
  countdown.textContent = `${days} ngày · ${hours} giờ · ${minutes} phút · ${seconds % 60} giây`;
  return true;
}
if (updateCountdown()) {
  const interval = setInterval(() => {
    if (!updateCountdown()) {
      countdown.textContent = 'Chủ nhật, 17 tháng 01 năm 2027';
      clearInterval(interval);
    }
  }, 1000);
}

const wishList = document.querySelector('.wish-list');

function renderWishes(wishes) {
  const items = wishes.map(({ name, message }) => {
    const item = document.createElement('li');
    const author = document.createElement('strong');
    author.textContent = name;
    const text = document.createElement('p');
    text.textContent = message;
    item.append(author, text);
    return item;
  });
  wishList.replaceChildren(...items);
}

async function refreshWishes() {
  try {
    const response = await weddingGuestRequest('wishes');
    if (response.ok) renderWishes(await response.json());
  } catch {
    // Forms report submission errors separately.
  }
}

for (const form of document.querySelectorAll('[data-guest-form]')) {
  const status = form.querySelector('.form-status');
  const submit = form.querySelector('button');
  if (location.protocol === 'file:' || !weddingGuestReady()) {
    submit.disabled = true;
    status.textContent = 'Chức năng gửi chưa được kết nối cơ sở dữ liệu.';
    continue;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true;
    status.textContent = 'Đang gửi…';
    const isWish = form.dataset.guestForm === 'wish';
    try {
      const fields = Object.fromEntries(new FormData(form));
      const response = await weddingGuestRequest(isWish ? 'wishes' : 'rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields),
      });
      if (!response.ok) throw new Error('Submission failed');
      form.reset();
      status.textContent = isWish ? 'Lời chúc của bạn đã được gửi.' : 'Hai bạn đã nhận được xác nhận của bạn. Cảm ơn bạn!';
      if (isWish) await refreshWishes();
    } catch {
      status.textContent = 'Chưa gửi được. Bạn thử lại nhé.';
    } finally {
      submit.disabled = false;
    }
  });
}
if (location.protocol !== 'file:' && weddingGuestReady()) refreshWishes();

const giftStage = document.querySelector('.gift-stage');
const giftBox = giftStage.querySelector('.gift-box');

function burstGiftFireworks() {
  if (motion.matches) return;
  if (giftStage.classList.contains('fireworks-visible')) {
    giftStage.classList.remove('fireworks-visible');
    // Apply the reset before restarting the same CSS animations.
    void giftStage.offsetWidth;
  }
  giftStage.classList.add('fireworks-visible');
}

if ('IntersectionObserver' in window) {
  const giftArrival = new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    burstGiftFireworks();
    observer.disconnect();
  }, { threshold: .3 });
  giftArrival.observe(giftStage);
}

giftBox.addEventListener('toggle', () => {
  if (giftBox.open) burstGiftFireworks();
});

const calendarLink = document.querySelector('.calendar-add');
const platformAgent = navigator.userAgent;
const android = /Android/i.test(platformAgent);
const appleMobile = /iPhone|iPad|iPod/i.test(platformAgent) ||
  (/Macintosh/i.test(platformAgent) && navigator.maxTouchPoints > 1);

if (location.protocol !== 'file:' && !appleMobile) {
  const title = 'Tiệc cưới Trang Anh & Thanh Tùng';
  const venue = 'Hội trường Tòa Nhà Lớn, Trung tâm Tiệc cưới Gia Viên, 2B Bạch Đằng, Hồng Bàng, Hải Phòng';
  const google = new URL('https://calendar.google.com/calendar/render');
  google.search = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: '20270117T040000Z/20270117T050000Z',
    ctz: 'Asia/Ho_Chi_Minh',
    location: venue,
  });
  if (android && /Chrome\//i.test(platformAgent)) {
    const start = Date.parse('2027-01-17T11:00:00+07:00');
    calendarLink.href = 'intent://com.android.calendar/events#Intent;scheme=content;' +
      'action=android.intent.action.INSERT;type=vnd.android.cursor.dir/event;' +
      'l.beginTime=' + start + ';' +
      'S.title=' + encodeURIComponent(title) + ';' +
      'S.eventLocation=' + encodeURIComponent(venue) + ';' +
      'S.browser_fallback_url=' + encodeURIComponent(google.href) + ';end';
  } else {
    calendarLink.href = google.href;
  }
}
