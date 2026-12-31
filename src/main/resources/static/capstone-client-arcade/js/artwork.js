// Product images come in three shapes: full-bleed key art, box art centered on a white
// canvas, and hardware photos on white. This module inspects each image once, crops away
// the white padding, and tags its frame so CSS can present it properly:
//   data-art="scene"   → fill the frame
//   data-art="box"     → cropped cover art over a blurred backdrop of itself
//   data-art="product" → cropped photo on a light studio background

const cache = new Map();
const WHITE = 232;          // channel value above which a pixel counts as padding
const SAMPLE_WIDTH = 160;   // analysis runs on a small copy for speed

function analyze(image) {
    const w = SAMPLE_WIDTH;
    const h = Math.max(1, Math.round((image.naturalHeight / image.naturalWidth) * w));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(image, 0, 0, w, h);
    const { data } = ctx.getImageData(0, 0, w, h);

    const cols = new Uint16Array(w);
    const rows = new Uint16Array(h);
    const solid = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            const i = (y * w + x) * 4;
            const padding = data[i] > WHITE && data[i + 1] > WHITE && data[i + 2] > WHITE;
            if (!padding) {
                solid[y * w + x] = 1;
                cols[x]++;
                rows[y]++;
            }
        }
    }

    // Ignore stray JPEG noise: a row/column must be at least 3% content to count.
    const first = (arr, min) => arr.findIndex(v => v > min);
    const last = (arr, min) => arr.length - 1 - [...arr].reverse().findIndex(v => v > min);
    const minX = first(cols, h * 0.03);
    const minY = first(rows, w * 0.03);
    if (minX < 0 || minY < 0) return { kind: 'scene' };
    const maxX = last(cols, h * 0.03);
    const maxY = last(rows, w * 0.03);

    const bw = maxX - minX + 1;
    const bh = maxY - minY + 1;
    if ((bw * bh) / (w * h) > 0.9) return { kind: 'scene' };

    let inside = 0;
    for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) inside += solid[y * w + x];
    }
    const density = inside / (bw * bh);

    return {
        kind: density > 0.78 ? 'box' : 'product',
        box: { x: minX / w, y: minY / h, w: bw / w, h: bh / h }
    };
}

function crop(image, box) {
    const sx = Math.round(box.x * image.naturalWidth);
    const sy = Math.round(box.y * image.naturalHeight);
    const sw = Math.max(1, Math.round(box.w * image.naturalWidth));
    const sh = Math.max(1, Math.round(box.h * image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = sw;
    canvas.height = sh;
    canvas.getContext('2d').drawImage(image, sx, sy, sw, sh, 0, 0, sw, sh);
    return new Promise((resolve, reject) => {
        canvas.toBlob(blob => (blob ? resolve({ url: URL.createObjectURL(blob), ratio: sw / sh }) : reject()), 'image/jpeg', 0.92);
    });
}

export function loadArt(src) {
    if (!cache.has(src)) {
        cache.set(src, new Promise(resolve => {
            const image = new Image();
            image.onload = async () => {
                try {
                    const result = analyze(image);
                    if (result.kind === 'scene') return resolve({ kind: 'scene', url: src });
                    const cropped = await crop(image, result.box);
                    // Wide art that was merely letterboxed can still fill the frame.
                    const kind = result.kind === 'box' && cropped.ratio > 1.45 ? 'scene' : result.kind;
                    resolve({ kind, url: cropped.url });
                } catch {
                    resolve({ kind: 'scene', url: src }); // e.g. a cross-origin image we can't read
                }
            };
            image.onerror = () => resolve(null);
            image.src = src;
        }));
    }
    return cache.get(src);
}

async function present(img) {
    const art = await loadArt(img.dataset.art);
    const frame = img.parentElement;
    if (art && frame) {
        frame.dataset.art = art.kind;
        frame.style.setProperty('--art', `url("${art.url}")`);
        if (img.getAttribute('src') !== art.url) img.src = art.url;
    }
    try { await img.decode(); } catch { /* fall through and show whatever loaded */ }
    img.setAttribute('data-art-ready', '');
}

const visible = new IntersectionObserver(entries => {
    for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        visible.unobserve(entry.target);
        present(entry.target);
    }
}, { rootMargin: '600px 600px' });

function scan(node) {
    if (node.nodeType !== 1) return;
    const imgs = node.matches('img[data-art]') ? [node] : node.querySelectorAll('img[data-art]');
    for (const img of imgs) {
        if (img.hasAttribute('data-art-seen')) continue;
        img.setAttribute('data-art-seen', '');
        visible.observe(img);
    }
}

// Watches the whole page so every image rendered by any view gets the treatment.
export function watchArtwork(root = document.body) {
    new MutationObserver(mutations => {
        for (const mutation of mutations) mutation.addedNodes.forEach(scan);
    }).observe(root, { childList: true, subtree: true });
    scan(root);
}
