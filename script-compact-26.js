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
  // Ease in-page navigation while leaving wheel and touch scrolling native.
  var sectionFrame = 0;
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function stopSectionScroll() {
    if (sectionFrame) window.cancelAnimationFrame(sectionFrame);
    sectionFrame = 0;
    document.documentElement.classList.remove('is-section-scrolling');
  }
  document.addEventListener('click', function (event) {
    var link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || reducedMotion.matches) return;
    var hash = link.getAttribute('href');
    var target = document.getElementById(hash.slice(1));
    if (!target || hash === '#main-content') return;
    event.preventDefault();
    stopSectionScroll();
    document.documentElement.classList.add('is-section-scrolling');
    var start = window.scrollY;
    var offset = hash === '#top' ? 0 : (parseFloat(getComputedStyle(target).scrollMarginTop) || 0);
    var end = hash === '#top' ? 0 : Math.max(0, Math.min(
      start + target.getBoundingClientRect().top - offset,
      document.documentElement.scrollHeight - window.innerHeight
    ));
    var distance = end - start;
    var duration = Math.min(1400, Math.max(700, Math.abs(distance) * .32));
    var started;
    if (window.location.hash !== hash) window.history.pushState(null, '', hash);
    function frame(time) {
      if (started === undefined) started = time;
      var progress = Math.min(1, (time - started) / duration);
      var eased = progress < .5 ? 4 * progress * progress * progress :
        1 - Math.pow(-2 * progress + 2, 3) / 2;
      window.scrollTo(0, start + distance * eased);
      if (progress < 1) sectionFrame = window.requestAnimationFrame(frame);
      else {
        stopSectionScroll();
        if (event.detail === 0) {
          target.setAttribute('tabindex', '-1');
          target.focus({ preventScroll:true });
        }
      }
    }
    sectionFrame = window.requestAnimationFrame(frame);
  });
  window.addEventListener('wheel', stopSectionScroll, { passive:true });
  window.addEventListener('touchstart', stopSectionScroll, { passive:true });
  window.addEventListener('popstate', stopSectionScroll);
  window.addEventListener('keydown', function (event) {
    if (['Escape','ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].indexOf(event.key) !== -1) stopSectionScroll();
  });
  var form = document.getElementById('inquiry-form');
  var status = document.getElementById('form-status');
  // Use English inline messages regardless of the browser language.
  form.noValidate = true;
  var fields = ['name', 'email', 'challenge'].map(function (id) {
    return document.getElementById(id);
  });
  function validateField(field) {
    var value = field.value.trim();
    var message = '';
    if (!value) {
      message = field.id === 'name' ? 'Please enter your name.' :
        field.id === 'email' ? 'Please enter your work email.' :
        'Please describe what you would like to explore.';
    } else if (field.id === 'email' && field.validity.typeMismatch) {
      message = 'Please enter a valid email address.';
    } else if (field.id === 'challenge' && value.length < 15) {
      message = 'Please add at least 15 characters.';
    }
    var error = document.getElementById(field.id + '-error');
    error.textContent = message;
    error.hidden = !message;
    if (message) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
    return !message;
  }
  fields.forEach(function (field) {
    field.addEventListener('input', function () {
      if (field.hasAttribute('aria-invalid')) validateField(field);
    });
  });
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var firstInvalid = null;
    fields.forEach(function (field) {
      if (!validateField(field) && !firstInvalid) firstInvalid = field;
    });
    if (firstInvalid) { firstInvalid.focus(); return; }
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