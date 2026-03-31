// main.js

function searchRooms() {
  const userTypeElem = document.getElementById('user-type');
  const type = document.getElementById('room-type').value;
  const ac = document.getElementById('ac-pref').value;
  
  const moveIn = document.getElementById('move-in');
  const checkIn = document.getElementById('check-in');
  const checkOut = document.getElementById('check-out');
  const duration = document.getElementById('duration');

  const payload = {
      userType: userTypeElem ? userTypeElem.value : '',
      roomType: type,
      acPref: ac,
      checkIn: '',
      checkOut: '',
      duration: ''
  };

  if (payload.userType === 'student') {
      if (moveIn && moveIn.value) payload.checkIn = moveIn.value;
      if (duration && duration.value) payload.duration = duration.value === '6' ? '6 Months' : '12 Months';
  } else if (payload.userType === 'parent') {
      if (checkIn && checkIn.value) payload.checkIn = checkIn.value;
      if (checkOut && checkOut.value) payload.checkOut = checkOut.value;
  }
  
  localStorage.setItem('elite_stays_search_params', JSON.stringify(payload));

  const params = new URLSearchParams();
  if (payload.userType) params.append('userType', payload.userType);
  if (type !== 'any') params.append('type', type);
  if (ac === 'ac') params.append('ac', 'true');

  window.location.href = `rooms.html?${params.toString()}`;
}

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Tier-1 Custom GSAP Canvas Scrollytelling Hero Scene
  initRoomAssemblyScene();

  // Mobile Menu Toggle with animation
  const menuBtn = document.getElementById('mobile-menu-btn');
  const navLinks = document.getElementById('nav-links');
  const header = document.querySelector('.header');

  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => {
      navLinks.classList.toggle('active');
    });
  }

  // Robust unified form state restoration
  function restoreSearchState() {
      try {
          const stored = localStorage.getItem('elite_stays_search_params');
          if (!stored) return;
          const data = JSON.parse(stored);
          
          const isIndex = !!document.getElementById('user-type');
          const isDetail = !!document.getElementById('detail-user-type');
          
          if (isIndex) {
              const ut = document.getElementById('user-type');
              if (ut && data.userType) {
                  ut.value = data.userType.toLowerCase();
                  if (typeof window.toggleFields === 'function') window.toggleFields('index');
              }
              if (data.userType === 'student') {
                  if (data.checkIn) document.getElementById('move-in').value = data.checkIn;
                  if (data.duration) {
                      const dSelect = document.getElementById('duration');
                      if (dSelect) dSelect.value = data.duration.includes('6') ? '6' : '12';
                  }
              } else if (data.userType === 'parent') {
                  if (data.checkIn) document.getElementById('check-in').value = data.checkIn;
                  if (data.checkOut) document.getElementById('check-out').value = data.checkOut;
              }
              
              if (data.roomType) {
                  const rt = data.roomType.toLowerCase();
                  const rtSelect = document.getElementById('room-type');
                  if (rtSelect) {
                      if (rt.includes('single')) rtSelect.value = 'single';
                      else if (rt.includes('double')) rtSelect.value = 'double';
                      else if (rt.includes('dorm')) rtSelect.value = 'dorm';
                      else rtSelect.value = 'any';
                  }
              }
              if (data.acPref) {
                  const acSelect = document.getElementById('ac-pref');
                  if (acSelect) acSelect.value = data.acPref;
              }
          } 
          else if (isDetail) {
              const ut = document.getElementById('detail-user-type');
              if (ut && data.userType) {
                  ut.value = data.userType.toLowerCase();
                  if (typeof window.toggleFields === 'function') window.toggleFields('detail');
              }
              if (data.userType === 'student') {
                  if (data.checkIn) document.getElementById('detail-move-in').value = data.checkIn;
                  if (data.duration) {
                      const dSelect = document.getElementById('detail-duration');
                      if (dSelect) dSelect.value = data.duration.includes('6') ? '6' : '12';
                  }
              } else if (data.userType === 'parent') {
                  if (data.checkIn) document.getElementById('detail-check-in').value = data.checkIn;
                  if (data.checkOut) document.getElementById('detail-check-out').value = data.checkOut;
              }
          }
      } catch(e) { console.error("Error restoring state:", e); }
  }

  // Bind to both page load and browser history traversal (BFCache)
  restoreSearchState();
  window.addEventListener('pageshow', (e) => {
      if (e.persisted) restoreSearchState();
  });

  // Header Scroll Effect (Glassmorphism solid on scroll)
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // Render Homepage Featured Rooms (Showing Top 3 most expensive/premium)
  const homepageRoomsContainer = document.getElementById('homepage-rooms');
  if (homepageRoomsContainer) {
    const premiumRooms = [...roomsData].sort((a, b) => b.price - a.price).slice(0, 3);

    premiumRooms.forEach(room => {
      const card = document.createElement('div');
      card.className = 'room-card';

      const badgeClass = room.available < 5 ? 'badge-limited' : 'badge-available';
      const badgeText = room.available < 5 ? `Only ${room.available} Left` : 'Available';

      card.innerHTML = `
        <div class="room-img-wrapper">
            <img src="${room.images[0]}" alt="${room.title}" class="room-img" loading="lazy">
        </div>
        <div class="room-content">
          <div class="room-header">
            <div>
              <h3 class="room-title">${room.title}</h3>
              <span class="${badgeClass}">${badgeText}</span>
            </div>
            <div class="room-price">
              <div class="price-val">${formatPrice(room.price)}</div>
              <div class="price-label">per month</div>
            </div>
          </div>
          <div class="room-specs">
            <span class="spec-item"><i class="fa-solid fa-bed"></i> ${room.beds} Bed(s)</span>
            <span class="spec-item"><i class="fa-solid fa-wind"></i> ${room.ac ? 'AC' : 'Non-AC'}</span>
            <span class="spec-item"><i class="fa-solid fa-shower"></i> ${room.bathroom === 'attached' ? 'Attached' : 'Shared'}</span>
          </div>
          <a href="room-detail.html?id=${room.id}" class="btn btn-primary" style="margin-top: auto;">Explore Room <i class="fa-solid fa-arrow-right" style="margin-left: 0.5rem; font-size: 0.8rem;"></i></a>
        </div>
      `;
      homepageRoomsContainer.appendChild(card);
    });
  }
});

