(() => {
const root = document.querySelector('[data-tool]'); if (!root) return;
const tool = root.dataset.tool, multi = tool === 'pdf';
const accept = { png2jpg: ['image/png'], jpg2png: ['image/jpeg'] }[tool] || ['image/jpeg', 'image/png', 'image/webp'];
const range = (id, label, min, max, v) => `<label>${label} <input type="range" id="${id}" min="${min}" max="${max}" value="${v}"> <output>${v}</output></label>`;
const select = opts => `<label>Format <select id="fmt">${opts.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label>`;
const J = ['image/jpeg', 'JPG'], P = ['image/png', 'PNG'], W = ['image/webp', 'WebP'];
const controls = {
  compress: select([['', 'Automatic'], J, W]) + range('q', 'Quality', 10, 100, 78),
  resize: '<label>Width <input type="number" id="w" min="1"></label><label>Height <input type="number" id="h" min="1"></label><label><input type="checkbox" id="lock" checked> Keep aspect ratio</label>',
  png2jpg: '<label>Background <input type="color" id="bg" value="#ffffff"></label>' + range('q', 'Quality', 10, 100, 90),
  webp: select([W, J, P]) + range('q', 'Quality', 10, 100, 85),
  rotate: [['r90', 'Rotate 90°'], ['r180', 'Rotate 180°'], ['r270', 'Rotate 270°'], ['fh', 'Flip horizontal'], ['fv', 'Flip vertical']].map(([a, t]) => `<button type="button" data-a="${a}">${t}</button>`).join(''),
  blur: range('r', 'Strength', 0, 40, 8)
}[tool] || '';
const action = { jpg2png: 'Convert', png2jpg: 'Convert', webp: 'Convert', compress: 'Compress', resize: 'Resize', crop: 'Crop', pdf: 'Create PDF', rotate: 'Prepare download', gray: 'Prepare download', blur: 'Prepare download' }[tool];
root.innerHTML = `<label class="drop">Drop ${multi ? 'images' : 'an image'} here or choose a file<input type="file" accept="${accept.join()}" ${multi ? 'multiple' : ''}></label>
<p role="status" aria-live="polite"></p><div class="work" hidden><div class="row">${controls}</div><ol class="list"></ol><canvas></canvas>
<div class="row">${action ? `<button type="button" class="primary go">${action}</button>` : ''}<a class="btn dl" hidden>Download</a><button type="button" class="reset">Reset</button></div></div>`;
const $ = s => root.querySelector(s), drop = $('.drop'), input = $('input[type=file]'), cv = $('canvas'), cx = cv.getContext('2d'), dl = $('.dl');
let items = [], angle = 0, fx = 1, fy = 1, sel = null, start = null, href = null, ver = 0;
const say = t => $('[role=status]').textContent = t;
const size = b => b < 1048576 ? (b / 1024).toFixed(1) + ' KB' : (b / 1048576).toFixed(2) + ' MB';
const stale = () => { ver++; dl.hidden = true; if (href) URL.revokeObjectURL(href); href = null; };
const load = file => new Promise((ok, no) => {
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => { URL.revokeObjectURL(url); ok({ file, img, w: img.naturalWidth, h: img.naturalHeight }); };
  img.onerror = () => { URL.revokeObjectURL(url); no(new Error(file.name + ' could not be read. It may be damaged.')); };
  img.src = url;
});
async function add(files) {
  stale(); say('Loading…');
  try {
    const next = [];
    for (const f of multi ? files : files.slice(0, 1)) {
      if (!accept.includes(f.type)) throw new Error(f.name + ' is not a supported type for this tool.');
      if (f.size > 30 * 1048576) throw new Error(f.name + ' is over 30 MB.');
      const it = await load(f);
      if (it.w * it.h > 4e7) throw new Error(f.name + ' is over 40 megapixels.');
      next.push(it);
    }
    if (!next.length) return say('');
    items = multi ? items.concat(next) : next; angle = 0; fx = fy = 1; sel = null;
    $('.work').hidden = false;
    if (tool === 'resize') { $('#w').value = items[0].w; $('#h').value = items[0].h; }
    const i = items[0];
    say(multi ? `${items.length} image(s) ready.` : `${i.file.name}: ${i.w} × ${i.h}px, ${size(i.file.size)}`);
    if (tool === 'info') {
      const g = (a, b) => b ? g(b, a % b) : a, d = g(i.w, i.h);
      say(`Width ${i.w}px, height ${i.h}px, aspect ratio ${i.w / d}:${i.h / d}, format ${i.file.type.slice(6).toUpperCase()}, size ${size(i.file.size)}`);
    }
    if (tool === 'crop') cv.className = 'cropping';
    draw(); list();
  } catch (e) { say(e.message); }
}
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function render(c, img, w, h) {
  const x = c.getContext('2d'), turn = angle % 180 !== 0;
  c.width = turn ? h : w; c.height = turn ? w : h;
  if (tool === 'blur') {
    const r = +$('#r').value * Math.max(w, h) / 1000;
    if (r && 'filter' in x) { x.filter = `blur(${r}px)`; x.drawImage(img, -2 * r, -2 * r, w + 4 * r, h + 4 * r); x.filter = 'none'; }
    else if (r) { // fallback for browsers without canvas filters
      const s = canvas(Math.max(1, Math.round(w / r)), Math.max(1, Math.round(h / r)));
      s.getContext('2d').drawImage(img, 0, 0, s.width, s.height);
      x.imageSmoothingQuality = 'high'; x.drawImage(s, 0, 0, w, h);
    } else x.drawImage(img, 0, 0);
    return;
  }
  x.translate(c.width / 2, c.height / 2); x.rotate(angle * Math.PI / 180); x.scale(fx, fy);
  x.drawImage(img, -w / 2, -h / 2, w, h); x.setTransform(1, 0, 0, 1, 0, 0);
  if (tool === 'gray') {
    const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
    for (let i = 0; i < p.length; i += 4) p[i] = p[i + 1] = p[i + 2] = .299 * p[i] + .587 * p[i + 1] + .114 * p[i + 2];
    x.putImageData(d, 0, 0);
  }
}
function draw() {
  if (!items.length || multi) { cv.hidden = true; return; }
  const i = items[0]; cv.hidden = false; render(cv, i.img, i.w, i.h);
  if (sel) { cx.strokeStyle = '#f2b134'; cx.lineWidth = Math.max(2, i.w / 250); cx.strokeRect(...sel); }
}
function list() {
  if (!multi) return;
  const ol = $('.list'); ol.textContent = '';
  items.forEach((it, n) => {
    const li = document.createElement('li'); li.className = 'row'; li.append(`${n + 1}. ${it.file.name}`);
    [['Up', -1], ['Down', 1], ['Remove', 0]].forEach(([t, d]) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = t;
      b.onclick = () => {
        if (!d) items.splice(n, 1);
        else if (items[n + d]) [items[n], items[n + d]] = [items[n + d], items[n]];
        stale(); list();
      };
      li.append(b);
    });
    ol.append(li);
  });
}
function offer(blob, name) {
  href = URL.createObjectURL(blob); dl.href = href; dl.download = name; dl.hidden = false;
}
async function run() {
  if (!items.length) return say('Add an image first.');
  stale(); const mine = ver, btn = $('.go'); btn.disabled = true; say('Processing…');
  await new Promise(r => setTimeout(r, 30));
  try {
    if (multi) {
      if (!window.jspdf) throw new Error('The PDF library did not load. Check your connection or content blocker, then reload.');
      let pdf;
      for (const it of items) {
        const k = Math.min(1, 2400 / Math.max(it.w, it.h)), c = canvas(Math.round(it.w * k), Math.round(it.h * k)), x = c.getContext('2d');
        x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(it.img, 0, 0, c.width, c.height);
        const s = 842 / Math.max(c.width, c.height), w = c.width * s, h = c.height * s, o = w > h ? 'l' : 'p';
        if (pdf) pdf.addPage([w, h], o); else pdf = new jspdf.jsPDF({ unit: 'pt', format: [w, h], orientation: o });
        pdf.addImage(c.toDataURL('image/jpeg', .92), 'JPEG', 0, 0, w, h);
      }
      const b = pdf.output('blob'); if (mine !== ver) return;
      offer(b, 'kiara-images.pdf'); say(`PDF ready: ${size(b.size)}`); return;
    }
    const i = items[0]; let c = canvas(1, 1);
    let type = i.file.type;
    if (tool === 'compress') type = $('#fmt').value || (type === 'image/png' ? 'image/webp' : type);
    if (tool === 'webp') type = $('#fmt').value;
    if (tool === 'png2jpg') type = 'image/jpeg';
    if (tool === 'jpg2png') type = 'image/png';
    if (tool === 'resize') {
      const w = +$('#w').value, h = +$('#h').value;
      if (!(w >= 1 && h >= 1 && w * h <= 4e7)) throw new Error('Enter a width and height of at least 1, up to 40 megapixels in total.');
      c = canvas(Math.round(w), Math.round(h)); c.getContext('2d').drawImage(i.img, 0, 0, c.width, c.height);
    } else if (tool === 'crop') {
      if (!sel || sel[2] < 1 || sel[3] < 1) throw new Error('Drag on the image to select an area first.');
      const [x, y, w, h] = sel.map(Math.round); c = canvas(w, h);
      c.getContext('2d').drawImage(i.img, x, y, w, h, 0, 0, w, h);
    } else render(c, i.img, i.w, i.h);
    if (type === 'image/jpeg') {
      const x = c.getContext('2d'); x.globalCompositeOperation = 'destination-over';
      x.fillStyle = tool === 'png2jpg' ? $('#bg').value : '#fff'; x.fillRect(0, 0, c.width, c.height);
    }
    const q = $('#q') ? $('#q').value / 100 : .92;
    const blob = await new Promise(r => c.toBlob(r, type, q));
    if (mine !== ver) return;
    if (!blob || blob.type !== type) throw new Error('This browser cannot create that format. Choose another format or browser.');
    const ext = type.split('/')[1].replace('jpeg', 'jpg');
    offer(blob, i.file.name.replace(/\.[^.]+$/, '') + '-kiara.' + ext);
    const pct = Math.round((1 - blob.size / i.file.size) * 100);
    say(`Before ${size(i.file.size)}, after ${size(blob.size)} (${Math.abs(pct)}% ${pct >= 0 ? 'smaller' : 'larger'}), ${c.width} × ${c.height}px`);
    if (tool === 'crop') { cv.width = c.width; cv.height = c.height; cx.drawImage(c, 0, 0); cv.className = ''; say('Crop preview ready. Download it, or press Reset to start again.'); btn.hidden = true; }
  } catch (e) { say(e.message); } finally { btn.disabled = false; }
}
input.onchange = () => { add([...input.files]); input.value = ''; };
['dragover', 'dragleave', 'drop'].forEach(t => drop.addEventListener(t, e => {
  e.preventDefault(); drop.classList.toggle('over', t === 'dragover');
  if (t === 'drop') add([...e.dataTransfer.files]);
}));
if ($('.go')) $('.go').onclick = run;
$('.reset').onclick = () => {
  stale(); items = []; sel = null; angle = 0; fx = fy = 1; $('.work').hidden = true; say('');
  if ($('.go')) $('.go').hidden = false;
  root.querySelectorAll('.row input, select').forEach(e => { if (e.type === 'checkbox') e.checked = e.defaultChecked; else if (e.tagName === 'SELECT') e.selectedIndex = 0; else e.value = e.defaultValue; });
  root.querySelectorAll('output').forEach(o => o.value = o.previousElementSibling.value);
};
root.addEventListener('input', e => {
  const t = e.target; if (t === input) return;
  stale();
  if (t.type === 'range') t.nextElementSibling.value = t.value;
  if (tool === 'resize' && $('#lock').checked && items[0]) {
    const i = items[0];
    if (t.id === 'w') $('#h').value = Math.max(1, Math.round(t.value * i.h / i.w));
    if (t.id === 'h') $('#w').value = Math.max(1, Math.round(t.value * i.w / i.h));
  }
  if (tool === 'blur') draw();
});
root.addEventListener('click', e => {
  const a = e.target.dataset.a; if (!a) return;
  stale();
  if (a[0] === 'r') angle = (angle + +a.slice(1)) % 360;
  // flips apply to what is on screen, so swap axes after a quarter turn
  else if ((a === 'fh') === (angle % 180 === 0)) fx *= -1; else fy *= -1;
  draw();
});
const point = e => { const r = cv.getBoundingClientRect(), clamp = (v, m) => Math.min(m, Math.max(0, v)); return [clamp((e.clientX - r.left) * cv.width / r.width, cv.width), clamp((e.clientY - r.top) * cv.height / r.height, cv.height)]; };
if (tool === 'crop') {
  cv.onpointerdown = e => { if (!cv.className) return; stale(); start = point(e); cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = e => { if (!start) return; const p = point(e); sel = [Math.min(start[0], p[0]), Math.min(start[1], p[1]), Math.abs(p[0] - start[0]), Math.abs(p[1] - start[1])]; draw(); };
  cv.onpointerup = cv.onpointercancel = () => start = null;
}
})();
