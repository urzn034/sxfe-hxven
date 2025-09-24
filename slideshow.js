let slideIndex = 1;
let isTransitioning = false;
const totalSlides = document.getElementsByClassName("slide").length;

// Initialize slideshow
initSlideshow();

function initSlideshow() {
  const slides = document.getElementsByClassName("slide");
  const slideshowContainer = document.querySelector('.slideshow-container');
  
  // Create slides wrapper for smooth transitions
  const slidesWrapper = document.createElement('div');
  slidesWrapper.className = 'slides-wrapper';
  slidesWrapper.style.cssText = `
    display: flex;
    width: ${totalSlides * 100}%;
    height: 100%;
    transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
    will-change: transform;
  `;
  
  // Move all slides into wrapper and set their width
  for (let i = 0; i < slides.length; i++) {
    slides[i].style.cssText = `
      width: ${100 / totalSlides}%;
      flex-shrink: 0;
      display: block;
    `;
  }
  
  // Wrap existing slides
  while (slideshowContainer.firstChild && slideshowContainer.firstChild !== slideshowContainer.querySelector('.prev') && slideshowContainer.firstChild !== slideshowContainer.querySelector('.next')) {
    if (slideshowContainer.firstChild.classList && slideshowContainer.firstChild.classList.contains('slide')) {
      slidesWrapper.appendChild(slideshowContainer.firstChild);
    } else {
      slideshowContainer.removeChild(slideshowContainer.firstChild);
    }
  }
  
  // Insert wrapper before navigation arrows
  const prevButton = slideshowContainer.querySelector('.prev');
  slideshowContainer.insertBefore(slidesWrapper, prevButton);
  
  // Show initial slide
  updateSlidePosition();
  updateDots();
}

// Next/Prev function
function plusSlides(n) {
  if (isTransitioning) return;
  
  const newIndex = slideIndex + n;
  
  if (newIndex > totalSlides) {
    slideIndex = 1;
  } else if (newIndex < 1) {
    slideIndex = totalSlides;
  } else {
    slideIndex = newIndex;
  }
  
  showSlide();
}

// Dot control
function currentSlide(n) {
  if (isTransitioning || n === slideIndex) return;
  slideIndex = n;
  showSlide();
}

// Show slide with smooth transition
function showSlide() {
  isTransitioning = true;
  
  updateSlidePosition();
  updateDots();
  
  // Re-enable transitions after animation completes
  setTimeout(() => {
    isTransitioning = false;
  }, 600); // Match CSS transition duration
}

// Update slide position
function updateSlidePosition() {
  const slidesWrapper = document.querySelector('.slides-wrapper');
  const translateX = -((slideIndex - 1) * (100 / totalSlides));
  
  if (slidesWrapper) {
    slidesWrapper.style.transform = `translateX(${translateX}%)`;
  }
}

// Update dots
function updateDots() {
  const dots = document.getElementsByClassName("dot");
  
  // Remove active class from all dots
  for (let i = 0; i < dots.length; i++) {
    dots[i].classList.remove("active");
  }
  
  // Add active class to current dot
  if (dots[slideIndex - 1]) {
    dots[slideIndex - 1].classList.add("active");
  }
}

// Auto slide functionality
let autoSlideInterval;

function startAutoSlide() {
  autoSlideInterval = setInterval(() => {
    plusSlides(1);
  }, 5000); // 5 seconds
}

function stopAutoSlide() {
  clearInterval(autoSlideInterval);
}

// Initialize auto slide
startAutoSlide();

// Pause auto slide on hover
const slideshowContainer = document.querySelector('.slideshow-container');
if (slideshowContainer) {
  slideshowContainer.addEventListener('mouseenter', stopAutoSlide);
  slideshowContainer.addEventListener('mouseleave', startAutoSlide);
}

// Keyboard navigation
document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') {
    plusSlides(-1);
  } else if (e.key === 'ArrowRight') {
    plusSlides(1);
  }
});

// Touch/Swipe support
let touchStartX = 0;
let touchEndX = 0;
let touchStartY = 0;
let touchEndY = 0;

if (slideshowContainer) {
  slideshowContainer.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
  }, { passive: true });

  slideshowContainer.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    touchEndY = e.changedTouches[0].screenY;
    handleSwipe();
  }, { passive: true });
}

function handleSwipe() {
  const swipeThreshold = 50;
  const swipeDistanceX = touchEndX - touchStartX;
  const swipeDistanceY = Math.abs(touchEndY - touchStartY);
  
  // Only trigger swipe if horizontal movement is greater than vertical
  if (Math.abs(swipeDistanceX) > swipeThreshold && Math.abs(swipeDistanceX) > swipeDistanceY) {
    if (swipeDistanceX > 0) {
      plusSlides(-1); // Swipe right - previous slide
    } else {
      plusSlides(1);  // Swipe left - next slide
    }
  }
}

// Intersection Observer for performance optimization
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        startAutoSlide();
      } else {
        stopAutoSlide();
      }
    });
  });
  
  if (slideshowContainer) {
    observer.observe(slideshowContainer);
  }
}