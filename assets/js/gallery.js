(() => {
  const dialog = document.querySelector('[data-gallery-dialog]');
  const gallery = document.querySelector('[data-vehicle-gallery]');
  if (!dialog || !gallery || typeof dialog.showModal !== 'function') return;

  const photos = [
    ['assets/images/car-outside.jpg', 'White Maruti Suzuki Dzire parked by a roadside'],
    ['assets/images/front-seat-view.jpg', 'Front seats inside the Dzire'],
    ['assets/images/back-seat-view.jpg', 'Rear passenger seats inside the Dzire'],
    ['assets/images/stearing.jpg', 'Steering wheel and dashboard inside the Dzire'],
    ['assets/images/car-front.jpg', 'Front view of the Dzire'],
    ['assets/images/car-outside-view.jpg', 'Exterior view of the SK Holidays car'],
    ['assets/images/car-outside-view2.jpg', 'Another exterior view of the car'],
    ['assets/images/car-left-side.jpg', 'Left side view of the car'],
    ['assets/images/car-right-side.jpg', 'Right side view of the car'],
    ['assets/images/car-right-side-2.jpg', 'Additional right side view of the car'],
    ['assets/images/car-side-view.jpg', 'Side view of the car'],
    ['assets/images/car-back-side.jpg', 'Rear exterior view of the car'],
    ['assets/images/car-backsheet-view-outside.jpg', 'Rear and side exterior view of the car'],
    ['assets/images/car-backshet-outside-view.jpg', 'Another rear exterior view of the car'],
    ['assets/images/car-dashboard-view.jpg', 'Dashboard inside the Dzire'],
    ['assets/images/car-inside-1.jpg', 'Interior view of the Dzire'],
    ['assets/images/car-outside-driver-sheet.jpg', 'Exterior view near the driver side'],
    ['assets/images/car-straing.jpg', 'Interior steering view'],
    ['assets/images/car-straing-view1.jpg', 'Steering and front interior view'],
    ['assets/images/car-straing-view2.jpg', 'Additional steering and interior view']
  ];
  const image = dialog.querySelector('[data-gallery-image]');
  const caption = dialog.querySelector('[data-gallery-caption]');
  const count = dialog.querySelector('[data-gallery-count]');
  let currentIndex = 0;

  const showPhoto = (index) => {
    currentIndex = (index + photos.length) % photos.length;
    const [src, alt] = photos[currentIndex];
    image.src = src;
    image.alt = alt;
    caption.textContent = alt;
    count.textContent = `${currentIndex + 1} of ${photos.length}`;
  };

  gallery.querySelectorAll('[data-gallery-index]').forEach((button) => {
    button.addEventListener('click', () => {
      showPhoto(Number(button.dataset.galleryIndex));
      dialog.showModal();
    });
  });

  dialog.querySelector('[data-gallery-close]').addEventListener('click', () => dialog.close());
  dialog.querySelector('[data-gallery-previous]').addEventListener('click', () => showPhoto(currentIndex - 1));
  dialog.querySelector('[data-gallery-next]').addEventListener('click', () => showPhoto(currentIndex + 1));
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') showPhoto(currentIndex - 1);
    if (event.key === 'ArrowRight') showPhoto(currentIndex + 1);
  });
})();
