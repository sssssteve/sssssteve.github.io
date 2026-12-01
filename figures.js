(() => {
 const dialog = document.querySelector('.figure-dialog');
 if (!dialog || !dialog.showModal) return;
 const title = dialog.querySelector('strong');
 const image = dialog.querySelector('img');
 const caption = dialog.querySelector('.fig-foot span');
 const original = dialog.querySelector('.fig-foot a');
 const close = dialog.querySelector('button');
 for (const link of document.querySelectorAll('.figure-open')) {
   link.addEventListener('click', event => {
     if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
     event.preventDefault();
     title.textContent = link.dataset.figure;
     caption.textContent = link.closest('figure').querySelector('figcaption').textContent;
     image.src = original.href = link.href;
     image.alt = link.querySelector('img').alt;
     dialog.showModal();
     close.focus();
   });
 }
 close.addEventListener('click', () => dialog.close());
 dialog.addEventListener('click', event => {
   if (event.target !== dialog) return;
   const r = dialog.getBoundingClientRect();
   if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
 });
})();
