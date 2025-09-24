document.addEventListener('DOMContentLoaded', function() {
  // Modal functionality variables
  const modal = document.getElementById('previewModal');
  const closeBtn = document.getElementById('closeBtn');
  const imageContainer = document.querySelector('.image-container');
  const thumbnailContainer = document.getElementById('thumbnailContainer');
  const mainContent = document.querySelector('.main-content');

  // Layout toggle variables
  const layoutToggle = document.getElementById('layoutToggle');
  const galleryGrid = document.getElementById('galleryGrid');
  const layoutIcon = document.getElementById('layoutIcon');

  if (closeBtn) {
    closeBtn.innerHTML = 'X';
  }
  
  // Modal variables
  let currentImages = [];
  let captionToggleBtn = null;
  let contentInfo = null;
  let captionVisible = true;
  let originalScrollPosition = 0;
  let isTransitioning = false;
  let lastScrollTop = 0;
  let transitionStarted = false;
  let transitionProgress = 0;

  // Layout toggle variables
  let currentLayout = 1; // 1 = grid layout, 2 = vertical layout
  let isLayoutTransitioning = false; // Prevent blink effect

  // ========== MODAL FUNCTIONS ==========

  function getScrollbarWidth() {
    return window.innerWidth - document.documentElement.clientWidth;
  }

  function storeOriginalScrollPosition() {
    originalScrollPosition = window.pageYOffset || document.documentElement.scrollTop;
  }

  function calculateTransitionProgress(scrollTop, scrollHeight, clientHeight) {
    const maxScroll = scrollHeight - clientHeight;
    const scrollProgress = scrollTop / maxScroll;
    const transitionStart = 0.70;
    const transitionEnd = 0.95;
    if (scrollProgress < transitionStart) {
      return 0;
    } else if (scrollProgress > transitionEnd) {
      return 1;
    } else {
      return (scrollProgress - transitionStart) / (transitionEnd - transitionStart);
    }
  }

  function applyScrollTransition(progress) {
    const translateY = progress * -100;
    const opacity = 1 - (progress * 0.3);
    const scale = 1 - (progress * 0.05);
    
    modal.style.transform = `translateY(${translateY}vh)`;
    modal.style.opacity = opacity;
    
    if (mainContent) {
      mainContent.style.transform = `translateY(${translateY * 0.5}vh) scale(${scale})`;
      mainContent.style.opacity = opacity;
    }
    
    transitionProgress = progress;
    if (progress >= 1) {
      completeTransition();
    }
  }

  function completeTransition() {
    if (isTransitioning) return;
    isTransitioning = true;

    modal.style.transition = 'all 0.3s ease-out';
    modal.style.transform = 'translateY(-100vh)';
    modal.style.opacity = '0';

    setTimeout(() => {
      // Reset body scroll
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.overflow = '';
      document.body.style.width = '';
      document.body.style.paddingRight = '';

      window.scrollTo(0, originalScrollPosition);

      modal.style.display = 'none';
      modal.classList.remove('show');
      modal.style.transform = 'translateY(0)';
      modal.style.opacity = '1';
      modal.style.transition = '';

      if (mainContent) {
        mainContent.style.transform = '';
        mainContent.style.opacity = '';
        mainContent.style.transition = '';
      }

      modal.removeEventListener('scroll', handleScrollTransition);
      imageContainer.innerHTML = '';
      thumbnailContainer.innerHTML = '';

      if (captionToggleBtn) {
        captionToggleBtn.remove();
        captionToggleBtn = null;
      }

      contentInfo = null;
      isTransitioning = false;
      transitionStarted = false;
      transitionProgress = 0;
    }, 300);
  }

  function handleScrollTransition() {
    if (isTransitioning) return;
    const scrollTop = modal.scrollTop;
    const scrollHeight = modal.scrollHeight;
    const clientHeight = modal.clientHeight;
    const progress = calculateTransitionProgress(scrollTop, scrollHeight, clientHeight);
    
    if (progress > 0) {
      if (!transitionStarted) {
        transitionStarted = true;
        modal.style.scrollBehavior = 'auto';
      }
      applyScrollTransition(progress);
    } else {
      if (transitionStarted && progress === 0) {
        transitionStarted = false;
        modal.style.scrollBehavior = 'smooth';
        applyScrollTransition(0);
      }
    }
    lastScrollTop = scrollTop;
  }

  function closeModal() {
    if (isTransitioning) return;
    modal.classList.add('modal-closing');
    
    setTimeout(() => {
      modal.style.display = 'none';
      modal.classList.remove('show', 'modal-closing');

      // Reset body scroll
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.overflow = '';
      document.body.style.width = '';
      document.body.style.paddingRight = '';

      modal.removeEventListener('scroll', handleScrollTransition);
      window.scrollTo(0, originalScrollPosition);

      modal.style.transform = 'translateY(0)';
      modal.style.opacity = '1';
      if (mainContent) {
        mainContent.style.transform = '';
        mainContent.style.opacity = '';
      }

      imageContainer.innerHTML = '';
      thumbnailContainer.innerHTML = '';

      if (captionToggleBtn) {
        captionToggleBtn.remove();
        captionToggleBtn = null;
      }

      contentInfo = null;
      transitionStarted = false;
      transitionProgress = 0;
    }, 500);
  }

  function createCaptionToggle() {
    captionToggleBtn = document.createElement('button');
    captionToggleBtn.className = 'caption-toggle';
    captionToggleBtn.innerHTML = 'i';
    captionToggleBtn.setAttribute('aria-label', 'Toggle caption visibility');
    captionToggleBtn.title = 'Show Caption';
    
    const modalHeader = document.querySelector('.modal-header');
    modalHeader.appendChild(captionToggleBtn);
    captionToggleBtn.addEventListener('click', toggleCaption);
  }

  function toggleCaption() {
    if (!contentInfo) return;
    captionVisible = !captionVisible;
    if (captionVisible) {
      contentInfo.classList.remove('hidden');
      captionToggleBtn.innerHTML = '×';
      captionToggleBtn.classList.add('active');
      captionToggleBtn.title = 'Hide Caption';
    } else {
      contentInfo.classList.add('hidden');
      captionToggleBtn.innerHTML = 'i';
      captionToggleBtn.classList.remove('active');
      captionToggleBtn.title = 'Show Caption';
    }
  }

  function isMobile() {
    return window.innerWidth <= 768;
  }

  function openModal(images, title, description) {
    currentImages = images;
    storeOriginalScrollPosition();
    imageContainer.innerHTML = '';
    thumbnailContainer.innerHTML = '';

    if (captionToggleBtn) {
      captionToggleBtn.remove();
      captionToggleBtn = null;
    }

    createMainImages(images, title, description);
    createThumbnails(images);

    if (isMobile()) {
      captionVisible = false;
      createCaptionToggle();
    } else {
      captionVisible = true;
    }

    // Lock body + kompensasi scrollbar
    const scrollBarCompensation = getScrollbarWidth() + 'px';
    document.body.style.paddingRight = scrollBarCompensation;
    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = `-${originalScrollPosition}px`;
    document.body.style.width = '100%';

    modal.style.display = 'block';
    modal.classList.add('show');
    modal.scrollTop = 0;

    transitionStarted = false;
    transitionProgress = 0;
    lastScrollTop = 0;

    if (contentInfo) {
      if (captionVisible) {
        contentInfo.classList.remove('hidden');
      } else {
        contentInfo.classList.add('hidden');
      }
    }

    modal.addEventListener('scroll', handleScrollTransition);
    updateActiveThumbnail(0);
  }

  function createMainImages(images, title, description) {
    images.forEach((imageSrc, index) => {
      const img = document.createElement('img');
      img.src = imageSrc;
      img.alt = `Image ${index + 1}`;
      img.className = 'main-image';
      img.dataset.index = index;
      observeImage(img, index);
      imageContainer.appendChild(img);
    });

    contentInfo = document.createElement('div');
    contentInfo.className = 'content-info';
    const titleElement = document.createElement('h2');
    titleElement.textContent = title;
    const descElement = document.createElement('div');
    descElement.className = 'description';
    descElement.innerHTML = formatDescription(description);
    contentInfo.appendChild(titleElement);
    contentInfo.appendChild(descElement);
    imageContainer.appendChild(contentInfo);
  }

  function createThumbnails(images) {
    images.forEach((imageSrc, index) => {
      const thumbnail = document.createElement('img');
      thumbnail.src = imageSrc;
      thumbnail.alt = `Thumbnail ${index + 1}`;
      thumbnail.dataset.index = index;
      thumbnail.addEventListener('click', () => scrollToImage(index));
      thumbnailContainer.appendChild(thumbnail);
    });
  }

  function scrollToImage(index) {
    if (transitionStarted) return;
    const targetImage = imageContainer.querySelector(`[data-index="${index}"]`);
    if (targetImage) {
      const modalRect = modal.getBoundingClientRect();
      const imageRect = targetImage.getBoundingClientRect();
      const scrollTop = modal.scrollTop + imageRect.top - modalRect.top - 80;
      smoothScrollTo(modal, scrollTop, 600);
      updateActiveThumbnail(index);
    }
  }

  function smoothScrollTo(element, target, duration) {
    if (transitionStarted) return;
    const start = element.scrollTop;
    const distance = target - start;
    const startTime = performance.now();
    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1;
    }
    function scroll() {
      if (transitionStarted) return;
      const currentTime = performance.now();
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easeInOutCubic(progress);
      element.scrollTop = start + distance * easedProgress;
      if (progress < 1) {
        requestAnimationFrame(scroll);
      }
    }
    requestAnimationFrame(scroll);
  }

  function updateActiveThumbnail(activeIndex) {
    const thumbnails = thumbnailContainer.querySelectorAll('img');
    const mainImages = imageContainer.querySelectorAll('.main-image');
    thumbnails.forEach((thumb, index) => {
      thumb.classList.toggle('active', index === activeIndex);
    });
    mainImages.forEach((img, index) => {
      img.classList.toggle('highlight', index === activeIndex);
    });
  }

  function observeImage(img, index) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && entry.intersectionRatio > 0.5 && !transitionStarted) {
          updateActiveThumbnail(index);
        }
      });
    }, {
      root: modal,
      threshold: [0.5]
    });
    observer.observe(img);
  }

  function formatDescription(desc) {
    if (!desc) return '';
    const parts = desc.split(/(::|\s*;\s*)/).filter(part => part.trim() !== '' && part !== '::' && !part.match(/^\s*;\s*$/));
    let formattedDesc = '<ul>';
    parts.forEach((part, index) => {
      const trimmedPart = part.trim();
      if (trimmedPart) {
        const hasGap = index > 0 && (
          trimmedPart.toLowerCase().includes('canvas') ||
          trimmedPart.toLowerCase().includes('genre') ||
          trimmedPart.toLowerCase().includes('characters')
        );
        if (hasGap) {
          formattedDesc += '<li class="desc-gap"></li>';
        }
        formattedDesc += `<li>${trimmedPart}</li>`;
      }
    });
    formattedDesc += '</ul>';
    return formattedDesc;
  }

  function preloadImages(images) {
    images.forEach(imageSrc => {
      const img = new Image();
      img.src = imageSrc;
    });
  }

  // ========== LAYOUT TOGGLE FUNCTIONS ==========

  // Load saved layout preference from localStorage (if available)
  const savedLayout = localStorage.getItem('galleryLayout');
  if (savedLayout) {
    currentLayout = parseInt(savedLayout);
    if (currentLayout === 2) {
      switchToLayout2();
    }
  }

  function switchToLayout1() {
  if (isLayoutTransitioning) return;
  isLayoutTransitioning = true;
  
  // Disable CSS transitions temporarily to prevent zoom effects
  galleryGrid.style.transition = 'none';
  
  // Quick fade out
  galleryGrid.style.opacity = '0';
  
  setTimeout(() => {
    // Change layout instantly
    galleryGrid.classList.remove('layout-2');
    layoutToggle.classList.remove('layout-2');
    layoutIcon.className = 'fas fa-th';
    
    // Force reflow to ensure layout change is applied
    galleryGrid.offsetHeight;
    
    // Re-enable transitions and fade in
    galleryGrid.style.transition = 'opacity 0.3s ease';
    galleryGrid.style.opacity = '1';
    
    setTimeout(() => {
      // Clean up
      galleryGrid.style.transition = '';
      isLayoutTransitioning = false;
    }, 300);
  }, 150);
}

