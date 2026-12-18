import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, trail, sites, price, radius } from '../src/game.ts';

function advance(game, seconds) {
  for (let i = 0; i < 60 * seconds; i++) game.step(1 / 60);
}

test('the trail is continuous and all build spots cover a section', () => {
  for (let i = 1; i < trail.length; i++) {
    const a = trail[i - 1],
      b = trail[i];
    assert.ok(Math.hypot(a.x - b.x, a.y - b.y) <= 1.00001);
  }
  for (const s of sites) {
    const nearest = Math.min(...trail.map((p) => Math.hypot(p.x - s.x, p.y - s.y)));
    assert.ok(nearest > 70 && nearest < 160);
  }
});
test('building respects cost and occupancy, upgrades extend range and sales refund the investment', () => {
  const g = new Game();
  assert.ok(g.buy(3, 2));
  assert.equal(g.gold, 40);
  assert.equal(g.buy(0, 0), false);
  assert.equal(g.buy(1, 0), false);
  const t = g.towers[1],
    r = radius(t);
  assert.equal(price(t), 40);
  assert.ok(g.upgrade(1));
  assert.ok(radius(t) > r);
  assert.equal(g.gold, 0);
  g.sell(1, true);
  assert.equal(g.gold, 90);
  g.sell(3, false);
  assert.equal(g.gold, 150);
  g.sell(3, false);
  assert.equal(g.gold, 150);
});
test('an undefended gate falls before one minute and stops the clock', () => {
  const g = new Game();
  g.sell(1, true);
  advance(g, 60);
  assert.ok(g.time > 10 && g.time < 60);
  assert.equal(g.hp, 0);
  assert.ok(g.over);
  const end = g.time;
  advance(g, 1);
  assert.equal(g.time, end);
});
test('a mixed defense can survive three waves with earned gold in exactly 3600 steps', () => {
  const g = new Game();
  const waves = [g.wave];
  g.emit = (e) => {
    if (e.type === 'wave') waves.push(e.kind);
  };
  assert.ok(g.buy(0, 0));
  assert.ok(g.buy(3, 1));
  advance(g, 18);
  assert.ok(g.buy(4, 2));
  advance(g, 10);
  assert.ok(g.buy(5, 2));
  advance(g, 10);
  assert.ok(g.buy(2, 0));
  advance(g, 6);
  assert.ok(g.buy(6, 0));
  advance(g, 15);
  assert.equal(g.over, false);
  advance(g, 1);
  assert.equal(g.time, 60);
  assert.ok(g.hp > 0 && g.over);
  assert.deepEqual(waves, [1, 2, 3]);
});
