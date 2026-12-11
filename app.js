/* ==========================================================================
   Vishal Ahirwar Portfolio — 3D Neon-Green Background Elements + 3D Slideshow
   ========================================================================== */

(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* 1. Scroll Progress & Navbar Active State */
  const navbar = document.getElementById('navbar');
  const scrollProgress = document.getElementById('scrollProgress');
  const navLinksEl = document.getElementById('navLinks');
  const menuToggle = document.getElementById('menuToggle');
  const navAnchors = Array.from(document.querySelectorAll('.nav-links a'));

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      navbar.classList.toggle('scrolled', y > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollProgress) {
        scrollProgress.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
      }

      const probe = y + 160;
      navAnchors.forEach((link) => {
        const id = link.getAttribute('href')?.slice(1);
        const target = id ? document.getElementById(id) : null;
        if (!target) return;
        const top = target.offsetTop;
        const bottom = top + target.offsetHeight;
        link.classList.toggle('active', probe >= top && probe < bottom);
      });
      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  menuToggle?.addEventListener('click', () => {
    const open = navLinksEl.classList.toggle('active');
    menuToggle.setAttribute('aria-expanded', String(open));
  });
  navAnchors.forEach((a) =>
    a.addEventListener('click', () => {
      navLinksEl.classList.remove('active');
      menuToggle?.setAttribute('aria-expanded', 'false');
    })
  );

  /* 2. 3D Scroll Reveal Observer */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll('.reveal-3d').forEach((el) => revealObserver.observe(el));

  /* 3. Global 3D Floating Neon-Green Elements (Three.js) */
  const initGlobal3DScene = () => {
    const canvas = document.getElementById('bg-3d-canvas');
    if (!canvas || typeof THREE === 'undefined' || prefersReducedMotion) return;

    try {
      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(window.innerWidth, window.innerHeight, false);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(50, window.innerWidth / Math.max(window.innerHeight, 1), 0.1, 100);
      camera.position.z = 11;

      const neonWireMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        wireframe: true,
        transparent: true,
        opacity: 0.065
      });
      const softWireMat = new THREE.MeshBasicMaterial({
        color: 0xa1a1aa,
        wireframe: true,
        transparent: true,
        opacity: 0.045
      });

      const shapes = [];

      // Floating 3D Torus Ring
      const torus = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.28, 12, 42), neonWireMat);
      torus.position.set(4.5, 1.8, -2);
      scene.add(torus);
      shapes.push({ mesh: torus, speedX: 0.16, speedY: 0.22, baseY: 1.8, amp: 0.4 });

      // Floating 3D Icosahedron
      const ico = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5, 1), softWireMat);
      ico.position.set(-4.8, -1.6, -3);
      scene.add(ico);
      shapes.push({ mesh: ico, speedX: -0.2, speedY: 0.15, baseY: -1.6, amp: 0.5 });

      // Floating 3D Octahedron
      const oct = new THREE.Mesh(new THREE.OctahedronGeometry(1.1, 0), neonWireMat);
      oct.position.set(1.2, -3.2, -4);
      scene.add(oct);
      shapes.push({ mesh: oct, speedX: 0.25, speedY: -0.18, baseY: -3.2, amp: 0.35 });

      // Floating 3D Neon Particle Field
      const count = 130;
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 24;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 16;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 12 - 2;
      }
      const particleGeo = new THREE.BufferGeometry();
      particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const particleMat = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.055,
        transparent: true,
        opacity: 0.42
      });
      const particles = new THREE.Points(particleGeo, particleMat);
      scene.add(particles);

      let mouseX = 0;
      let mouseY = 0;
      if (isFinePointer) {
        window.addEventListener('pointermove', (e) => {
          mouseX = (e.clientX / window.innerWidth - 0.5) * 0.9;
          mouseY = (e.clientY / window.innerHeight - 0.5) * 0.9;
        }, { passive: true });
      }

      window.addEventListener('resize', () => {
        renderer.setSize(window.innerWidth, window.innerHeight, false);
        camera.aspect = window.innerWidth / Math.max(window.innerHeight, 1);
        camera.updateProjectionMatrix();
      });

      const clock = new THREE.Clock();
      const animate = () => {
        requestAnimationFrame(animate);
        const t = clock.getElapsedTime();
        const scrollRatio = window.scrollY * 0.0012;

        shapes.forEach((item, idx) => {
          item.mesh.rotation.x = t * item.speedX + scrollRatio;
          item.mesh.rotation.y = t * item.speedY;
          item.mesh.position.y = item.baseY + Math.sin(t * 0.9 + idx) * item.amp;
        });

        particles.rotation.y = t * 0.03 + mouseX * 0.25;
        particles.rotation.x = -mouseY * 0.2 + scrollRatio * 0.4;

        camera.position.x += (mouseX * 0.8 - camera.position.x) * 0.03;
        camera.position.y += (-mouseY * 0.6 - camera.position.y) * 0.03;
        camera.lookAt(0, 0, -2);

        renderer.render(scene, camera);
      };
      animate();
    } catch {
      // Graceful fallback
    }
  };
  initGlobal3DScene();

  /* 4. Smooth 3D Pointer Tilt on Portrait & Skill Cards */
  if (isFinePointer && !prefersReducedMotion) {
    const profileStage = document.getElementById('profileStage');
    if (profileStage) {
      profileStage.addEventListener('pointermove', (e) => {
        const rect = profileStage.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        profileStage.style.transform = `rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
      });
      profileStage.addEventListener('pointerleave', () => {
        profileStage.style.transform = 'rotateY(0deg) rotateX(0deg)';
      });
    }

    document.querySelectorAll('[data-tilt]').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        card.style.transform = `perspective(900px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg) translateY(-6px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0)';
      });
    });
  }

  /* 5. Smooth 3D Slideshow (Mouse Wheel + Drag/Swipe + Auto-Slideshow) + Staggered Drive Loader */
  document.querySelectorAll('.slide-3d[data-drive-id]').forEach((slide, index) => {
    const id = slide.dataset.driveId;
    const img = slide.querySelector('.slide-media img');
    if (!id || !img) return;
    const primarySrc = `https://drive.google.com/thumbnail?id=${id}&sz=w1000`;
    let attempt = 0;

    // Stagger initial load slightly to avoid Google Drive 429 burst rate limits
    if (index > 5) {
      img.removeAttribute('src');
      setTimeout(() => { img.src = primarySrc; }, (index - 5) * 140);
    }

    img.addEventListener('error', () => {
      attempt += 1;
      if (attempt === 1) {
        setTimeout(() => { img.src = primarySrc; }, 900);
      } else if (attempt === 2) {
        img.src = `https://lh3.googleusercontent.com/d/${id}=w1000`;
      } else if (attempt === 3 && slide.dataset.mediaType === 'image') {
        img.src = `https://drive.google.com/uc?export=view&id=${id}`;
      } else {
        const mediaWrap = slide.querySelector('.slide-media');
        if (!mediaWrap) return;
        img.remove();
        const iframe = document.createElement('iframe');
        iframe.src = `https://drive.google.com/file/d/${id}/preview`;
        iframe.style.cssText = 'width:100%;height:100%;border:0;pointer-events:none;display:block;background:#0a0a0c;';
        iframe.setAttribute('tabindex', '-1');
        mediaWrap.prepend(iframe);
      }
    });
  });

  const previewModal = document.getElementById('previewModal');
  const previewModalBody = document.getElementById('previewModalBody');
  const previewClose = document.getElementById('previewClose');

  const openModalWithSlide = (slide) => {
    if (!previewModal || !previewModalBody) return;
    previewModalBody.innerHTML = '';
    const driveId = slide.dataset.driveId;
    const mediaType = slide.dataset.mediaType;
    const slideImg = slide.querySelector('.slide-media img');

    if (driveId && mediaType === 'video') {
      const iframe = document.createElement('iframe');
      iframe.className = 'modal-drive-frame';
      iframe.src = `https://drive.google.com/file/d/${driveId}/preview`;
      iframe.allow = 'autoplay; fullscreen';
      iframe.allowFullscreen = true;
      previewModalBody.appendChild(iframe);
    } else if (driveId) {
      const img = document.createElement('img');
      const loadedSrc = slideImg && slideImg.complete && slideImg.naturalWidth > 0 ? slideImg.src : '';
      img.src = loadedSrc || `https://drive.google.com/thumbnail?id=${driveId}&sz=w1200`;
      img.alt = 'Creative Post Preview';
      img.style.cssText = 'width:100%;max-height:84vh;object-fit:contain;display:block;background:#0b0b0d;';
      img.addEventListener('error', () => {
        if (loadedSrc && img.src !== loadedSrc) {
          img.src = loadedSrc;
        } else {
          previewModalBody.innerHTML = '';
          const iframe = document.createElement('iframe');
          iframe.className = 'modal-drive-frame is-post';
          iframe.src = `https://drive.google.com/file/d/${driveId}/preview`;
          previewModalBody.appendChild(iframe);
        }
      });
      previewModalBody.appendChild(img);
    } else {
      const clone = slide.cloneNode(true);
      clone.removeAttribute('style');
      clone.className = '';
      clone.style.width = '100%';
      previewModalBody.appendChild(clone);
    }
    previewModal.classList.add('open');
  };

  const closeModal = () => {
    if (previewModalBody) previewModalBody.innerHTML = '';
    previewModal?.classList.remove('open');
  };
  previewClose?.addEventListener('click', closeModal);
  previewModal?.addEventListener('click', (e) => {
    if (e.target === previewModal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  const pad2 = (n) => String(n).padStart(2, '0');

  document.querySelectorAll('[data-carousel-3d]').forEach((stage) => {
    const slides = Array.from(stage.querySelectorAll('.slide-3d'));
    if (!slides.length) return;

    const id = stage.id;
    const counterEl = document.querySelector(`[data-3d-counter="${id}"]`);
    const dotsWrap = document.querySelector(`[data-3d-dots="${id}"]`);

    let current = 0;
    let autoTimer = null;
    let isHovered = false;
    let isVisible = false;
    let wheelLock = false;

    const dots = slides.map((_, idx) => {
      const btn = document.createElement('button');
      btn.className = 'carousel-dot';
      btn.type = 'button';
      btn.setAttribute('aria-label', `Go to slide ${idx + 1}`);
      btn.addEventListener('click', () => goTo(idx));
      dotsWrap?.appendChild(btn);
      return btn;
    });

    const render = () => {
      const total = slides.length;
      const isMobile = window.innerWidth < 640;
      const spreadX = isMobile ? 195 : 305;

      slides.forEach((slide, idx) => {
        let offset = idx - current;
        if (offset > total / 2) offset -= total;
        if (offset < -total / 2) offset += total;

        const abs = Math.abs(offset);
        const isActive = offset === 0;
        slide.classList.toggle('is-active', isActive);

        if (abs > 2) {
          slide.style.opacity = '0';
          slide.style.pointerEvents = 'none';
          slide.style.transform = `translate3d(-50%, -50%, -320px) translateX(${offset * spreadX}px) scale(0.7)`;
          slide.style.zIndex = '1';
          return;
        }

        const translateX = offset * spreadX;
        const translateZ = isActive ? 75 : -95 * abs;
        const rotateY = offset * -20;
        const scale = isActive ? 1.05 : Math.max(0.76, 1 - abs * 0.14);

        slide.style.opacity = abs > 2 ? '0' : '1';
        slide.style.filter = isActive ? 'none' : `brightness(${abs === 1 ? 0.68 : 0.42})`;
        slide.style.pointerEvents = 'auto';
        slide.style.zIndex = String(20 - abs * 5);
        slide.style.transform = `translate3d(calc(-50% + ${translateX}px), -50%, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`;
      });

      if (counterEl) counterEl.textContent = `${pad2(current + 1)} / ${pad2(total)}`;
      dots.forEach((d, idx) => d.classList.toggle('active', idx === current));
    };

    const goTo = (index) => {
      const total = slides.length;
      current = ((index % total) + total) % total;
      render();
    };

    stage.addEventListener('wheel', (e) => {
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(delta) < 8) return;
      e.preventDefault();
      if (wheelLock) return;
      wheelLock = true;
      goTo(current + (delta > 0 ? 1 : -1));
      setTimeout(() => { wheelLock = false; }, 340);
    }, { passive: false });

    let dragStartX = 0;
    let dragged = false;
    stage.addEventListener('pointerdown', (e) => {
      dragStartX = e.clientX;
      dragged = false;
    });
    stage.addEventListener('pointermove', (e) => {
      if (e.buttons === 1 && Math.abs(e.clientX - dragStartX) > 20) {
        dragged = true;
      }
    });
    stage.addEventListener('pointerup', (e) => {
      const dx = e.clientX - dragStartX;
      if (Math.abs(dx) > 42) {
        goTo(current + (dx < 0 ? 1 : -1));
      }
    });

    slides.forEach((slide, idx) => {
      slide.addEventListener('click', () => {
        if (dragged) return;
        if (idx === current) openModalWithSlide(slide);
        else goTo(idx);
      });
    });

    const startAuto = () => {
      if (prefersReducedMotion || isHovered || !isVisible || autoTimer) return;
      autoTimer = setInterval(() => goTo(current + 1), 3600);
    };
    const stopAuto = () => {
      clearInterval(autoTimer);
      autoTimer = null;
    };

    stage.addEventListener('pointerenter', () => {
      isHovered = true;
      stopAuto();
    });
    stage.addEventListener('pointerleave', () => {
      isHovered = false;
      startAuto();
    });

    const visObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0].isIntersecting;
        if (isVisible) startAuto();
        else stopAuto();
      },
      { threshold: 0.18 }
    );
    visObserver.observe(stage);

    window.addEventListener('resize', render);
    render();
  });

  /* 6. Interactive WhatsApp Project Brief Form */
  const inquiryForm = document.getElementById('inquiryForm');
  inquiryForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('clientName').value.trim();
    const service = document.getElementById('serviceType').value;
    const details = document.getElementById('projectDetails').value.trim();
    const message = `Hi Vishal! I'm ${name}.\nProject Type: ${service}\nBrief: ${details}`;
    const url = `https://wa.me/919953538143?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener');
  });
})();
