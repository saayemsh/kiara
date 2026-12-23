document.querySelectorAll('[data-ad]').forEach(slot => {
  const ad = (window.KIARA_ADS || {})[slot.dataset.ad];
  if (!ad || !ad.code.trim()) return;
  const f = document.createElement('iframe');
  f.title = 'Advertisement'; f.width = ad.width; f.height = ad.height;
  // Sandbox without same-origin keeps ad scripts away from your images.
  f.setAttribute('sandbox', 'allow-scripts allow-popups allow-popups-to-escape-sandbox');
  f.srcdoc = '<body style="margin:0">' + ad.code + '</body>';
  slot.append(f); slot.hidden = false;
});
