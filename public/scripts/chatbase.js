(function () {
  if (!window.chatbase || window.chatbase('getState') !== 'initialized') {
    window.chatbase = (...arguments) => {
      if (!window.chatbase.q) window.chatbase.q = [];
      window.chatbase.q.push(arguments);
    };
    window.chatbase = new Proxy(window.chatbase, {
      get(target, prop) {
        if (prop === 'q') return target.q;
        return (...args) => target(prop, ...args);
      }
    });
  }

  if (document.getElementById('P8VWJyhdzbblGIxjTRiS2')) return;

  const script = document.createElement('script');
  script.async = true;
  script.addEventListener('load', () => { document.documentElement.dataset.chatbase = 'loaded'; });
  script.addEventListener('error', () => { document.documentElement.dataset.chatbase = 'error'; });
  script.src = 'https://www.chatbase.com/embed.min.js';
  script.id = 'P8VWJyhdzbblGIxjTRiS2';
  script.domain = 'www.chatbase.com';
  (document.head || document.body).appendChild(script);
})();
