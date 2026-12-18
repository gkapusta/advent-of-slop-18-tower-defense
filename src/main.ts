import './style.css';
import * as art from './art';
import { Game, sites, specs, price, refund, radius, type Point, type Event } from './game';
const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const btn = (id: string) => el<HTMLButtonElement>(id);
const canvas = el<HTMLCanvasElement>('board'),
  ctx = canvas.getContext('2d')!,
  terrain = document.createElement('canvas');
const dialog = document.querySelector('dialog')!;
let game = new Game(),
  running = false,
  kind = 0,
  edit = -1,
  hover = -1,
  msg = '',
  until = 0;
let portrait = false,
  w = 1200,
  h = 540,
  sx = 1,
  sy = 1,
  top = 0,
  left = 0,
  ratio = 1;
const map = (p: Point) => (portrait ? { x: p.y, y: 1270 - p.x } : p);
const spots = sites.map((p, i) => {
  const b = document.createElement('button');
  b.onclick = () => build(i);
  b.onpointerenter = (e) => {
    if (e.pointerType === 'mouse') hover = i;
  };
  b.onpointerleave = () => (hover = -1);
  b.onfocus = () => (hover = i);
  b.onblur = () => (hover = -1);
  el('spots').append(b);
  return b;
});
const coin = (n: number) => '<i class="coin"></i>' + n;
const cards = specs.map((s, i) => {
  const b = document.createElement('button');
  b.className = 'card';
  b.style.setProperty('--light', s.color);
  b.innerHTML =
    '<canvas width="200" height="250"></canvas><div>' +
    s.name +
    '<small>' +
    s.info +
    '</small><span class="cost">' +
    coin(s.price) +
    '</span></div>';
  b.title = s.info + ' (' + (i + 1) + ')';
  const c = b.querySelector('canvas')!.getContext('2d')!;
  art.use(c);
  art.at(100, 207, 1.81);
  art.tower(i);
  art.end();
  b.onclick = () => select(i);
  el('cards').append(b);
  return b;
});
function resize() {
  const width = innerWidth,
    height = innerHeight;
  portrait = width < height * 0.9;
  w = portrait ? 540 : 1200;
  h = portrait ? 1230 : 540;
  const header = document.querySelector('header')!.offsetHeight,
    foot = document.querySelector('footer')!.offsetHeight;
  const free = height - header - foot;
  sx = Math.min(width / w, (free / h) * (portrait ? 1.46 : 1.39));
  sy = Math.min(free / h, (width / w) * (portrait ? 1.28 : 1.34));
  left = (width - w * sx) / 2;
  top = header + (free - h * sy) / 2;
  ratio = Math.min(2, devicePixelRatio);
  canvas.width = terrain.width = Math.round(width * ratio);
  canvas.height = terrain.height = Math.round(height * ratio);
  const c = terrain.getContext('2d')!;
  art.use(c);
  c.scale(ratio, ratio);
  const bg = c.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, '#1c355a');
  bg.addColorStop(1, '#254477');
  c.fillStyle = bg;
  c.fillRect(0, 0, width, height);
  c.translate(left, top);
  c.scale(sx, sy);
  art.scene(w, h, map, portrait);
  spots.forEach((b, i) => {
    const p = map(sites[i]!);
    Object.assign(b.style, {
      left: left + p.x * sx + 'px',
      top: top + (p.y - 32) * sy + 'px',
      width: Math.max(42, 98 * sx) + 'px',
      height: Math.max(44, 144 * sy) + 'px',
    });
  });
}
let audio: AudioContext | undefined,
  sound = true;
