/**
 * FRESHER JUICE CO. - Ultra Premium Interactive Engine
 * Instant Load & Smooth 3D Bottle Rendering
 */

(function () {
  'use strict';

  const TOTAL_FRAMES = 250;
  const frames = [];
  let loadedCount = 0;
  let currentFrameIndex = 0;
  let targetFrameIndex = 0;
  let isDragging = false;
  let startX = 0;
  let dragStartIndex = 0;

  // DOM Elements
  const preloader = document.getElementById('preloader');
  const loaderBar = document.getElementById('loaderBar');
  const loaderText = document.getElementById('loaderText');
  const canvas = document.getElementById('bottleCanvas');
  const ctx = canvas.getContext('2d');
  const nav = document.getElementById('mainNav');
  const cartBtn = document.getElementById('cartBtn');
  const cartCount = document.getElementById('cartCount');
  const cartDrawerOverlay = document.getElementById('cartDrawerOverlay');
  const closeCartBtn = document.getElementById('closeCartBtn');
  const cartBody = document.getElementById('cartBody');
  const cartSubtotalEl = document.getElementById('cartSubtotal');
  const cartDiscountEl = document.getElementById('cartDiscount');
  const cartTotalEl = document.getElementById('cartTotal');
  const promoInput = document.getElementById('promoInput');
  const applyPromoBtn = document.getElementById('applyPromoBtn');
  const checkoutBtn = document.getElementById('checkoutBtn');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const audioToggleBtn = document.getElementById('audioToggleBtn');
  const toastContainer = document.getElementById('toastContainer');

  // Variant Data
  const variants = {
    mango: {
      tag: "FLAGSHIP EDITION",
      name: "Alphonso Mango Nectar (1000ml)",
      desc: "Crafted from sun-ripened, handpicked Alphonso mangoes. Rich, velvety, and packed with natural tropical goodness. No added sugar or artificial flavorings.",
      price: 450
    },
    guava: {
      tag: "ROYAL HARVEST",
      name: "Royal Pink Guava Nectar (1000ml)",
      desc: "Cold-extracted pink guava with high natural vitamin fiber. Refreshingly aromatic with a smooth tropical tang.",
      price: 430
    },
    orange: {
      tag: "SUN-KISSED CITRUS",
      name: "Valencia Cold-Pressed Orange (1000ml)",
      desc: "100% pure squeezed Valencia oranges loaded with natural Vitamin C. Refreshing citrus notes with zero bitter aftertaste.",
      price: 460
    },
    peach: {
      tag: "LIMITED RESERVE",
      name: "Golden Peach & Passionfruit (1000ml)",
      desc: "Sublime fusion of luscious golden peaches and exotic passionfruit. Rich, fragrant, and exquisitely balanced.",
      price: 480
    }
  };

  // Cart State (PKR)
  let cart = [
    { id: 'single', name: 'Fresher Mango Nectar (1000ml)', price: 450, qty: 1 }
  ];
  let discountPercent = 0;
  let flatDiscount = 0;

  // Audio Engine State
  let audioCtx = null;
  let audioEnabled = true;
  let lastSoundTime = 0;
  let isLoadedDismissed = false;

  function init() {
    setupCanvas();
    preloadImages();
    setupScrollScrubbing();
    setupDragScrubbing();
    setupParallax();
    setupVariants();
    setupCart();
    setupTasteMetersObserver();
    setupAudioEngine();
    window.addEventListener('resize', handleResize);

    // Fallback safety timeout: Hide preloader after max 1.2s to prevent stuck screen
    setTimeout(() => {
      dismissPreloader();
    }, 1200);
  }

  function setupCanvas() {
    const dpr = window.devicePixelRatio || 1;
    const width = window.innerWidth;
    const height = window.innerHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.scale(dpr, dpr);
  }

  function handleResize() {
    setupCanvas();
    renderFrame(Math.round(currentFrameIndex));
  }

  function preloadImages() {
    // Instantiate all frame slots
    for (let i = 1; i <= TOTAL_FRAMES; i++) {
      const img = new Image();
      frames.push(img);
    }

    // Load first frame immediately for instant display
    const firstImg = frames[0];
    firstImg.onload = () => {
      renderFrame(0);
      dismissPreloader();
    };
    firstImg.src = './ezgif-frame-001.jpg';

    // Progressive background loader for remaining 249 frames
    for (let i = 1; i < TOTAL_FRAMES; i++) {
      const img = frames[i];
      const frameNum = String(i + 1).padStart(3, '0');
      img.onload = () => {
        loadedCount++;
        const percent = Math.floor((loadedCount / TOTAL_FRAMES) * 100);
        if (loaderBar) loaderBar.style.width = percent + '%';
        if (loaderText) loaderText.textContent = `Loading 3D Engine (${percent}%)`;
        if (loadedCount === TOTAL_FRAMES - 1) {
          dismissPreloader();
        }
      };
      img.onerror = () => {
        loadedCount++;
        if (loadedCount === TOTAL_FRAMES - 1) {
          dismissPreloader();
        }
      };
      img.src = `./ezgif-frame-${frameNum}.jpg`;
    }
  }

  function dismissPreloader() {
    if (isLoadedDismissed) return;
    isLoadedDismissed = true;
    if (preloader) preloader.classList.add('loaded');
    startRenderLoop();
  }

  function renderFrame(index) {
    const safeIndex = Math.max(0, Math.min(TOTAL_FRAMES - 1, index));
    let img = frames[safeIndex];

    // Fallback to frame 0 if targeted frame is still loading
    if (!img || !img.complete || img.naturalWidth === 0) {
      img = frames[0];
    }

    if (!img || !img.complete || img.naturalWidth === 0) return;

    const canvasWidth = window.innerWidth;
    const canvasHeight = window.innerHeight;

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    const imgRatio = img.naturalWidth / img.naturalHeight;

    const targetHeight = canvasHeight * 0.85;
    let renderH = targetHeight;
    let renderW = targetHeight * imgRatio;

    if (renderW > canvasWidth * 0.95) {
      renderW = canvasWidth * 0.95;
      renderH = renderW / imgRatio;
    }

    const renderX = (canvasWidth - renderW) / 2;
    const renderY = (canvasHeight - renderH) / 2;

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
    ctx.shadowBlur = 40;
    ctx.drawImage(img, renderX, renderY, renderW, renderH);
    ctx.restore();
  }

  function startRenderLoop() {
    function loop() {
      const prevFrame = currentFrameIndex;
      currentFrameIndex += (targetFrameIndex - currentFrameIndex) * 0.12;

      const frameDelta = Math.abs(currentFrameIndex - prevFrame);

      if (frameDelta > 0.25 && audioEnabled) {
        playSignatureHydrationSound(frameDelta);
      }

      renderFrame(Math.round(currentFrameIndex));
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  function setupAudioEngine() {
    const initAudioContext = () => {
      if (!audioCtx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AudioContext();
      }
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
    };

    window.addEventListener('click', initAudioContext, { once: true });
    window.addEventListener('touchstart', initAudioContext, { once: true });
    window.addEventListener('scroll', initAudioContext, { once: true });

    if (!audioToggleBtn) return;
    audioToggleBtn.addEventListener('click', () => {
      initAudioContext();
      audioEnabled = !audioEnabled;
      if (audioEnabled) {
        audioToggleBtn.style.color = '#fbbf24';
        audioToggleBtn.style.borderColor = '#fbbf24';
        showToast('🔊 Signature Hydration Sound Active');
      } else {
        audioToggleBtn.style.color = '#ffffff';
        audioToggleBtn.style.borderColor = 'rgba(255,255,255,0.15)';
        showToast('🔇 Audio Muted');
      }
    });
  }

  function playSignatureHydrationSound(velocity) {
    if (!audioCtx || audioCtx.state !== 'running') return;

    const now = audioCtx.currentTime;
    if (now - lastSoundTime < 0.15) return;
    lastSoundTime = now;

    const speed = Math.min(1.0, velocity / 3.0);

    try {
      const osc1 = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc1.type = 'sine';
      osc2.type = 'sine';

      const baseFreq = 520 + (Math.floor(currentFrameIndex) % 5) * 30;
      osc1.frequency.setValueAtTime(baseFreq, now);
      osc2.frequency.setValueAtTime(baseFreq * 1.25, now);

      const vol = 0.035 * speed;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(audioCtx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.12);
      osc2.stop(now + 0.12);
    } catch (e) {
      // Ignore audio glitches
    }
  }

  function setupScrollScrubbing() {
    window.addEventListener('scroll', () => {
      const scrollContainer = document.querySelector('.hero-scroll-container');
      if (!scrollContainer) return;

      const rect = scrollContainer.getBoundingClientRect();
      const containerHeight = scrollContainer.offsetHeight - window.innerHeight;
      const scrollProgress = Math.max(0, Math.min(1, -rect.top / containerHeight));

      targetFrameIndex = Math.floor(scrollProgress * (TOTAL_FRAMES - 1));

      if (window.scrollY > 80) {
        nav.classList.add('scrolled');
      } else {
        nav.classList.remove('scrolled');
      }
    });
  }

  function setupDragScrubbing() {
    canvas.addEventListener('mousedown', (e) => {
      isDragging = true;
      startX = e.clientX;
      dragStartIndex = targetFrameIndex;
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      const deltaX = e.clientX - startX;
      const sensitivity = 0.4;
      let newIndex = Math.round(dragStartIndex + deltaX * sensitivity);
      newIndex = ((newIndex % TOTAL_FRAMES) + TOTAL_FRAMES) % TOTAL_FRAMES;
      targetFrameIndex = newIndex;
    });

    window.addEventListener('mouseup', () => { isDragging = false; });

    canvas.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        isDragging = true;
        startX = e.touches[0].clientX;
        dragStartIndex = targetFrameIndex;
      }
    });

    window.addEventListener('touchmove', (e) => {
      if (!isDragging || e.touches.length !== 1) return;
      const deltaX = e.touches[0].clientX - startX;
      const sensitivity = 0.5;
      let newIndex = Math.round(dragStartIndex + deltaX * sensitivity);
      newIndex = ((newIndex % TOTAL_FRAMES) + TOTAL_FRAMES) % TOTAL_FRAMES;
      targetFrameIndex = newIndex;
    });

    window.addEventListener('touchend', () => { isDragging = false; });
  }

  function setupParallax() {
    const floatingElements = document.querySelectorAll('.floating-element');
    window.addEventListener('mousemove', (e) => {
      const mouseX = (e.clientX - window.innerWidth / 2) / (window.innerWidth / 2);
      const mouseY = (e.clientY - window.innerHeight / 2) / (window.innerHeight / 2);

      floatingElements.forEach((el, idx) => {
        const factor = (idx + 1) * 15;
        el.style.transform = `translate(${mouseX * factor}px, ${mouseY * factor}px)`;
      });
    });
  }

  function setupVariants() {
    const tabs = document.querySelectorAll('.flavor-tab');
    const tagEl = document.getElementById('variantTag');
    const nameEl = document.getElementById('variantName');
    const descEl = document.getElementById('variantDesc');
    const btnEl = document.getElementById('variantCtaBtn');

    tabs.forEach(tab => {
      tab.addEventListener('click', (e) => {
        tabs.forEach(t => t.classList.remove('active'));
        e.currentTarget.classList.add('active');

        const flavorKey = e.currentTarget.getAttribute('data-flavor');
        const data = variants[flavorKey];

        if (data && tagEl && nameEl && descEl && btnEl) {
          tagEl.textContent = data.tag;
          nameEl.textContent = data.name;
          descEl.textContent = data.desc;
          btnEl.textContent = `ORDER THIS FLAVOR (Rs. ${data.price})`;
          btnEl.setAttribute('data-name', data.name);
          btnEl.setAttribute('data-price', data.price);
        }
      });
    });
  }

  function setupCart() {
    cartBtn.addEventListener('click', openCart);
    closeCartBtn.addEventListener('click', closeCart);
    cartDrawerOverlay.addEventListener('click', (e) => {
      if (e.target === cartDrawerOverlay) closeCart();
    });

    applyPromoBtn.addEventListener('click', applyPromo);
    checkoutBtn.addEventListener('click', processCheckout);
    closeModalBtn.addEventListener('click', () => {
      checkoutModal.classList.remove('active');
    });

    document.querySelectorAll('.add-to-cart-trigger').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const pack = e.currentTarget.getAttribute('data-pack') || 'single';
        const name = e.currentTarget.getAttribute('data-name') || 'Fresher Mango Nectar (1000ml)';
        const price = parseInt(e.currentTarget.getAttribute('data-price') || '450');

        addToCart(pack, name, price);
        openCart();
        showToast(`✨ Added ${name} to Basket!`);
      });
    });

    renderCart();
  }

  function openCart() {
    cartDrawerOverlay.classList.add('active');
  }

  function closeCart() {
    cartDrawerOverlay.classList.remove('active');
  }

  function addToCart(id, name, price) {
    const existing = cart.find(item => item.id === id);
    if (existing) {
      existing.qty++;
    } else {
      cart.push({ id, name, price, qty: 1 });
    }
    renderCart();
  }

  function updateQty(id, delta) {
    const item = cart.find(i => i.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      cart = cart.filter(i => i.id !== id);
    }
    renderCart();
  }

  function renderCart() {
    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    cartCount.textContent = totalCount;

    if (cart.length === 0) {
      cartBody.innerHTML = `
        <div class="cart-empty">
          <p>Your basket is currently empty.</p>
          <p style="font-size: 0.8rem; margin-top: 0.5rem;">Add some 100% Pure Fresher Mango Juice!</p>
        </div>`;
      cartSubtotalEl.textContent = 'Rs. 0';
      cartDiscountEl.textContent = 'Rs. 0';
      cartTotalEl.textContent = 'Rs. 0';
      return;
    }

    let subtotal = 0;
    cartBody.innerHTML = cart.map((item) => {
      subtotal += item.price * item.qty;
      return `
        <div class="cart-item">
          <div class="cart-item-img">
            <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          </div>
          <div class="cart-item-info">
            <div class="cart-item-title">${item.name}</div>
            <div class="cart-item-price">Rs. ${item.price}</div>
            <div class="cart-qty-ctrl">
              <button class="qty-btn" onclick="window.updateQty('${item.id}', -1)">-</button>
              <span>${item.qty}</span>
              <button class="qty-btn" onclick="window.updateQty('${item.id}', 1)">+</button>
            </div>
          </div>
        </div>`;
    }).join('');

    window.updateQty = updateQty;

    let discountAmount = Math.round(subtotal * (discountPercent / 100)) + flatDiscount;
    const total = Math.max(0, subtotal - discountAmount);

    cartSubtotalEl.textContent = `Rs. ${subtotal}`;
    cartDiscountEl.textContent = discountAmount > 0 ? `-Rs. ${discountAmount}` : 'Rs. 0';
    cartTotalEl.textContent = `Rs. ${total}`;
  }

  function applyPromo() {
    const code = promoInput.value.trim().toUpperCase();
    if (code === 'FRESHER20' || code === 'MANGO20') {
      discountPercent = 20;
      flatDiscount = 0;
      showToast('🎉 Code FRESHER20 Applied! (20% OFF)');
    } else if (code === 'PAKISTAN' || code === 'LAHORE') {
      flatDiscount = 200;
      discountPercent = 0;
      showToast('🎉 Code Applied! (Rs. 200 OFF)');
    } else {
      showToast('❌ Invalid Promo Code. Try FRESHER20');
    }
    renderCart();
  }

  function processCheckout() {
    if (cart.length === 0) {
      showToast('⚠️ Basket is empty!');
      return;
    }
    closeCart();
    checkoutModal.classList.add('active');
    cart = [];
    discountPercent = 0;
    flatDiscount = 0;
    promoInput.value = '';
    renderCart();
  }

  function setupTasteMetersObserver() {
    const metersSection = document.querySelector('.taste-meters');
    if (!metersSection) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          document.querySelectorAll('.meter-fill').forEach(fill => {
            const val = fill.getAttribute('data-value') || '85%';
            fill.style.width = val;
          });
        }
      });
    }, { threshold: 0.3 });

    observer.observe(metersSection);
  }

  function showToast(message) {
    const toastEl = document.createElement('div');
    toastEl.className = 'toast';
    toastEl.innerHTML = `<span>${message}</span>`;
    toastContainer.appendChild(toastEl);

    setTimeout(() => {
      toastEl.style.opacity = '0';
      toastEl.style.transform = 'translateX(-100%)';
      toastEl.style.transition = 'all 0.4s ease';
      setTimeout(() => toastEl.remove(), 400);
    }, 3500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
