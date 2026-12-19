(function () {
  var root = document.documentElement;
  var buttons = document.querySelectorAll('[data-theme-toggle]');
  var theme = 'light';

  try {
    var savedTheme = localStorage.getItem('site-theme');
    if (savedTheme === 'light' || savedTheme === 'dark') theme = savedTheme;
    else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) theme = 'dark';
  } catch (error) {
    console.warn('Could not read the saved color theme.', error);
  }

  function applyTheme() {
    root.setAttribute('data-theme', theme);
    var themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.content = theme === 'dark' ? '#18231f' : '#e8ece5';
    buttons.forEach(function (button) {
      button.setAttribute('aria-checked', String(theme === 'dark'));
    });
  }

  applyTheme();
  buttons.forEach(function (button) {
    button.addEventListener('click', function () {
      theme = theme === 'dark' ? 'light' : 'dark';
      applyTheme();
      try {
        localStorage.setItem('site-theme', theme);
      } catch (error) {
        console.warn('Could not save the selected color theme.', error);
      }
    });
  });
})();