function note(f: number, volume = 0.05, duration = 0.12, slide = 1) {
  if (!sound || !window.AudioContext) return;
  audio ??= new AudioContext();
  const a = audio,
    o = a.createOscillator(),
    g = a.createGain();
  o.type = 'triangle';
  o.frequency.value = f;
  o.frequency.exponentialRampToValueAtTime(f * slide, a.currentTime + duration);
  g.gain.value = volume;
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + duration);
  o.connect(g).connect(a.destination);
  o.start();
  o.stop(a.currentTime + duration);
}
function say(text: string) {
  until = performance.now() + 1850;
  msg = text;
  hud();
}
function select(i: number) {
  kind = i;
  edit = -1;
  until = 0;
  note(490 + i * 100);
  hud();
}
function build(i: number) {
  if (game.over || dialog.open) return;
  if (game.towers[i]) {
    edit = i === edit ? -1 : i;
    until = 0;
    note(450);
    hud();
    return;
  }
  edit = -1;
  if (!game.buy(i, kind)) {
    say('Need ' + (specs[kind]!.price - game.gold) + ' more coins for ' + specs[kind]!.name + '.');
    note(170);
    return;
  }
  note(380, 0.1, 0.25, 2);
  if (!running && game.gold < 50) say('Ready! Start the wave when you like.');
  else say('Built ' + specs[kind]!.name + '. Tap it to upgrade or sell.');
}
btn('closeEdit').onclick = () => select(kind);
btn('sell').onclick = () => {
  game.sell(edit, !running);
  select(kind);
  say('Tower sold. Choose a new spot.');
};
btn('upgrade').onclick = () => {
  if (game.upgrade(edit)) {
    note(510, 0.1, 0.35, 2);
    say('Tower upgraded!');
  } else say('Earn more coins by defeating monsters.');
};
function hud() {
  const text = (id: string, s: string | number) => {
    if (el(id).textContent !== String(s)) el(id).textContent = String(s);
  };
  const seconds = Math.ceil(60 - game.time);
  text('time', seconds === 60 ? '01:00' : '00:' + String(seconds).padStart(2, '0'));
  el('bar').style.width = (seconds / 60) * 100 + '%';
  text('hp', game.hp);
  text('gold', game.gold);
  el('start').hidden = running;
  el('wave').hidden = !running;
  btn('pause').disabled = !running;
  text('waveNumber', game.wave + ' / 3');
  const t = game.towers[edit];
  el('edit').hidden = !t;
  el('deck').hidden = !!t;
  if (t) {
    text('level', specs[t.kind]!.name + ' · Lv ' + t.level);
    btn('upgrade').disabled = t.level >= 3;
    const upgrade = t.level >= 3 ? 'Max level' : 'Upgrade ' + coin(price(t));
    if (el('upgrade').innerHTML !== upgrade) el('upgrade').innerHTML = upgrade;
    const sell = 'Sell ' + coin(refund(t, !running));
    if (el('sell').innerHTML !== sell) el('sell').innerHTML = sell;
  }
  cards.forEach((b, i) => {
    b.setAttribute('aria-pressed', String(i === kind));
    b.classList.toggle('poor', game.gold < specs[i]!.price);
  });
  spots.forEach((b, i) => {
    const t = game.towers[i];
    b.ariaLabel = t
      ? specs[t.kind]!.name + ' tower level ' + t.level + ', upgrade or sell'
      : 'Build ' + specs[kind]!.name + ' at site ' + (i + 1);
  });
  const hint =
    performance.now() < until
      ? msg
      : t
        ? 'Tap × to return to building.'
        : running
          ? game.gold >= 50
            ? 'Build on a <b>+</b> or tap a tower to upgrade.'
            : 'Towers fire automatically. Each monster earns coins.'
          : 'Pick a tower, then tap a <b>+</b>. Defend the gate for <b>60s</b>!';
  if (el('tip').innerHTML !== hint) el('tip').innerHTML = hint;
}
function modal(title: string, html: string, actions: [string, () => void][]) {
  dialog.querySelector('h2')!.textContent = title;
  dialog.querySelector('section')!.innerHTML = html;
  const buttons = el('actions');
  buttons.replaceChildren();
  actions.forEach(([name, action], i) => {
    const b = document.createElement('button');
    b.textContent = name;
    if (!i) b.className = 'primary';
    b.onclick = () => {
      dialog.close();
      action();
      hud();
    };
    buttons.append(b);
  });
  dialog.showModal();
}
const noop = () => {};
function reset() {
  carry = 0;
  game = new Game();
  game.emit = effect;
  running = false;
  edit = -1;
  kind = 0;
  until = 0;
  effects = [];
  hover = -1;
  hud();
}
function start() {
  if (running) return;
  last = performance.now();
  running = true;
  edit = -1;
  note(290, 0.14, 0.45, 2);
  say('Wave 1 of 3 · Keep the gate standing!');
}
function suggest() {
  reset();
  game.buy(0, 0);
  game.buy(3, 1);
  say('Two Bolt towers and a Frost tower. Ready!');
}
btn('start').onclick = () => {
  if (game.towers.filter(Boolean).length < 2) {
    modal(
      'Want a head start?',
      'Try two Bolt towers and a Frost tower. They fire automatically. Spend coins on more towers during the wave.',
      [
        [
          'Use setup',
          () => {
            suggest();
            start();
          },
        ],
        ['Build myself', noop],
        ['Start anyway', start],
      ],
    );
  } else start();
};
function pause() {
  if (!running || game.over || dialog.open) return;
  modal('Paused', 'The gate is safe while you take a break.', [
    ['Resume', noop],
    ['Restart', reset],
  ]);
}
btn('pause').onclick = pause;
btn('sound').onclick = () => {
  sound = !sound;
  btn('sound').ariaPressed = String(sound);
  note(650);
};
btn('help').onclick = () =>
  modal(
    'How to play',
    '<b>Keep at least one heart for 60 seconds.</b> Monsters follow the trail from the purple cave. Each one that reaches the gate costs a heart. Crowned monsters cost three.<p>Choose a tower, then tap a <b>+</b> to build. Bolt fires fast, Frost slows groups and Boom hits several foes. Towers shoot on their own.</p><p>Spend coins from defeated monsters to build more. Tap a tower to upgrade or sell. You get a full refund before starting and 75% during play.</p>1–3 choose towers · P pauses',
    running
      ? [['Resume', noop]]
      : [
          ['Got it', noop],
          ['Use starter setup', suggest],
        ],
  );
