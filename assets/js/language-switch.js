(() => {
  const link = document.querySelector('.language-link');
  const destination = new URL(link.href);
  function updateLink() {
    destination.search = window.location.search;
    destination.hash = window.location.hash;
    link.href = destination.href;
  }
  updateLink();
  window.addEventListener('hashchange', updateLink);
  window.addEventListener('pageshow', updateLink);
})();
