'use strict';

const copyButton = document.querySelector('.copy-bio');
const biography = document.getElementById('biography');
const copyStatus = document.querySelector('.copy-status');
const inArabic = document.documentElement.lang === 'ar';
let clearStatus;
copyButton.hidden = false;
copyButton.addEventListener('click', async () => {
  clearTimeout(clearStatus);
  try {
    await navigator.clipboard.writeText(biography.innerText.trim());
    copyStatus.textContent = inArabic ? 'تم النسخ' : 'Copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(biography);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copyStatus.textContent = inArabic
      ? 'تم تحديد النبذة. اختر «نسخ» من القائمة.'
      : 'Biography selected. Use Copy to copy the text.';
  }
  clearStatus = setTimeout(() => { copyStatus.textContent = ''; }, 4500);
});
