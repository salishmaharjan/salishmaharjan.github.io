// Topic filter for the Publications page. Without JavaScript, the full list shows as before.
(function () {
  var bar = document.querySelector('.topic-filter');
  if (!bar) return;
  var buttons = bar.querySelectorAll('button[data-filter]');
  var count = bar.querySelector('.filter-count');
  var entries = document.querySelectorAll('.pub-entry[data-topic]');
  var sections = document.querySelectorAll('section[id]');
  var categoryLinks = document.querySelectorAll('.category-nav a');

  function apply(topic) {
    var shown = 0;
    entries.forEach(function (el) {
      var match = topic === 'all' || el.getAttribute('data-topic') === topic;
      el.hidden = !match;
      if (match) shown++;
    });
    sections.forEach(function (sec) {
      var visible = sec.querySelector('.pub-entry[data-topic]:not([hidden])');
      sec.hidden = !visible;
      categoryLinks.forEach(function (a) {
        if (a.getAttribute('href') === '#' + sec.id) a.hidden = !visible;
      });
    });
    buttons.forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-filter') === topic));
    });
    count.textContent = topic === 'all' ? '' : shown + (shown === 1 ? ' item' : ' items');
  }

  buttons.forEach(function (b) {
    b.addEventListener('click', function () { apply(b.getAttribute('data-filter')); });
  });
  bar.hidden = false;
})();
