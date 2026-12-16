# Start here

## Play first

Open `prototype/index.html` in a browser and play about five runs. It's gray on purpose. The questions to keep in mind are under milestone 0 in `docs/roadmap.md`.

## Set up

1. Unzip this folder where you keep projects. Agent files live in `.claude`, which your computer may hide. It's there.
2. **Rename `project-rules.md` to `CLAUDE.md`.** Claude Code only loads it automatically under that name.
3. Make sure Node.js is installed (`node -v` should print a version).
4. Open a terminal in the folder and run `claude`.
5. Approve the `playwright` server when asked. It lets the two design agents open and play the game in a browser.
6. Type `/mcp` to check that `playwright` is connected.

## First prompt

Fill in your notes and paste this into Claude Code:

> Read CLAUDE.md and everything in docs/. I've played the prototype, and here are my notes: [what felt good, what felt flat, whether you wanted another run].
>
> First, tell me whether my notes point to a rule problem or a presentation problem, and suggest the smallest change for each. If you suggest a rule change, test it with reference/simulate.mjs and show me the numbers before and after.
>
> Then show me a short plan for milestone 1. Wait for my OK before you write code.

## After you approve the plan

> Go ahead with milestone 1. Build the engine first, with tests against reference/rules.mjs. Then the playable game, still gray. When it runs, use the ux-critic agent on it, fix anything that blocks play, and tell me how to open it on my phone.

## Prompts for later

**Upgrades**

> Use the balance-designer agent to add Ice and Iron, one at a time. For each, show me the numbers with and without it, and one situation where a player would refuse it.

**Choosing the look**

> Use the art-director agent to build the three directions in docs/art-direction.md on the same saved run. Give me one link for each, plus its recommendation.

**Testing sound**

> Prototype the two sound ideas in docs/art-direction.md, separate from the game. Give me switches to turn each on and off, and export the raw sounds so I can work on them myself.

**More research**

> Pick two topics from "Still to look into" in docs/research.md. Find good sources, and propose one rule or upgrade for each. Add what you learn to research.md with links.

## What's in the folder

| File | What it's for |
|---|---|
| `prototype/index.html` | Gray playable version |
| `project-rules.md` | Rename to `CLAUDE.md`. Project rules Claude Code reads every session |
| `docs/game-design.md` | Rules, balance results, upgrades, endless mode |
| `docs/research.md` | The science, with sources, and how the game uses it |
| `docs/roadmap.md` | Milestones 0 to 7, plus later ideas |
| `docs/ux-principles.md`, `docs/art-direction.md` | What the design agents work from |
| `.claude/agents/` | Art director, UX critic, balance designer |
| `reference/` | Working rules and the simulator |
| `.mcp.json` | Browser access for the design agents |
