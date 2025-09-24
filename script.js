function toggleMobileMenu() {
  const menuToggle = document.querySelector('.mobile-menu-toggle');
  const mobileMenu = document.getElementById('mobileMenu');
  
  menuToggle.classList.toggle('active');
  mobileMenu.classList.toggle('active');
}