dialog.onclose = () => {
  last = performance.now();
};
dialog.oncancel = (e) => {
  if (game.over) e.preventDefault();
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
});
window.onkeydown = (e) => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || dialog.open) return;
  if (['1', '2', '3'].includes(e.key)) select(+e.key - 1);
  if (e.key === 'Escape') select(kind);
  if (e.key.toLowerCase() === 'p') pause();
};
function finish() {
  const win = game.hp > 0;
  note(win ? 440 : 285, 0.2, 0.9, win ? 2 : 0.3);
  modal(
    win ? 'Village saved!' : 'Gate breached!',
    (win
      ? 'You defended the village for <b>60 seconds</b> with ' + game.hp + ' hearts left.'
      : 'You held out for <b>' + Math.floor(game.time) + ' seconds</b>. Try slowing the pack near a Boom tower.') +
      '<p>' +
      game.kills +
      ' monsters defeated</p>',
    [['Play again', reset]],
  );
}
type Effect = Event & { life: number };
let effects: Effect[] = [];
function effect(e: Event) {
  effects.push({ ...e, at: { ...e.at }, life: 0 });
  if (e.type === 'hit') note([680, 970, 130][e.kind]!, e.kind === 2 ? 0.07 : 0.025, 0.11, 0.44);
  if (e.type === 'leak') note(175, 0.13, 0.35, 0.3);
  if (e.type === 'kill') note(880, 0.035, 0.15, 1.5);
  if (e.type === 'wave') {
    note(360, 0.12, 0.5, 2);
    say(e.kind === 3 ? 'Final wave · Hold the gate!' : 'Wave 2 · Here come reinforcements!');
  }
}
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
function draw(now: number) {
  const c = ctx;
  art.use(c);
  c.drawImage(terrain, 0, 0);
  c.save();
  c.scale(ratio, ratio);
  c.save();
  c.translate(left, top);
  c.scale(sx, sy);
  const focus = edit >= 0 ? edit : hover;
  if (focus >= 0) {
    const t = game.towers[focus],
      r = t ? radius(t) : specs[kind]!.range;
    const p = map(sites[focus]!);
    c.beginPath();
    c.arc(p.x, p.y, r, 0, Math.PI * 2);
    c.fillStyle = '#3875ed33';
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = '#ffffffed';
    c.setLineDash([9, 7]);
    c.stroke();
    c.setLineDash([]);
  }
  sites.forEach((v, i) => {
    const p = map(v),
      t = game.towers[i];
    art.at(p.x, p.y, focus === i ? 1.07 : 1);
    if (t) art.tower(t.kind, t.level);
    else art.pad(focus === i);
    art.end();
  });
  if (!running) {
    for (const i of [1, 0]) {
      const p = map({ x: 128 + 55 * i, y: 155 + i * 8 });
      art.at(p.x, p.y, 1.08);
      art.monster(i, now * 0.48 + i);
      art.end();
    }
  }
  for (const f of game.foes) {
    const p = map(f);
    art.at(p.x, p.y, 1);
    art.monster(f.kind, game.time + f.id, f.flash > 0, f.slow > 0);
    const y = f.kind === 2 ? -86 : -57;
    if (f.hp < f.max) {
      c.fillStyle = '#152547';
      c.fillRect(-18, y, 36, 7);
      c.fillStyle = f.slow > 0 ? '#64eeff' : '#8fee76';
      c.fillRect(-16, y + 2, (32 * f.hp) / f.max, 3);
    }
    art.end();
  }
  for (const e of effects) {
    const p = map(e.at),
      life = e.life;
    if (e.from) {
      const o = map(e.from),
        k = e.kind,
        color = specs[k]!.color,
        u = Math.min(1, life * 10);
      const x = o.x + (p.x - o.x) * u,
        y = o.y - 67 + (p.y - o.y + 47) * u - 28 * Math.sin(u * Math.PI);
      if (u < 1) {
        c.beginPath();
        c.moveTo(x - (p.x - o.x) * 0.16, y - (p.y - o.y + 47) * 0.16);
        c.lineTo(x, y);
        c.strokeStyle = color;
        c.lineWidth = 6;
        c.stroke();
        art.glow(x, y, 14, color);
        art.star(x, y, 1);
      } else if (k) {
        c.beginPath();
        c.arc(p.x, p.y, Math.min(1, life * 3) * (k === 2 ? 88 : 74), 0, Math.PI * 2);
        c.globalAlpha = Math.max(0, 1 - life * 2.7);
        c.strokeStyle = color;
        c.lineWidth = 6;
        c.fillStyle = color + '77';
        c.stroke();
        c.fill();
        c.globalAlpha = 1;
      }
    } else if (e.type !== 'wave') {
      c.globalAlpha = Math.min(1, Math.max(0, 2 - life * 3));
      c.font = '25px "Lilita One"';
      c.textAlign = 'center';
      c.lineWidth = 5;
      c.strokeStyle = '#15284c';
      const reward = e.type === 'kill',
        label = (reward ? '+' : '−') + (reward ? (e.kind === 2 ? 13 : 7) : e.kind === 2 ? 3 : 1);
      c.fillStyle = reward ? '#ffe75b' : '#ff7681';
      c.strokeText(label, p.x, p.y - 40 - life * 52);
      c.fillText(label, p.x, p.y - 40 - life * 52);
      for (let i = 0; i < 7; i++)
        art.star(
          p.x + Math.sin(i * 7.2) * life * 80,
          p.y - 18 + Math.cos(i * 7.2) * life * 80,
          0.8 - life,
          reward ? '#fff5b4' : '#ff7586',
        );
      c.globalAlpha = 1;
    }
  }
  c.restore();
  const reduced = reducedMotion.matches;
  for (let i = 1; i <= 116 && !reduced; i++) {
    const x = (i * 179.34 + Math.sin(now * 0.5 + i) * 19) % innerWidth,
      y = (i * 387.23 + now * (10 + (i % 22))) % innerHeight;
    c.fillStyle = '#ffffffaa';
    c.beginPath();
    c.arc(x, y, 0.8 + (i % 4) * 0.53, 0, 7);
    c.fill();
  }
  c.restore();
}
let last = performance.now(),
  carry = 0,
  refresh = 0;
function frame(now: number) {
  const dt = Math.max(0, (now - last) / 1000);
  last = now;
  if (running && !dialog.open && !game.over) {
    carry += dt;
    while (carry >= 1 / 60 && !game.over) {
      game.step(1 / 60);
      carry -= 1 / 60;
      for (const e of effects) e.life += 1 / 60;
      effects = effects.filter((e) => e.life < (e.type === 'hit' ? 0.4 : 0.7));
    }
    if (game.over) {
      hud();
      finish();
    }
  }
  if (now >= refresh && (running || until > 0)) {
    hud();
    refresh = now + 100;
    if (now >= until) until = 0;
  }
  draw(now / 1000);
  requestAnimationFrame(frame);
}
window.onresize = resize;
reset();
resize();
requestAnimationFrame(frame);
