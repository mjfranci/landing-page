document.addEventListener('DOMContentLoaded', () => {
  // Constants and State
  let agentsData = [];
  let activeFilter = 'All';

  // DOM Elements
  const showcaseGrid = document.getElementById('showcase-grid');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const navLinks = document.querySelectorAll('.main-nav a');
  const sections = document.querySelectorAll('section');
  const header = document.querySelector('.site-header');

  // ==========================================================================
  // 1. Fetch and Render Agents
  // ==========================================================================
  
  async function fetchAgents() {
    try {
      showLoading();
      // Fetch directly from static JSON file path for GitHub Pages compatibility
      const response = await fetch('data/agents.json');
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      agentsData = await response.json();
      renderAgents(agentsData);
    } catch (error) {
      console.error('Failed to fetch agents:', error);
      showError();
    }
  }

  function renderAgents(agents) {
    showcaseGrid.innerHTML = '';
    
    if (agents.length === 0) {
      showcaseGrid.innerHTML = `
        <div class="showcase-loading">
          <p>No agents found matching this category.</p>
        </div>
      `;
      return;
    }

    agents.forEach((agent, index) => {
      const card = document.createElement('a');
      const categoryClass = agent.category.toLowerCase();
      
      card.className = `agent-card ${categoryClass}-card`;
      card.href = agent.githubUrl || '#';
      card.target = '_blank';
      card.rel = 'noopener noreferrer';
      card.style.opacity = '0';
      card.style.transform = 'translateY(15px)';
      card.setAttribute('data-category', agent.category);

      // Unique SVG arrow icon for each card
      card.innerHTML = `
        <div class="agent-header">
          <h3 class="agent-name">${agent.name}</h3>
          <span class="category-badge badge-${categoryClass}">${agent.category}</span>
        </div>
        <p class="agent-description">${agent.description}</p>
        <div class="agent-footer">
          <span class="agent-link-arrow">
            View Project
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </span>
        </div>
      `;

      showcaseGrid.appendChild(card);

      // Staggered layout entrance animation
      setTimeout(() => {
        card.style.transition = 'opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1), transform 0.6s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.3s ease, box-shadow 0.3s ease';
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
      }, index * 80);
    });
  }

  // Show loading spinner
  function showLoading() {
    showcaseGrid.innerHTML = `
      <div class="showcase-loading">
        <span class="spinner" aria-hidden="true"></span>
        <p>Loading the showcase...</p>
      </div>
    `;
  }

  // Show error states
  function showError() {
    showcaseGrid.innerHTML = `
      <div class="showcase-loading">
        <p style="color: var(--accent-sienna);">Failed to load agents from the studio.</p>
        <button id="retry-btn" class="cta-secondary" style="margin-top: 1rem; padding: 0.6rem 1.5rem;">Retry Connection</button>
      </div>
    `;
    
    // Attach listener to retry button
    const retryBtn = document.getElementById('retry-btn');
    if (retryBtn) {
      retryBtn.addEventListener('click', fetchAgents);
    }
  }

  // ==========================================================================
  // 2. Client-side Filtering
  // ==========================================================================

  function filterAgents(category) {
    activeFilter = category;
    
    // Update active filter button state
    filterBtns.forEach(btn => {
      const isCurrent = btn.textContent.trim() === category;
      btn.classList.toggle('active', isCurrent);
      btn.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
    });

    // Filter list and trigger animated re-render
    const cards = showcaseGrid.querySelectorAll('.agent-card');
    let delay = 0;

    cards.forEach((card) => {
      const cardCategory = card.getAttribute('data-category');
      const shouldShow = (category === 'All' || cardCategory === category);
      
      if (shouldShow) {
        card.style.display = 'flex';
        // Minor delay to stagger re-entries
        setTimeout(() => {
          card.style.opacity = '1';
          card.style.transform = 'translateY(0)';
        }, delay);
        delay += 60;
      } else {
        card.style.opacity = '0';
        card.style.transform = 'translateY(15px)';
        // Wait for fadeout animation before hiding
        setTimeout(() => {
          if (activeFilter !== 'All' && cardCategory !== activeFilter) {
            card.style.display = 'none';
          }
        }, 300);
      }
    });
  }

  // Attach filter buttons click listener
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const category = btn.textContent.trim();
      filterAgents(category);
    });
  });

  // Wire up footer filter quicklinks
  const footerFilterLinks = document.querySelectorAll('.footer-filter-link');
  footerFilterLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const category = link.getAttribute('data-filter');
      filterAgents(category);
    });
  });

  // ==========================================================================
  // 3. Scroll Reveal Observer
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
  // 4. Header Scroll styling & Active Link Tracking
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
      const isActive = href === `#${currentSectionId}` || (currentSectionId === 'hero' && href === '#');
      link.classList.toggle('active', isActive);
    });
  });

  // Initialize Showcase Fetch
  fetchAgents();
});
