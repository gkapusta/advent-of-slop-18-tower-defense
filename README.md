# Snowguard

[Play Snowguard](https://gkapusta.github.io/advent-of-slop-18-tower-defense/) · Day 18 of [Advent of AI Slop](https://advent-of-slop.quesma.com), Tower defense.

Keep the village gate standing for one minute. Monsters follow the snowy trail from the cave. Each arrival costs one heart, or three for a crowned monster. Survive with at least one of your ten hearts to win.

## How to play

Choose a tower, then tap a **+** to build. Press **Start wave** immediately for an optional starter setup. Towers fire on their own. Bolt shoots quickly, Frost slows groups and Boom deals area damage. Try pairing Frost and Boom at a bend.

Spend coins earned from defeated monsters during the three waves. Tap a tower to see its range, upgrade it twice or sell it. Sales return the full cost before the start and 75% during play. Keys **1**, **2** and **3** select towers. **P** pauses play.

## How it was made

GPT-6 in Codex built the game with TypeScript and Vite. Canvas 2D draws the snowy village, towers, characters and effects. A fixed 60 Hz simulation handles movement, targeting, damage and upgrades. Chrome tests covered desktop and emulated touch play. The session did not expose a reliable token count.

## Sources

The artwork and Web Audio effects are original and generated in code. The bundled fonts are [Lilita One](https://fontsource.org/fonts/lilita-one) and [Nunito](https://fontsource.org/fonts/nunito). The [Advent template](https://github.com/QuesmaOrg/advent-of-slop-template) provides the calendar badge and publishing workflow.

## Development

Use Node 26 and pnpm. Run `pnpm install` and `pnpm dev` to play locally. Run `pnpm test` for the simulation checks and `pnpm build` for typechecking and the production build. Pushing to main publishes to GitHub Pages.