function switchToLayout2() {
  if (isLayoutTransitioning) return;
  isLayoutTransitioning = true;

  galleryGrid.style.transition = 'none';
  galleryGrid.style.opacity = '0';
  
  setTimeout(() => {
    galleryGrid.classList.add('layout-2');
    layoutToggle.classList.add('layout-2');
    layoutIcon.className = 'fas fa-th-list';

    galleryGrid.offsetHeight;
    galleryGrid.style.transition = 'opacity 0.3s ease';
    galleryGrid.style.opacity = '1';
    
    setTimeout(() => {
      // Clean up
      galleryGrid.style.transition = '';
      isLayoutTransitioning = false;
    }, 300);
  }, 150);
}

  function handleSwipeGesture() {
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;
    const minSwipeDistance = 100;
    
    // Only trigger layout change on horizontal swipes when not in modal
    if (Math.abs(deltaX) > minSwipeDistance && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (!document.querySelector('.modal.show')) {
        // Swipe left: switch to layout 2, Swipe right: switch to layout 1
        if (deltaX < 0 && currentLayout === 1) {
          layoutToggle.click();
        } else if (deltaX > 0 && currentLayout === 2) {
          layoutToggle.click();
        }
      }
    }
  }

  // ========== EVENT LISTENERS ==========

  // Gallery item click events
  document.querySelectorAll('.gallery-item').forEach(item => {
    item.addEventListener('click', function(e) {
      e.preventDefault();
      let images = [];
      if (this.dataset.images) {
        try {
          images = JSON.parse(this.dataset.images);
        } catch (error) {
          const imgElement = this.querySelector('img');
          if (imgElement) {
            images = [imgElement.src];
          }
        }
      } else {
        const imgElement = this.querySelector('img');
        if (imgElement) {
          images = [imgElement.src];
        }
      }
      const title = this.querySelector('.item-overlay h3')?.textContent || 
                   this.querySelector('.item-desc h3')?.textContent || 'Untitled';
      const description = this.dataset.desc || '';
      if (images.length > 0) {
        openModal(images, title, description);
      }
    });
  });

  // Layout toggle event listeners
  if (layoutToggle) {
    layoutToggle.addEventListener('click', function() {
      if (isLayoutTransitioning) return; // Prevent rapid clicking
      
      if (currentLayout === 1) {
        switchToLayout2();
        currentLayout = 2;
      } else {
        switchToLayout1();
        currentLayout = 1;
      }
      
      // Save layout preference
      localStorage.setItem('galleryLayout', currentLayout.toString());
    });

    // Add hover effect for layout toggle button
    layoutToggle.addEventListener('mouseenter', function() {
      this.style.transform = 'scale(1.1)';
    });
    
    layoutToggle.addEventListener('mouseleave', function() {
      this.style.transform = 'scale(1)';
    });
  }

  // Modal event listeners
  if (closeBtn) {
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeModal();
    });
  }

  if (modal) {
    modal.addEventListener('click', function(e) {
      if (e.target === modal) {
        closeModal();
      }
    });

    modal.addEventListener('contextmenu', function(e) {
      if (e.target.tagName === 'IMG') {
        e.preventDefault();
      }
    });
  }

  // Window resize handler
  let resizeTimer;
  window.addEventListener('resize', function() {
    // Modal resize handling
    if (modal && modal.classList.contains('show')) {
      if (isMobile() && !captionToggleBtn) {
        captionVisible = false;
        createCaptionToggle();
        if (contentInfo) {
          contentInfo.classList.add('hidden');
        }
      } else if (!isMobile() && captionToggleBtn) {
        captionToggleBtn.remove();
        captionToggleBtn = null;
        if (contentInfo) {
          contentInfo.classList.remove('hidden');
          captionVisible = true;
        }
      }
    }

    // Layout resize handling
    if (galleryGrid) {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        // Refresh layout styles after resize
        if (currentLayout === 2) {
          galleryGrid.classList.add('layout-2');
        } else {
          galleryGrid.classList.remove('layout-2');
        }
      }, 100);
    }
  });

  // Keyboard event listeners
  document.addEventListener('keydown', function(e) {
    // Escape key for modal
    if (e.key === 'Escape' && modal && modal.classList.contains('show')) {
      closeModal();
    }

    // L key for layout toggle
    if ((e.key === 'l' || e.key === 'L') && layoutToggle) {
      if (!document.querySelector('.modal.show') && !isLayoutTransitioning) {
        layoutToggle.click();
      }
    }

    // Arrow keys for modal navigation
    if (modal && modal.classList.contains('show') && !transitionStarted) {
      const activeThumbnail = thumbnailContainer.querySelector('.active');
      if (!activeThumbnail) return;
      const currentIndex = parseInt(activeThumbnail.dataset.index);
      const totalImages = currentImages.length;
      if (e.key === 'ArrowUp' && currentIndex > 0) {
        e.preventDefault();
        scrollToImage(currentIndex - 1);
      } else if (e.key === 'ArrowDown' && currentIndex < totalImages - 1) {
        e.preventDefault();
        scrollToImage(currentIndex + 1);
      }
    }
  });

  // Touch events
  let touchStartY = 0;
  let touchStartX = 0;
  let touchEndX = 0;
  let touchEndY = 0;

  // Modal touch events
  if (modal) {
    modal.addEventListener('touchstart', function(e) {
      if (!transitionStarted) {
        touchStartY = e.touches[0].clientY;
      }
    }, { passive: true });

    modal.addEventListener('touchend', function(e) {
      if (transitionStarted) return;
      const touchEndY = e.changedTouches[0].clientY;
      const deltaY = touchStartY - touchEndY;
      if (Math.abs(deltaY) > 50) {
        const activeThumbnail = thumbnailContainer.querySelector('.active');
        if (!activeThumbnail) return;
        const currentIndex = parseInt(activeThumbnail.dataset.index);
        const totalImages = currentImages.length;
        if (deltaY > 0 && currentIndex < totalImages - 1) {
          scrollToImage(currentIndex + 1);
        } else if (deltaY < 0 && currentIndex > 0) {
          scrollToImage(currentIndex - 1);
        }
      }
    }, { passive: true });
  }

  // Layout swipe gesture events
  document.addEventListener('touchstart', function(e) {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
  }, { passive: true });
  
  document.addEventListener('touchend', function(e) {
    touchEndX = e.changedTouches[0].screenX;
    touchEndY = e.changedTouches[0].screenY;
    handleSwipeGesture();
  }, { passive: true });
}); 

