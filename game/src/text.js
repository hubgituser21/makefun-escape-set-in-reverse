// Text and shape helpers shared by every drawing module.

export const SERIF = 'Georgia, "Times New Roman", serif';
export const TYPE = '"Courier New", Courier, monospace';
export const SANS = '"Trebuchet MS", "Segoe UI", Arial, sans-serif';

export function font(ctx, size, weight = 'bold', family = SERIF) {
  ctx.font = `${weight} ${size}px ${family}`;
}

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function wrapLines(ctx, text, maxWidth) {
  const out = [];
  for (const para of String(text).split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      const trial = line ? `${line} ${word}` : word;
      if (ctx.measureText(trial).width > maxWidth && line) {
        out.push(line);
        line = word;
      } else line = trial;
    }
    out.push(line);
  }
  return out;
}

/** Draws wrapped text and returns the y below the last line. */
export function drawWrapped(ctx, text, x, y, maxWidth, lineHeight, maxLines = 99) {
  const lines = wrapLines(ctx, text, maxWidth).slice(0, maxLines);
  lines.forEach((line, i) => ctx.fillText(line, x, y + i * lineHeight));
  return y + lines.length * lineHeight;
}

/** Shrinks the font until the text fits maxWidth, then draws it. */
export function fitText(ctx, text, x, y, maxWidth, size, weight = 'bold', family = SERIF) {
  let s = size;
  font(ctx, s, weight, family);
  while (s > 9 && ctx.measureText(text).width > maxWidth) {
    s -= 1;
    font(ctx, s, weight, family);
  }
  ctx.fillText(text, x, y);
  return s;
}

/** Draws text mirrored left-to-right around its own centre, the way a line of lead type reads. */
export function drawMirroredText(ctx, text, cx, y) {
  ctx.save();
  ctx.translate(cx, y);
  ctx.scale(-1, 1);
  ctx.textAlign = 'center';
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

export function formatClock(seconds) {
  const neg = seconds < 0;
  const s = Math.abs(Math.floor(seconds));
  const m = Math.floor(s / 60);
  const r = String(s % 60).padStart(2, '0');
  return `${neg ? '-' : ''}${m}:${r}`;
}

// Lettering painted on things in the room is set aside while the picture is printed, then inked on
// top, so outlines and halftone never clog small letters.
let sink = null;

/** Runs `paint` and returns every piece of lettering it asked for, placed relative to `ctx` as it is now. */
export function collectLetters(ctx, paint) {
  const base = ctx.getTransform().inverse();
  sink = { base, list: [] };
  try {
    paint();
    return sink.list;
  } finally {
    sink = null;
  }
}

/** Draws lettering now, or sets it aside if a picture is being collected. */
export function letters(ctx, draw) {
  if (sink) sink.list.push({ at: sink.base.multiply(ctx.getTransform()), draw });
  else draw(ctx);
}

export function inkLetters(ctx, list) {
  for (const { at, draw } of list) {
    ctx.save();
    ctx.transform(at.a, at.b, at.c, at.d, at.e, at.f);
    draw(ctx);
    ctx.restore();
  }
}
