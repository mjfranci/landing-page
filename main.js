document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const navLinks = document.querySelectorAll('.main-nav a');
  const sections = document.querySelectorAll('section');
  const header = document.querySelector('.site-header');

  // ==========================================================================
  // 1. Scroll Reveal Observer
  // ==========================================================================

  const revealOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target); // Reveal once
      }
    });
  }, revealOptions);

  // Observe all scroll reveal elements
  document.querySelectorAll('.reveal-on-scroll').forEach(el => {
    revealObserver.observe(el);
  });

  // ==========================================================================
  // 2. Header Scroll styling & Active Link Tracking
  // ==========================================================================

  window.addEventListener('scroll', () => {
    // Scroll header background transition
    if (window.scrollY > 50) {
      header.style.backgroundColor = 'rgba(15, 22, 34, 0.92)';
      header.style.padding = '0.75rem 0';
      header.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.3)';
    } else {
      header.style.backgroundColor = 'transparent';
      header.style.padding = '1.25rem 0';
      header.style.boxShadow = 'none';
    }

    // Scroll active navigation highlight
    let currentSectionId = '';
    
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 120;
      const sectionHeight = section.offsetHeight;
      if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
        currentSectionId = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      
      // Ignore subpage links starting with a filename rather than #
      if (href && !href.startsWith('#')) {
        return; 
      }
      
      const isActive = href === `#${currentSectionId}` || (currentSectionId === 'hero' && href === '#');
      link.classList.toggle('active', isActive);
    });
  });
});
