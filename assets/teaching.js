'use strict';

// All courses stay readable when scripting is unavailable.
const schoolFilter = document.querySelector('.school-filter');
const institution = document.getElementById('institution');
const courseCount = document.getElementById('course-count');
const subjects = document.querySelectorAll('.subject');
const arabic = document.documentElement.lang === 'ar';

function applyInstitution(value) {
  institution.value = value;
  if (institution.selectedIndex < 0) institution.value = '';
  const selected = institution.value;
  let total = 0;
  for (const subject of subjects) {
    let matched = 0;
    for (const row of subject.querySelectorAll('[data-institution]')) {
      row.hidden = !!selected && row.dataset.institution !== selected;
      if (!row.hidden) matched++;
    }
    subject.hidden = !matched;
    total += matched;
  }
  courseCount.textContent = arabic
    ? 'عدد المقررات المعروضة ' + total.toLocaleString('ar-SA-u-nu-arab')
    : total + (total === 1 ? ' course shown' : ' courses shown');
  for (const link of document.querySelectorAll('.switcher a')) {
    link.search = selected ? '?institution=' + encodeURIComponent(selected) : '';
  }
}

function loadInstitution() {
  applyInstitution(new URL(location.href).searchParams.get('institution') || '');
}

institution.addEventListener('change', () => {
  const url = new URL(location.href);
  if (institution.value) url.searchParams.set('institution', institution.value);
  else url.searchParams.delete('institution');
  if (document.getElementById(url.hash.slice(1))?.classList.contains('subject')) url.hash = '';
  history.replaceState(null, '', url);
  applyInstitution(institution.value);
});
window.addEventListener('pageshow', loadInstitution);
window.addEventListener('popstate', loadInstitution);
loadInstitution();
schoolFilter.hidden = false;
