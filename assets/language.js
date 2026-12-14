'use strict';

const page = document.documentElement;
const languageNav = document.querySelector('.switcher');
const photo = document.getElementById('portrait');
const translations = {
  en: { direction: 'ltr', title: 'Dr. Fawaz Khaled Alarfaj · King Faisal University', portrait: photo.alt },
  ar: { direction: 'rtl', title: 'الدكتور فواز خالد العرفج · جامعة الملك فيصل', portrait: photo.dataset.altAr || 'صورة شخصية للدكتور فواز خالد العرفج' }
};

const primary = document.querySelector('#primary');
const menu = document.querySelector('.menu-toggle');
const panels = [...document.querySelectorAll('.detail')];
const targets = new Map(panels.map(panel => [panel.id, panel]));
targets.set('home', document.querySelector('.profile'));
targets.set('roles', document.getElementById('roles'));
targets.set('contact', document.getElementById('contact'));
let currentSection;

function fragment(language, section) {
  if (section === 'home') return '#' + language;
  return (language === 'ar' ? '#ar/' : '#') + section;
}

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
}

function moveToSection(section) {
  const target = targets.get(section);
  target.focus({preventScroll: true});
  if (section === 'home') {
    window.scrollTo(0, 0);
  } else {
    target.scrollIntoView({block: 'start'});
  }
}

function showSection(language, section) {
  setMenu(false);
  primary.setAttribute('aria-label', language === 'ar' ? 'القائمة الرئيسية' : 'Main navigation');
  const panelOpen = panels.some(panel => panel.id === section);
  for (const panel of panels) panel.hidden = panel.id !== section;
  document.querySelector('.close-detail').hidden = !panelOpen;
  for (const link of document.querySelectorAll('[data-section]')) {
    const name = link.dataset.section;
    const selected = name === section;
    link.hash = fragment(language, name);
    if (link.classList.contains('role')) {
      link.setAttribute('aria-expanded', String(selected));
    } else if (primary.contains(link)) {
      if (selected || (name === 'home' && section === 'roles')) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  if (section !== currentSection && (currentSection || section !== 'home')) {
    moveToSection(section);
  } else if (panelOpen || section === 'contact') {
    // Changing language can change the height of the profile above the open section.
    targets.get(section).scrollIntoView({block: 'start'});
  }
  currentSection = section;
}

function render() {
  // Preserve the original #en and #ar bookmarks. Arabic sections use #ar/teaching, etc.
  const [first, second] = location.hash.slice(1).split('/');
  const language = first === 'ar' ? 'ar' : 'en';
  const slug = first === 'ar' || first === 'en' ? second : first;
  const section = primary && targets.has(slug) ? slug : 'home';
  const strings = translations[language];
  page.lang = language;
  page.dir = strings.direction;
  page.dataset.enhanced = '';
  document.title = strings.title;
  photo.alt = strings.portrait;
  for (const anchor of languageNav.querySelectorAll('a')) {
    anchor.hash = fragment(anchor.lang, section);
    if (anchor.lang === language) anchor.setAttribute('aria-current', 'true');
    else anchor.removeAttribute('aria-current');
  }
  languageNav.hidden = false;
  if (primary) showSection(language, section);
}

if (primary) {
  menu.hidden = false;
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  function closeWhenOutside(event) {
    if (!menu.contains(event.target) && !primary.contains(event.target)) setMenu(false);
  }
  document.addEventListener('pointerdown', closeWhenOutside);
  document.addEventListener('focusin', closeWhenOutside);
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (menu.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menu.focus();
    } else if (panels.some(panel => !panel.hidden)) {
      location.hash = fragment(page.lang, 'roles');
    }
  });
  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-section]');
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    setMenu(false);
    if (link.getAttribute('aria-expanded') === 'true') {
      event.preventDefault();
      location.hash = fragment(page.lang, 'roles');
    } else if (link.dataset.section === currentSection) {
      event.preventDefault();
      moveToSection(currentSection);
    }
  });
  matchMedia('(max-width: 68rem)').addEventListener('change', () => setMenu(false));
}

render();
window.addEventListener('hashchange', render);
