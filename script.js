const portfolio = {
  email: 'leistlygrace.dultra@nmsc.edu.ph',
  githubUsername: 'leistly',
  profilePhoto: 'assets/profile.png',
  cv: 'assets/CV.pdf',
  visitourUrl: 'https://visitour.argy.host',
  visitourScreenshot: 'assets/visitour.png',
  concerthubUrl: 'https://concerthub.argy.host',
  concerthubScreenshot: 'assets/concerthub.png'
};

// 1. Dark Mode Toggle with localStorage persistence
const themeToggle = document.getElementById('theme-toggle');

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
}

const savedTheme = localStorage.getItem('leistly-theme');
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
applyTheme(savedTheme || (prefersDark ? 'dark' : 'light'));

themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  localStorage.setItem('leistly-theme', next);
  applyTheme(next);
});

// 2. Profile Photo & Project Asset Graceful Fallbacks
const profilePhoto = document.getElementById('profile-photo');
const profileInitials = document.getElementById('profile-initials');

profilePhoto.addEventListener('error', () => {
  profilePhoto.hidden = true;
  profileInitials.hidden = false;
});

if (!portfolio.profilePhoto) {
  profilePhoto.hidden = true;
  profileInitials.hidden = false;
}

function enableLink(id, url) {
  if (!url) return false;
  const link = document.getElementById(id);
  if (!link) return false;
  link.href = url;
  link.hidden = false;
  return true;
}

function loadProjectScreenshot(screenshotPath, imageId, placeholderId) {
  if (!screenshotPath) return;
  const image = document.getElementById(imageId);
  const placeholder = document.getElementById(placeholderId);
  if (!image || !placeholder) return;

  image.addEventListener('load', () => {
    image.hidden = false;
    placeholder.hidden = true;
  });
  image.addEventListener('error', () => {
    image.hidden = true;
    placeholder.hidden = false;
  });
  image.src = screenshotPath;
}

enableLink('cv-link', portfolio.cv);

if (enableLink('visitour-link', portfolio.visitourUrl)) {
  document.getElementById('live-status').hidden = false;
}
loadProjectScreenshot(portfolio.visitourScreenshot, 'visitour-image', 'preview-placeholder');

if (enableLink('concerthub-link', portfolio.concerthubUrl)) {
  document.getElementById('concerthub-live-status').hidden = false;
}
loadProjectScreenshot(portfolio.concerthubScreenshot, 'concerthub-image', 'concerthub-placeholder');

// 3. Dynamic GitHub Repositories Fetcher (with localStorage cache + full 6-repo fallback)
const repoGrid = document.getElementById('repo-grid');

const fallbackRepos = [
  {
    name: 'handypro-hardware-inventory-system',
    html_url: 'https://github.com/leistly/handypro-hardware-inventory-system',
    description: 'Desktop hardware inventory management application built with Python, featuring user authentication, an analytics dashboard, real-time stock tracking, and modal-driven product CRUD operations.',
    language: 'Python',
    stargazers_count: 0,
    updated_at: '2026-12-15T00:00:00Z'
  },
  {
    name: 'concerthub',
    html_url: 'https://github.com/leistly/concerthub',
    description: 'Full-stack concert ticketing and event management platform built with PHP and MySQL, featuring role-based dashboards for customers, event organizers, and administrators, real-time ticket reservations, digital passes, and gate check-in scanning.',
    language: null,
    stargazers_count: 0,
    updated_at: '2026-12-15T00:00:00Z'
  },
  {
    name: 'visitour',
    html_url: 'https://github.com/leistly/visitour',
    description: 'A web-based 360° virtual tour platform featuring iPhone-based guided panorama capture, automated image stitching, interactive navigation, and virtual tour management.',
    language: null,
    stargazers_count: 0,
    updated_at: '2026-12-15T00:00:00Z'
  },
  {
    name: 'leistly.github.io',
    html_url: 'https://github.com/leistly/leistly.github.io',
    description: 'Personal IT portfolio of Leistly Grace Dultra.',
    language: 'HTML',
    stargazers_count: 0,
    updated_at: '2026-12-15T00:00:00Z'
  },
  {
    name: 'auto-fix',
    html_url: 'https://github.com/leistly/auto-fix',
    description: null,
    language: null,
    stargazers_count: 0,
    updated_at: '2026-04-15T00:00:00Z'
  },
  {
    name: 'auto-fix--lab',
    html_url: 'https://github.com/leistly/auto-fix--lab',
    description: null,
    language: 'JavaScript',
    stargazers_count: 0,
    updated_at: '2026-04-15T00:00:00Z'
  }
];

