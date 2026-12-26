(function () {
  document.getElementById('year').textContent = String(new Date().getFullYear());
  var menuButton = document.querySelector('.menu-toggle');
  var nav = document.getElementById('main-nav');
  var header = document.querySelector('.site-header');
  var scrollPending = false;
  function updateHeader() {
    var compact = window.scrollY > 32;
    header.classList.toggle('is-compact', compact);
    if (compact) {
      nav.classList.remove('is-open');
      menuButton.setAttribute('aria-expanded', 'false');
    }
    scrollPending = false;
  }
  window.addEventListener('scroll', function () {
    if (!scrollPending) {
      scrollPending = true;
      window.requestAnimationFrame(updateHeader);
    }
  }, { passive: true });
  updateHeader();
  menuButton.addEventListener('click', function () {
    var open = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!open));
    nav.classList.toggle('is-open', !open);
  });
  nav.addEventListener('click', function (event) {
    if (event.target.closest('a')) { nav.classList.remove('is-open'); menuButton.setAttribute('aria-expanded', 'false'); }
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
      nav.classList.remove('is-open');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.focus();
    }
  });
  var form = document.getElementById('inquiry-form');
  var status = document.getElementById('form-status');
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (!form.reportValidity()) return;
    var name = document.getElementById('name').value.trim();
    var email = document.getElementById('email').value.trim();
    var company = document.getElementById('company').value.trim();
    var challenge = document.getElementById('challenge').value.trim();
    var subject = 'ProblemFoundry inquiry — ' + (company || name);
    var body = 'Name: ' + name + '\nEmail: ' + email + '\nCompany / industry: ' + (company || 'Not specified') + '\n\nProblem / recurring process:\n' + challenge + '\n\nSent from problemfoundry.eu';
    var recipient = 'hello@problemfoundry.eu';
    var url = 'mailto:' + recipient + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    status.classList.add('is-ready');
    status.textContent = 'Draft prepared. Your email app should open now; press Send there to complete your inquiry. If it does not open, email ' + recipient + ' directly.';
    window.location.href = url;
  });
})();