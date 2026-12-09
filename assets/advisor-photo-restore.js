(() => {
  // This existing storage object is missing. Restore the same portrait shown in V2,
  // without overriding another advisor's photo or a future upload on this profile.
  if (new URLSearchParams(location.search).get('asesor') !== 'emmanuel-alvarez') return;
  const portrait = document.getElementById('advisor-photo');
  if (!portrait) return;
  const missingPath = '/storage/v1/object/public/advisor-assets/9a3066f0-fc2c-4cd1-8e82-6caa6118f5e6/profile-1789201550779.jpg';
  const backupPath = '/assets/asesor-v2-emmanuel.jpg';

  function restore() {
    if (new URL(portrait.src, location.href).pathname === missingPath) portrait.src = backupPath;
  }
  new MutationObserver(restore).observe(portrait, { attributes:true, attributeFilter:['src'] });
  portrait.addEventListener('error', restore);
  restore();
})();