function renderRepos(list) {
  repoGrid.innerHTML = list.map(repo => {
    const updated = new Date(repo.updated_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    return `
      <a class="repo-card" href="${repo.html_url}" rel="noopener noreferrer" target="_blank">
        <div>
          <div class="repo-title">
            <span>${repo.name}</span>
            <span aria-hidden="true">↗</span>
          </div>
          <p class="repo-desc">${repo.description || 'Repository source code and documentation.'}</p>
        </div>
        <div class="repo-meta">
          <span class="repo-lang"><i class="lang-dot"></i> ${repo.language || 'Code'}</span>
          <span>★ ${repo.stargazers_count} · Updated ${updated}</span>
        </div>
      </a>
    `;
  }).join('');
}

async function loadGitHubRepos(username) {
  const cleanUser = (username || '').trim();
  if (!cleanUser) return;

  const cacheKey = `gh-repos-${cleanUser.toLowerCase()}`;
  const cached = localStorage.getItem(cacheKey);

  // Show cached or fallback repos immediately so there is never an error screen
  if (cached) {
    renderRepos(JSON.parse(cached));
  } else {
    renderRepos(fallbackRepos);
  }

  // Silently refresh from GitHub API in the background if rate limit allows
  try {
    const response = await fetch(`https://api.github.com/users/${encodeURIComponent(cleanUser)}/repos?sort=updated&per_page=6`);
    if (!response.ok) return;

    const repos = await response.json();
    const publicRepos = repos.filter(repo => !repo.fork).slice(0, 6);
    const list = publicRepos.length ? publicRepos : repos.slice(0, 6);

    if (list.length) {
      localStorage.setItem(cacheKey, JSON.stringify(list));
      renderRepos(list);
    }
  } catch {
    // Keep displaying cached or fallback repos silently
  }
}

loadGitHubRepos(portfolio.githubUsername);

// 4. Contact Form Submission (Real email delivery via Web3Forms, inline feedback only)
const contactForm = document.getElementById('contact-form');
const formAlert = document.getElementById('form-alert');
const formAlertText = document.getElementById('form-alert-text');
const formAlertIcon = formAlert.querySelector('span');

function showFormStatus(isSuccess, htmlMessage) {
  formAlertIcon.textContent = isSuccess ? '✓' : '!';
  formAlert.style.borderColor = isSuccess ? '' : '#ef4444';
  formAlertText.innerHTML = htmlMessage;
  formAlert.hidden = false;
}

contactForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  formAlert.hidden = true;

  const name = document.getElementById('sender-name').value.trim();
  const email = document.getElementById('sender-email').value.trim();
  const message = document.getElementById('sender-message').value.trim();

  if (!name || !email || !message || !email.includes('@')) {
    showFormStatus(false, '<strong>Missing details.</strong> Please enter your name, a valid email address, and a message.');
    return;
  }

  const submitBtn = contactForm.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Sending...';

  try {
    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: '7dfd3bc5-24c7-478b-b7f6-0b77c2a393db',
        subject: `Portfolio Inquiry from ${name}`,
        name,
        email,
        message
      })
    });

    const result = await response.json();
    if (result.success) {
      showFormStatus(
        true,
        `<strong>Message sent!</strong> Thank you, ${name}. Your message has been delivered and I'll get back to you at ${email} soon.`
      );
      contactForm.reset();
    } else {
      showFormStatus(
        false,
        '<strong>Could not send message.</strong> Please email me directly at <a href="mailto:leistlygrace.dultra@nmsc.edu.ph">leistlygrace.dultra@nmsc.edu.ph</a>.'
      );
    }
  } catch {
    showFormStatus(
      false,
      '<strong>Network error.</strong> Please email me directly at <a href="mailto:leistlygrace.dultra@nmsc.edu.ph">leistlygrace.dultra@nmsc.edu.ph</a>.'
    );
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = 'Send Message <span aria-hidden="true" class="arrow">→</span>';
  }
});

// 5. Accordion Auto-Open on Link Click & Scroll Reveal Animations
document.getElementById('details-link').addEventListener('click', () => {
  document.getElementById('visitour-details').open = true;
});

document.getElementById('concerthub-details-link').addEventListener('click', () => {
  document.getElementById('concerthub-details').open = true;
});

const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach(el => observer.observe(el));
} else {
  revealItems.forEach(el => el.classList.add('is-visible'));
}

// 6. Active Navigation Highlighting & Footer Year
document.getElementById('year').textContent = new Date().getFullYear();
const navLinks = [...document.querySelectorAll('.nav-links a')];
const sections = [...document.querySelectorAll('main > section')];

function updateNavigation() {
  let current = sections[0].id;
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= 125) current = section.id;
  }
  const root = document.documentElement;
  if (root.scrollHeight > innerHeight && innerHeight + scrollY >= root.scrollHeight - 3) {
    current = 'contact';
  }
  for (const link of navLinks) {
    const active = link.getAttribute('href') === '#' + current;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

window.addEventListener('scroll', updateNavigation, { passive: true });
window.addEventListener('resize', updateNavigation);
updateNavigation();
