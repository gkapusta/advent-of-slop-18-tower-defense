export type Point = { x: number; y: number };
export const sites = [
  [207, 270],
  [462, 289],
  [466, 103],
  [712, 252],
  [716, 426],
  [968, 165],
  [960, 475],
].map(([x, y]) => ({ x: x!, y: y! }));
// Sample the rounded track once. A monster's progress is distance along it.
const corners = [
  [92, 157],
  [337, 157],
  [337, 414],
  [589, 414],
  [589, 124],
  [841, 124],
  [841, 366],
  [1070, 366],
].map(([x, y]) => ({ x: x!, y: y! }));
const lerp = (p: Point, q: Point, t: number) => ({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t });
const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
export const trail = [corners[0]!];
function line(p: Point) {
  const a = trail.at(-1)!,
    n = Math.ceil(dist(a, p));
  for (let i = 1; i <= n; i++) trail.push(lerp(a, p, i / n));
}
for (let i = 1; i < corners.length - 1; i++) {
  const c = corners[i]!,
    prev = corners[i - 1]!,
    next = corners[i + 1]!;
  const a = lerp(c, prev, 64 / dist(c, prev)),
    b = lerp(c, next, 64 / dist(c, next));
  line(a);
  for (let j = 1; j <= 6; j++) {
    const t = j / 6;
    line(lerp(lerp(a, c, t), lerp(c, b, t), t));
  }
}
line(corners.at(-1)!);
export const specs = [
  { name: 'Bolt', info: 'Fast shots', price: 50, range: 183, damage: 12, delay: 0.39, color: '#75ebad' },
  { name: 'Frost', info: 'Slows foes', price: 60, range: 168, damage: 8, delay: 0.72, color: '#67e8ff' },
  { name: 'Boom', info: 'Area blast', price: 80, range: 178, damage: 32, delay: 1.55, color: '#ff9363' },
];
export type Tower = { kind: number; level: number; cool: number; cost: number };
export type Enemy = Point & {
  hp: number;
  max: number;
  s: number;
  slow: number;
  speed: number;
  kind: number;
  id: number;
  flash: number;
};
export const price = (t: Tower) => Math.round(specs[t.kind]!.price * (0.6 + 0.2 * t.level));
export const radius = (t: Tower) => specs[t.kind]!.range + (t.level - 1) * 15;
export const refund = (t: Tower, ready: boolean) => Math.floor(t.cost * (ready ? 1 : 0.75));
export type Event = { type: 'hit' | 'kill' | 'leak' | 'wave'; at: Point; kind: number; from?: Point };
export class Game {
  time = 0;
  hp = 10;
  gold = 120;
  kills = 0;
  spawn = 0;
  next = 0;
  wave = 1;
  towers: (Tower | null)[] = sites.map((_, i) => (i === 1 ? { kind: 0, level: 1, cool: 0, cost: 50 } : null));
  foes: Enemy[] = [];
  emit: (e: Event) => void = () => {};
  get over() {
    return this.hp <= 0 || this.time >= 60;
  }
  buy(i: number, kind: number) {
    const spec = specs[kind]!;
    if (this.towers[i] || this.gold < spec.price) return false;
    this.gold -= spec.price;
    this.towers[i] = { kind, level: 1, cool: 0, cost: spec.price };
    return true;
  }
  upgrade(i: number) {
    const t = this.towers[i];
    if (!t || t.level >= 3 || this.gold < price(t)) return false;
    this.gold -= price(t);
    t.cost += price(t);
    t.level++;
    return true;
  }
  sell(i: number, ready: boolean) {
    const t = this.towers[i];
    if (!t) return;
    this.gold += refund(t, ready);
    this.towers[i] = null;
  }
  step(dt: number) {
    if (this.over) return;
    this.time = this.time + dt >= 60 - 1e-9 ? 60 : this.time + dt;
    const wave = 1 + Number(this.time >= 20) + Number(this.time >= 40);
    if (this.wave !== wave) {
      this.wave = wave;
      this.emit({ type: 'wave', kind: wave, at: trail[0]! });
    }
    if (this.time >= this.next && this.time < 51) {
      const id = this.spawn++,
        heavy = id % 8 === 7,
        swift = !heavy && id % 4 === 2,
        kind = heavy ? 2 : swift ? 1 : 0;
      const hp = (heavy ? 139 : swift ? 40 : 59) * (1 + this.time * 0.029);
      this.foes.push({
        ...trail[0]!,
        id,
        hp,
        max: hp,
        s: 0,
        speed: (swift ? 169 : heavy ? 88 : 114) + this.time * 0.42,
        slow: 0,
        kind,
        flash: 0,
      });
      this.next += this.time < 15 ? 1.14 : this.time < 32 ? 0.84 : 0.6;
    }
    for (const f of this.foes) {
      f.flash -= dt;
      f.slow -= dt;
      f.s += dt * f.speed * (f.slow > 0 ? 0.48 : 1);
      Object.assign(f, trail[Math.floor(f.s)] ?? trail.at(-1));
      if (f.s >= trail.length - 1) {
        this.hp = Math.max(0, this.hp - (f.kind === 2 ? 3 : 1));
        f.hp = 0;
        this.emit({ type: 'leak', kind: f.kind, at: f });
      }
    }
    for (const [i, t] of this.towers.entries()) {
      if (!t) continue;
      t.cool -= dt;
      if (t.cool > 0) continue;
      const origin = sites[i]!,
        spec = specs[t.kind]!;
      let target: Enemy | undefined;
      for (const f of this.foes)
        if (f.hp > 0 && (!target || target.s < f.s) && dist(f, origin) <= radius(t)) target = f;
      if (!target) continue;
      this.emit({ type: 'hit', at: target, from: origin, kind: t.kind });
      t.cool = spec.delay;
      for (const f of this.foes) {
        if (f.hp <= 0 || (target !== f && (t.kind === 0 || dist(f, target) > (t.kind === 1 ? 74 : 88)))) continue;
        f.hp -= spec.damage * (1 + (t.level - 1) * 0.84);
        f.flash = 0.11;
        if (t.kind === 1) f.slow = 1.65;
        if (f.hp <= 0) {
          this.kills++;
          this.gold += f.kind === 2 ? 13 : 7;
          this.emit({ type: 'kill', kind: f.kind, at: f });
        }
      }
    }
    this.foes = this.foes.filter((f) => f.hp > 0);
  }
}
