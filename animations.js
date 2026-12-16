/*
  Scroll-reveal for Reyes Home Group.
  Adds .anim to <html> right away (so hidden states apply before first paint), then marks
  elements with .is-in as they scroll into view. The selector list must match animations.css.
  Does nothing when the visitor prefers reduced motion or the browser lacks IntersectionObserver.
*/
(function () {
  var root = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) return;

  root.classList.add('anim');

  // [selector, stagger step in ms, stagger cycle length, base delay in ms]
  var groups = [
    ['.listing-hero-grid > div > *', 90, 6, 0],
    ['.listing-hero-grid > .hero-photo', 0, 1, 180],
    ['.blog-hero .container > *', 90, 4, 0],
    ['.section-head > *', 90, 2, 0],
    ['.fact', 50, 6, 0],
    ['.gallery > li', 120, 2, 0],
    ['.highlights > li', 50, 4, 0],
    ['.visit-card', 0, 1, 0],
    ['.contact-grid > *', 120, 2, 0],
    ['.article > *', 0, 1, 0],
    ['.sidebar', 0, 1, 150]
  ];

  function init() {
    try {
      var targets = [];
      groups.forEach(function (group) {
        var seen = new Map();
        document.querySelectorAll(group[0]).forEach(function (el) {
          var position = seen.get(el.parentNode) || 0;
          seen.set(el.parentNode, position + 1);
          var delay = group[3] + (position % group[2]) * group[1];
          if (delay) el.style.setProperty('--d', delay + 'ms');
          targets.push(el);
        });
      });

      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          var scrolledPast = !entry.isIntersecting && entry.boundingClientRect.top < 0;
          if (entry.isIntersecting || scrolledPast) {
            entry.target.classList.add('is-in');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0, rootMargin: '0px 0px -6% 0px' });

      targets.forEach(function (el) { observer.observe(el); });

      // A fast scroll or anchor jump can skip past elements without the observer firing for them.
      var pending = targets.slice();
      var ticking = false;
      function revealScrolledPast() {
        ticking = false;
        pending = pending.filter(function (el) {
          if (el.classList.contains('is-in')) return false;
          if (el.getBoundingClientRect().bottom < 0) {
            el.classList.add('is-in');
            observer.unobserve(el);
            return false;
          }
          return true;
        });
        if (!pending.length) window.removeEventListener('scroll', onScroll);
      }
      function onScroll() {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(revealScrolledPast);
        }
      }
      window.addEventListener('scroll', onScroll, { passive: true });
    } catch (error) {
      root.classList.remove('anim');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