// ----------------------------------------------------------------------
// Premium Apple-Style Canvas Scrollytelling Animation
// ----------------------------------------------------------------------
function initRoomAssemblyScene() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  const context = canvas.getContext('2d');

  // High-res setup
  canvas.width = 1920;
  canvas.height = 1080;

  const frameCount = 171;
  const currentFrame = (index) => (
    `../assets/3D_Elements/ezgif-frame-${(index + 1).toString().padStart(3, '0')}.jpg`
  );

  const images = [];
  const roomObj = { frame: 0 };

  // Preload images
  for (let i = 0; i < frameCount; i++) {
    const img = new Image();
    img.src = currentFrame(i);
    images.push(img);
  }

  gsap.registerPlugin(ScrollTrigger);

  // Scrollytelling Animation Timeline
  // Pins the hero section for 300% of the viewport height to scrub through the 171 frames
  gsap.to(roomObj, {
    frame: frameCount - 1,
    snap: "frame",
    ease: "none",
    scrollTrigger: {
      trigger: "#hero-section",
      start: "top top",
      end: "+=300%",
      scrub: 0.5, // 0.5s smoothing effect for premium feel
      pin: true,
      onUpdate: renderFrame
    }
  });

  // Micro-interactions (Camera shake at key landing moments)
  // Mapping milestones approx: 0-171 frames
  const milestones = [
    34,  // Bed frame drops
    68,  // Drawers slide
    102, // Mattress drops
    136  // Chair lands
  ];

  let lastMilestone = -1;

  images[0].onload = renderFrame;

  function renderFrame() {
    if (!images[roomObj.frame]) return;

    // Draw image using object-fit: cover logic mathematically
    const img = images[roomObj.frame];
    const hRatio = canvas.width / img.width;
    const vRatio = canvas.height / img.height;
    const ratio = Math.max(hRatio, vRatio);
    const centerShift_x = (canvas.width - img.width * ratio) / 2;
    const centerShift_y = (canvas.height - img.height * ratio) / 2;

    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(img, 0, 0, img.width, img.height,
      centerShift_x, centerShift_y, img.width * ratio, img.height * ratio);

    // Cinematic Frame Shakes on milestones
    const currentM = milestones.findIndex(m => Math.abs(roomObj.frame - m) < 2);
    if (currentM !== -1 && currentM !== lastMilestone) {
      lastMilestone = currentM;
      // Subtle impact shake
      gsap.fromTo(canvas,
        { y: 5 },
        { y: 0, duration: 0.3, ease: "elastic.out(1, 0.3)" }
      );
    } else if (currentM === -1) {
      lastMilestone = -1;
    }
  }

  // Handle Resize correctly
  window.addEventListener('resize', () => {
    // Keep 16:9 ratio internal rendering, but scaling handles via CSS object-fit
    renderFrame();
  });
}
