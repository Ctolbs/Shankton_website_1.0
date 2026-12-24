// Email signup shown above the footer on home, location and guide pages.
// Posts to the Netlify form "newsletter", which is declared in /index.html.
(function () {
  const footer = document.querySelector('footer.footer');
  if (!footer || document.querySelector('.newsletter-form')) return;

  const section = document.createElement('section');
  section.className = 'section-newsletter';
  section.id = 'newsletter';
  section.innerHTML = `
    <div class="container-sm">
      <p class="eyebrow">The Journal</p>
      <h2 style="color:var(--bone);margin-top:16px;">Not ready to book yet?</h2>
      <p style="color:rgba(245,241,232,0.7);margin-top:16px;font-size:15px;">Leave your email. We'll write when there's something worth knowing about the coast or the houses.</p>
      <form class="newsletter-form">
        <input type="text" name="bot-field" style="display:none" tabindex="-1" autocomplete="off" aria-hidden="true">
        <input type="email" name="email" class="newsletter-input" placeholder="Your email" aria-label="Your email" autocomplete="email" required>
        <button class="newsletter-btn" type="submit">Subscribe</button>
      </form>
      <p class="newsletter-status" role="status" style="color:var(--sand);font-size:14px;margin-top:20px;"></p>
    </div>`;
  footer.parentNode.insertBefore(section, footer);

  const form = section.querySelector('form');
  const btn = form.querySelector('button');
  const status = section.querySelector('.newsletter-status');
  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    btn.disabled = true;
    status.textContent = '';
    const data = new URLSearchParams(new FormData(form));
    data.set('form-name', 'newsletter');
    data.set('page', location.pathname);
    try {
      const res = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: data.toString(),
      });
      if (!res.ok) throw new Error(String(res.status));
      form.style.display = 'none';
      status.textContent = "You're in. We'll be in touch when something's worth saying.";
    } catch {
      btn.disabled = false;
      status.textContent = "That didn't go through. Please try again, or email contact@shankton.com.";
    }
  });
}());
