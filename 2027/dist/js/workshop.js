// Tab groups: (Important Dates | Workshop Schedule) and (Call for Papers | Accepted Papers).
// A tab with the `hidden` attribute is not shown or selectable until `hidden` is removed.
const tabHashes = ['#dates', '#schedule', '#call', '#papers'];

function selectPaperTab(tab) {
  if (!tab || tab.hidden) return;
  const groupTabs = Array.from(tab.closest('.paper-tabs').querySelectorAll('[role="tab"]'));
  groupTabs.forEach(function (item) {
    const selected = item === tab;
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
  });
}

function showPaperTabForHash() {
  if (!tabHashes.includes(window.location.hash)) return;
  const tab = document.getElementById(window.location.hash.slice(1) + '-tab');
  if (tab && !tab.hidden) {
    selectPaperTab(tab);
    document.querySelector(window.location.hash).scrollIntoView();
  }
}

document.querySelectorAll('.paper-tabs').forEach(function (group) {
  const visibleTabs = function () { return Array.from(group.querySelectorAll('[role="tab"]')).filter(function (t) { return !t.hidden; }); };
  group.querySelectorAll('[role="tab"]').forEach(function (tab) {
    tab.addEventListener('click', function () { selectPaperTab(tab); });
    tab.addEventListener('keydown', function (event) {
      const tabs = visibleTabs(), index = tabs.indexOf(tab);
      let nextIndex;
      if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') nextIndex = (index + tabs.length - 1) % tabs.length;
      else if (event.key === 'Home') nextIndex = 0;
      else if (event.key === 'End') nextIndex = tabs.length - 1;
      else return;
      event.preventDefault();
      tabs[nextIndex].focus();
      tabs[nextIndex].click();
    });
  });
  selectPaperTab(visibleTabs()[0]);
});

document.querySelectorAll(tabHashes.map(function (hash) { return 'a[href="' + hash + '"]'; }).join(', ')).forEach(function (link) {
  link.addEventListener('click', function () { selectPaperTab(document.getElementById(link.hash.slice(1) + '-tab')); });
});
window.addEventListener('hashchange', showPaperTabForHash);
showPaperTabForHash();

const sectionNav = document.querySelector('.section-nav');
const navLinks = Array.from(sectionNav.querySelectorAll('a[href^="#"]'));
const navTargets = navLinks.map(function (link) {
  return { link: link, target: document.getElementById(link.hash.slice(1)) };
}).filter(function (item) { return item.target; });
let spyQueued = false;
function updateActiveNav() {
  spyQueued = false;
  let current = navTargets[0] || null;
  navTargets.forEach(function (item) {
    if (item.target.offsetParent !== null && item.target.getBoundingClientRect().top <= 140) current = item;
  });
  navLinks.forEach(function (link) {
    const active = current !== null && link === current.link;
    link.classList.toggle('is-active', active);
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', function () {
  if (!spyQueued) { spyQueued = true; requestAnimationFrame(updateActiveNav); }
}, { passive: true });
updateActiveNav();
const sectionToggle = document.querySelector('.section-nav-toggle');
sectionToggle.addEventListener('click', function () {
  const expanded = sectionNav.classList.toggle('is-open');
  sectionToggle.setAttribute('aria-expanded', String(expanded));
});
sectionNav.querySelectorAll('a').forEach(function (link) {
  link.addEventListener('click', function () {
    sectionNav.classList.remove('is-open');
    sectionToggle.setAttribute('aria-expanded', 'false');
  });
});
