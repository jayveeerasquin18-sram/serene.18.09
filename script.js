// Aurora AI Watch - Interactive JavaScript Features
document.addEventListener('DOMContentLoaded', function() {
  // Common Elements
  const navbar = document.querySelector('.navbar');
  const mobileMenu = document.querySelector('.mobile-menu');
  const navLinks = document.querySelector('.nav-links');
  const cartBtn = document.getElementById('cart-btn');
  const cartPopup = document.getElementById('cart-popup');
  const cartBadge = document.getElementById('cart-badge');
  const searchBtn = document.getElementById('search-btn');
  const searchDropdown = document.getElementById('search-dropdown');
  const searchInput = document.getElementById('search-input');

  // Navbar Scroll Effect
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // Mobile Menu Toggle
  if (mobileMenu && navLinks) {
    mobileMenu.addEventListener('click', () => {
      mobileMenu.classList.toggle('active');
      navLinks.classList.toggle('active');
      const expanded = mobileMenu.classList.contains('active');
      mobileMenu.setAttribute('aria-expanded', expanded);
      document.body.style.overflow = expanded ? 'hidden' : '';
    });

    // Close menu when clicking a link
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('active');
        navLinks.classList.remove('active');
        mobileMenu.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (navLinks.classList.contains('active') && 
          !navLinks.contains(e.target) && 
          !mobileMenu.contains(e.target)) {
        mobileMenu.classList.remove('active');
        navLinks.classList.remove('active');
        mobileMenu.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });

    // Close menu on escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinks.classList.contains('active')) {
        mobileMenu.classList.remove('active');
        navLinks.classList.remove('active');
        mobileMenu.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }

  // ========== CART FUNCTIONALITY ==========
  let cart = [];
  try {
    cart = JSON.parse(localStorage.getItem('aurora-cart')) || [];
  } catch (e) {
    console.warn('localStorage unavailable, cart will not persist');
    cart = [];
  }

  function updateCart() {
    try {
      localStorage.setItem('aurora-cart', JSON.stringify(cart));
    } catch (e) {
      // silently fail if storage is full/disabled
    }
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (cartBadge) {
      cartBadge.textContent = totalItems;
      cartBadge.style.display = totalItems > 0 ? 'flex' : 'none';
    }
    renderCartPopup();
  }

  function renderCartPopup() {
    if (!cartPopup) return;

    if (cart.length === 0) {
      cartPopup.innerHTML = '<div class="cart-empty">Your cart is empty</div>';
      return;
    }

    const itemsHTML = cart.map((item, index) => `
      <div class="cart-item" data-index="${index}">
        <img src="${item.image || 'https://via.placeholder.com/50x50/8B5CF6/ffffff?text=WATCH'}" alt="${item.name}">
        <div class="cart-item-details">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-meta">
            ${item.variant ? `<span class="cart-item-variant">${item.variant}</span>` : ''}
            ${item.plan ? `<span class="cart-item-plan">${item.plan}</span>` : ''}
          </div>
          <div class="cart-item-price-qty">
            <span>₱${item.price.toLocaleString()}</span>
            <span class="cart-item-qty">Qty: ${item.quantity}</span>
          </div>
        </div>
        <button type="button" class="cart-item-remove" data-index="${index}" title="Remove item">
          <i class="fas fa-trash-alt"></i>
        </button>
      </div>
    `).join('');

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    cartPopup.innerHTML = `
      <div class="cart-items">${itemsHTML}</div>
      <div class="cart-footer">
        <div class="cart-total">Total: ₱${total.toLocaleString()}</div>
        <a href="contact.html" class="btn btn-primary" style="width: 100%; justify-content: center; margin-top: 0.8rem;">
          <i class="fas fa-credit-card"></i> Checkout
        </a>
      </div>
    `;

    // Bind remove buttons
    cartPopup.querySelectorAll('.cart-item-remove').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const idx = parseInt(btn.dataset.index);
        removeFromCart(idx);
      });
    });
  }

  function addToCart(name, price, image = null, variant = null, color = null, plan = null) {
    const existingItem = cart.find(item => item.variant === variant && item.plan === plan);
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({ name, price, quantity: 1, image, variant, color, plan });
    }
    updateCart();
    showToast(`Added to cart!`, 'success');
  }

  function removeFromCart(index) {
    cart.splice(index, 1);
    updateCart();
    showToast('Item removed from cart', 'info');
  }

  // Show/Hide Cart
  if (cartBtn) {
    cartBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      cartPopup.classList.toggle('active');
    });
  }

  document.addEventListener('click', (e) => {
    if (cartPopup && !cartPopup.contains(e.target) && !cartBtn?.contains(e.target)) {
      cartPopup.classList.remove('active');
    }
  });

  // Initialize Cart Badge
  updateCart();

  // ========== TOAST NOTIFICATION ==========
  function showToast(message, type = 'success') {
    let toastContainer = document.getElementById('toast-container');
    if (!toastContainer) {
      toastContainer = document.createElement('div');
      toastContainer.id = 'toast-container';
      document.body.appendChild(toastContainer);
    }

    const toast = document.createElement('div');
    toast.className = `cart-toast toast-${type}`;
    toast.innerHTML = `
      <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-info-circle'}"></i>
      <span>${message}</span>
    `;

    toastContainer.appendChild(toast);

    requestAnimationFrame(() => {
      toast.style.transform = 'translateX(0)';
      toast.style.opacity = '1';
    });

    setTimeout(() => {
      toast.style.transform = 'translateX(120%)';
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 400);
    }, 2500);
  }

  // ========== SEARCH FUNCTIONALITY ==========
  const searchData = [
    { title: 'Home', url: 'index.html' },
    { title: 'Showcase', url: 'showcase.html' },
    { title: 'Features', url: 'features.html' },
    { title: 'Pricing', url: 'pricing.html' },
    { title: 'Variants', url: 'colors.html' },
    { title: 'Launching', url: 'launch.html' },
    { title: 'Promotion', url: 'promo.html' },
    { title: 'Reviews', url: 'reviews.html' },
    { title: 'Contact', url: 'contact.html' },
    { title: 'AI Voice Assistant', category: 'feature', url: 'features.html' },
    { title: 'Health Monitoring', category: 'feature', url: 'features.html' },
    { title: 'Purple Gold', category: 'color', url: 'colors.html' },
    { title: 'Limited Edition', category: 'pricing', url: 'pricing.html' }
  ];

  function performSearch(query) {
    if (!query) return [];
    const results = searchData.filter(item =>
      item.title.toLowerCase().includes(query.toLowerCase())
    );
    return results.slice(0, 6);
  }

  if (searchBtn && searchDropdown) {
    searchBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      searchDropdown.classList.toggle('active');
      if (searchInput) searchInput.focus();
    });

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        const query = e.target.value.trim();
        if (!query) {
          searchDropdown.innerHTML = '<div class="search-result">Type to search pages, features, colors...</div>';
          return;
        }
        const results = performSearch(query);
        if (results.length === 0) {
          searchDropdown.innerHTML = '<div class="search-result">No results found</div>';
          return;
        }
        searchDropdown.innerHTML = results.map(result => {
          if (result.url) {
            return `<div class="search-result" onclick="window.location.href='${result.url}'">${result.title}${result.category ? ` <span style="color:var(--text-muted);font-size:0.8rem;">(${result.category})</span>` : ''}</div>`;
          }
          return `<div class="search-result" style="color:var(--text-muted);cursor:default;">${result.title}</div>`;
        }).join('');
      });
    }
  }

  document.addEventListener('click', (e) => {
    if (!searchBtn?.contains(e.target) && !searchDropdown?.contains(e.target)) {
      searchDropdown.classList.remove('active');
    }
  });

  // ========== COUNTDOWN TIMER ==========
  function initCountdown(endDate) {
    const countdownEls = document.querySelectorAll('.countdown-item');
    if (countdownEls.length === 0) return;

    function updateCountdown() {
      const now = new Date().getTime();
      const distance = endDate - now;

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      const values = [days, hours, minutes, seconds];
      const labels = ['Days', 'Hours', 'Minutes', 'Seconds'];

      countdownEls.forEach((el, i) => {
        const numberEl = el.querySelector('.countdown-number');
        const labelEl = el.querySelector('.countdown-label');
        if (numberEl) numberEl.textContent = String(Math.max(0, values[i])).padStart(2, '0');
        if (labelEl) labelEl.textContent = labels[i];
      });

      if (distance < 0) {
        const container = document.querySelector('.countdown');
        if (container) container.innerHTML = '<h2 class="section-title" style="width:100%;">We Have Launched!</h2>';
      }
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);
  }

  const launchDate = new Date('2026-01-01T00:00:00').getTime();
  initCountdown(launchDate);

  // ========== VARIANT SELECTOR (colors.html) ==========
  function initVariantSelector() {
    const variantCards = document.querySelectorAll('.variant-card');
    const featuredImage = document.getElementById('variant-featured-image');
    const featuredLabel = document.getElementById('variant-featured-label');
    const orderBtn = document.getElementById('variant-order-btn');

    if (!variantCards.length || !featuredImage) return;

    if (variantCards.length > 0) {
      variantCards[0].classList.add('variant-selected');
    }

    function updateOrderButton(name, price, image, color) {
      if (!orderBtn) return;
      orderBtn.dataset.name = name;
      orderBtn.dataset.price = price;
      orderBtn.dataset.image = image;
      orderBtn.dataset.color = color;
    }

    variantCards.forEach(card => {
      card.addEventListener('click', () => {
        variantCards.forEach(c => c.classList.remove('variant-selected'));
        card.classList.add('variant-selected');

        const newImage = card.dataset.image;
        const newName = card.querySelector('.variant-name')?.textContent || '';
        const newPrice = card.dataset.price;
        const newColor = card.dataset.color || '';

        if (featuredImage) {
          featuredImage.classList.add('switching');
          setTimeout(() => {
            featuredImage.src = newImage;
            featuredImage.alt = `SERENE ${newName}`;
            featuredImage.classList.remove('switching');
          }, 300);
        }

        if (featuredLabel) {
          featuredLabel.style.opacity = '0';
          setTimeout(() => {
            featuredLabel.textContent = newName;
            featuredLabel.style.opacity = '1';
          }, 300);
        }

        updateOrderButton(newName, newPrice, newImage, newColor);
      });

      // Wire up overlay "Explore Variant" buttons to scroll to featured section
      const exploreBtn = card.querySelector('.variant-explore-btn');
      if (exploreBtn) {
        exploreBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          card.click();
          const heroSection = document.querySelector('.variant-hero');
          if (heroSection) {
            heroSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        });
      }
    });

    if (orderBtn) {
      orderBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const selectedVariant = {
          name: orderBtn.dataset.name,
          image: orderBtn.dataset.image,
          color: orderBtn.dataset.color
        };
        try {
          localStorage.setItem('aurora-selected-variant', JSON.stringify(selectedVariant));
        } catch (err) { /* silently fail */ }
        window.location.href = 'pricing.html';
      });
    }
  }

  // ========== PRICING PAGE: DISPLAY SELECTED VARIANT ==========
  function initPricingPage() {
    let selectedVariant = null;
    try {
      selectedVariant = JSON.parse(localStorage.getItem('aurora-selected-variant'));
    } catch (e) {
      selectedVariant = null;
    }
    const section = document.getElementById('selected-variant-section');
    const img = document.getElementById('selected-variant-img');
    const nameEl = document.getElementById('selected-variant-name');
    const colorEl = document.getElementById('selected-variant-color');

    if (!selectedVariant || !section) return;

    section.style.display = 'block';
    if (img) img.src = selectedVariant.image;
    if (nameEl) nameEl.textContent = selectedVariant.name || 'SERENE Watch';
    if (colorEl) colorEl.textContent = selectedVariant.color ? `Color: ${selectedVariant.color}` : '';

    document.querySelectorAll('.add-to-cart').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const planName = btn.dataset.product || 'SERENE';
        const price = parseInt(btn.dataset.price) || 0;
        const plan = btn.dataset.product?.replace('SERENE ', '') || 'Basic';
        const variantName = selectedVariant.name || 'Classic Edition';
        const variantColor = selectedVariant.color || 'Purple';
        const variantImage = selectedVariant.image || 'PurpleWatch.jpg';

        addToCart(planName, price, variantImage, variantName, variantColor, plan);

        btn.style.transform = 'scale(0.95)';
        const originalHTML = btn.innerHTML;
        setTimeout(() => {
          btn.style.transform = 'scale(1)';
          btn.innerHTML = '<i class="fas fa-check"></i> Added!';
          setTimeout(() => {
            btn.innerHTML = originalHTML;
          }, 1200);
        }, 150);
      });
    });
  }

  // ========== REVIEW CAROUSEL ==========
  function initReviewCarousel() {
    const carousel = document.querySelector('.review-carousel');
    const reviews = document.querySelectorAll('.review');
    if (!reviews.length) return;

    let currentReview = 0;
    let autoInterval;

    // Build dynamic dots if container exists
    const dotsContainer = document.getElementById('review-dots');
    if (dotsContainer && reviews.length > 1) {
      dotsContainer.innerHTML = '';
      reviews.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'review-dot' + (i === 0 ? ' active' : '');
        dot.setAttribute('aria-label', `Go to review ${i + 1}`);
        dot.addEventListener('click', () => {
          showReview(i);
          resetAutoInterval();
        });
        dotsContainer.appendChild(dot);
      });
    }

    function showReview(index) {
      currentReview = index;
      reviews.forEach((review, i) => {
        review.classList.toggle('active', i === index);
      });
      // Update dots
      const dots = document.querySelectorAll('.review-dot');
      dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === index);
      });
    }

    function nextReview() {
      currentReview = (currentReview + 1) % reviews.length;
      showReview(currentReview);
    }

    function startAuto() {
      autoInterval = setInterval(nextReview, 5000);
    }

    function resetAutoInterval() {
      clearInterval(autoInterval);
      startAuto();
    }

    // Touch / swipe support
    if (carousel) {
      let startX = 0;
      let isDown = false;

      carousel.addEventListener('mousedown', (e) => {
        isDown = true;
        startX = e.pageX;
        carousel.style.cursor = 'grabbing';
      });

      carousel.addEventListener('mouseleave', () => {
        isDown = false;
        carousel.style.cursor = 'grab';
      });

      carousel.addEventListener('mouseup', (e) => {
        if (!isDown) return;
        isDown = false;
        carousel.style.cursor = 'grab';
        const diff = e.pageX - startX;
        if (Math.abs(diff) > 40) {
          if (diff < 0) {
            currentReview = (currentReview + 1) % reviews.length;
          } else {
            currentReview = (currentReview - 1 + reviews.length) % reviews.length;
          }
          showReview(currentReview);
          resetAutoInterval();
        }
      });

      carousel.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
      }, { passive: true });

      carousel.addEventListener('touchend', (e) => {
        const diff = e.changedTouches[0].clientX - startX;
        if (Math.abs(diff) > 40) {
          if (diff < 0) {
            currentReview = (currentReview + 1) % reviews.length;
          } else {
            currentReview = (currentReview - 1 + reviews.length) % reviews.length;
          }
          showReview(currentReview);
          resetAutoInterval();
        }
      }, { passive: true });

      // Keyboard navigation
      carousel.setAttribute('tabindex', '0');
      carousel.setAttribute('role', 'region');
      carousel.setAttribute('aria-label', 'Customer reviews carousel');
      carousel.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') {
          currentReview = (currentReview + 1) % reviews.length;
          showReview(currentReview);
          resetAutoInterval();
        } else if (e.key === 'ArrowLeft') {
          currentReview = (currentReview - 1 + reviews.length) % reviews.length;
          showReview(currentReview);
          resetAutoInterval();
        }
      });
    }

    showReview(0);
    startAuto();
  }

  // ========== INITIALIZE PAGE FEATURES ==========
  if (document.querySelector('.variant-grid')) {
    initVariantSelector();
  }

  if (document.querySelector('.pricing-grid')) {
    initPricingPage();
  }

  if (document.querySelector('.review-carousel')) {
    initReviewCarousel();
  }

  // ========== FORM SUBMISSION ==========
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      showToast('Thank you for your message! We will get back to you soon.', 'success');
      contactForm.reset();
    });
  }

  // ========== SMOOTH SCROLL ==========
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // ========== SCROLL REVEAL ==========
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }
    });
  }, observerOptions);

  document.querySelectorAll('.feature-card, .pricing-card, .gallery-item, .variant-card').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(50px)';
    el.style.transition = 'all 0.6s ease';
    observer.observe(el);
  });

  // ========== 360° PRODUCT VIEWER ==========
  function init360Viewer() {
    const container = document.getElementById('watch-360-container');
    const frame = document.getElementById('watch-frame');
    if (!container || !frame) return;

    const frames = [
      'images/PineTools.com_files/row-1-column-1.png',
      'images/PineTools.com_files/row-1-column-2.png',
      'images/PineTools.com_files/row-1-column-3.png',
      'images/PineTools.com_files/row-1-column-4.png',
      'images/PineTools.com_files/row-1-column-5.png',
      'images/PineTools.com_files/row-1-column-6.png',
      'images/PineTools.com_files/row-2-column-1.png',
      'images/PineTools.com_files/row-2-column-2.png',
      'images/PineTools.com_files/row-2-column-3.png',
      'images/PineTools.com_files/row-2-column-4.png',
      'images/PineTools.com_files/row-2-column-5.png',
      'images/PineTools.com_files/row-2-column-6.png',
      'images/PineTools.com_files/row-3-column-1.png',
      'images/PineTools.com_files/row-3-column-2.png',
      'images/PineTools.com_files/row-3-column-3.png',
      'images/PineTools.com_files/row-3-column-4.png',
      'images/PineTools.com_files/row-3-column-5.png',
      'images/PineTools.com_files/row-3-column-6.png',
      'images/PineTools.com_files/row-4-column-1.png',
      'images/PineTools.com_files/row-4-column-2.png',
      'images/PineTools.com_files/row-4-column-3.png',
      'images/PineTools.com_files/row-4-column-4.png',
      'images/PineTools.com_files/row-4-column-5.png',
      'images/PineTools.com_files/row-4-column-6.png'
    ];

    let currentFrame = 0;
    let isDragging = false;
    let startX = 0;
    const threshold = 25;
    let autoRotateInterval;

    frames.forEach(src => {
      const img = new Image();
      img.src = src;
    });

    function updateFrame(targetFrame) {
      currentFrame = (targetFrame + frames.length) % frames.length;
      frame.src = frames[currentFrame];
    }

    function handleDrag(deltaX) {
      const steps = Math.floor(Math.abs(deltaX) / threshold);
      if (steps === 0) return;
      const direction = deltaX > 0 ? 1 : -1;
      updateFrame(currentFrame + direction * steps);
    }

    function stopAutoRotate() {
      clearInterval(autoRotateInterval);
    }

    function startAutoRotate() {
      stopAutoRotate();
      autoRotateInterval = setInterval(() => {
        updateFrame(currentFrame + 1);
      }, 200);
    }

    container.addEventListener('mousedown', (e) => {
      isDragging = true;
      startX = e.clientX;
      container.style.cursor = 'grabbing';
      stopAutoRotate();
      e.preventDefault();
    });

    document.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      const deltaX = e.clientX - startX;
      if (Math.abs(deltaX) > threshold) {
        handleDrag(deltaX);
        startX = e.clientX;
      }
    });

    document.addEventListener('mouseup', () => {
      if (!isDragging) return;
      isDragging = false;
      container.style.cursor = 'grab';
      setTimeout(startAutoRotate, 2000);
    });

    container.addEventListener('mouseleave', () => {
      if (!isDragging) return;
      isDragging = false;
      container.style.cursor = 'grab';
      setTimeout(startAutoRotate, 2000);
    });

    container.addEventListener('touchstart', (e) => {
      isDragging = true;
      startX = e.touches[0].clientX;
      container.style.cursor = 'grabbing';
      stopAutoRotate();
      e.preventDefault();
    }, { passive: false });

    container.addEventListener('touchmove', (e) => {
      if (!isDragging) return;
      const deltaX = e.touches[0].clientX - startX;
      if (Math.abs(deltaX) > threshold) {
        handleDrag(deltaX);
        startX = e.touches[0].clientX;
      }
      e.preventDefault();
    }, { passive: false });

    container.addEventListener('touchend', () => {
      if (!isDragging) return;
      isDragging = false;
      container.style.cursor = 'grab';
      setTimeout(startAutoRotate, 2000);
    });

    container.addEventListener('selectstart', e => e.preventDefault());
    container.addEventListener('dragstart', e => e.preventDefault());

    startAutoRotate();
  }

  if (document.getElementById('watch-360-container')) {
    init360Viewer();
  }
});

