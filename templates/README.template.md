<!--
  This file is a TEMPLATE. scripts/generate.js fills the double-brace placeholders and writes README.md.
  Edit this file (not README.md) to change the layout or wording.
-->
<div align="center">

<img src="assets/header.svg" alt="{{HEADER_ALT}}" width="800">

<img src="assets/pet.svg" alt="{{PET_ALT}}" width="800">

</div>

{{PLAY_SECTION}}
### Player card

<img src="assets/card.svg" alt="{{CARD_ALT}}" width="800">

### {{PET}}'s stats

<img src="assets/stats.svg" alt="{{STATS_ALT}}" width="800">

### Inventory

{{BUTTONS}}

### What {{PET}} has eaten

<img src="assets/eaten.svg" alt="{{EATEN_ALT}}" width="800">

### Quest log

<img src="assets/quests.svg" alt="{{QUESTS_ALT}}" width="800">

{{QUEST_LINKS}}

<details>
<summary>What does everything about {{PET}} mean?</summary>

<br>

{{PET}} is a tiny pet bot that is fed by my real GitHub activity. A script rebuilds her every hour with a GitHub Action, so what you see reflects what I have been doing lately. Her look is modelled on a real tortoiseshell cat: black fur, an orange blaze, white paws and a blue collar. She is drawn as pixel art, one square at a time, and even the lettering is built from squares.

**Mood** (how recently I contributed)

{{MOOD_RULES}}

**Hunger bar**: the number of days since my last contribution, filled up to {{HUNGER_MAX}} days. A full bar means {{PET}} is very hungry.

**Evolution** (total contributions in the last year)

{{STAGE_TABLE}}

The evolution bar shows progress toward the next stage. Legends get wings and a halo.

**Level and XP**: every contribution is XP. The XP bar shows progress to the next level.

**Streak**: consecutive days with at least one contribution. It stays alive through a quiet today if yesterday was active.

**Time of day**: between {{NIGHT_START}} and {{NIGHT_END}} US Eastern, the scene turns to night with a moon, and {{PET}} wears a nightcap. The background also follows the season.

**Visitor love**: the pet, treat and play buttons open a pre-filled GitHub issue. A GitHub Action reads it, adds to the counters, makes {{PET}} react (hearts, a fish treat or a yarn ball, and a thank-you in her speech bubble) and closes the issue. A visit can even wake her up if she is napping.

**Extras**: confetti falls for {{CONFETTI_DAYS}} days after one of my pull requests is merged. Each GitHub star I have earned adds one small star to the sky (up to {{MAX_STARS}}).

**What {{PET}} has eaten**: the mix of programming languages across my repositories.

**Quest log**: my pinned repositories. In progress means pushed to in the last 30 days, Resting means 30 to 180 days, and Completed means older or archived. A Party quest is a repository owned by someone else that I contribute to.

</details>
