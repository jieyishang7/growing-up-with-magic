# Growing Up with Magic

**An interactive pop-up storybook of Disney & Pixar feature films**

GSAPP Data Visualization · Jay Jieyi Shang

### ✦ [Open the storybook](https://jieyishang7.github.io/growing-up-with-magic/) ✦

![The storybook cover](docs/screenshots/cover.jpg)

## The idea

I grew up watching Disney and Pixar films, over and over. Only later did I realise they were teaching me more than they entertained me. They showed me how to be brave, how to lose someone, how to belong and how to become myself.

This project asks one question: **if you look at all of these films together, which life lessons do they teach?**

I gathered **95 feature films**, 64 from Walt Disney Animation Studios and 31 from Pixar, released from *Snow White* (1937) to 2026. I read each story for the lesson at its heart and grouped the films into **eight islands**, one for each lesson. Because these stories first reached me as a child turning pages, the data is told as a storybook. Each lesson is a chapter that rises from the page as a pop-up scene.

## How to read the book

| | |
|---|---|
| ![Contents: the Eight Islands](docs/screenshots/contents.jpg) | **Contents: the Eight Islands.** Each island is one life lesson, and its land grows with the number of films it holds. Each bloom is a film. Hover a bloom to see its poster, with golden routes flying to the other islands the film also touches. Islands that share films sit closer together. |
| ![Chapter I: Childhood & Maturing](docs/screenshots/ch1.jpg) | **Chapters I–VIII.** Turning a page raises a pop-up scene. Each film in the chapter is a *keepsake* in that scene. **Size** is the IMDb rating, the **frame** shows the studio (petal edge = Disney, crystal edge = Pixar), and the **dots** mark the film's secondary islands. Click a keepsake for the film's story card. |
| ![Chapter VIII: Acceptance & Society](docs/screenshots/ch8.jpg) | **The timeline.** All 95 films sit along the bottom strip, either by release year or by IMDb rank. The open chapter's films light up, so you can see how one lesson travels across almost ninety years. |
| ![Back cover](docs/screenshots/back.jpg) | **Back cover.** Sources and credits. |

### The eight chapters

| Chapter | Island | Films |
|:-:|---|:-:|
| I | Childhood & Maturing | 9 |
| II | Identity & Self-Discovery | 12 |
| III | Family & Belonging | 15 |
| IV | Friendship & Connection | 16 |
| V | Love & Loss | 8 |
| VI | Courage & Adventure | 17 |
| VII | Dreams & Purpose | 12 |
| VIII | Acceptance & Society | 6 |

## Data and method

- **Films.** 95 feature films: Walt Disney Animation Studios' official catalogue (64) and Pixar Animation Studios' feature films (31). Pixar films are not counted again as Disney films, and other Disney-distributed productions are left out.
- **Ratings and summaries.** IMDb rating, vote count and plot summary for all 95 films were recorded from each film's IMDb title page on 3 December 2026 ([`data/annotations/imdb_user_checked.csv`](data/annotations/imdb_user_checked.csv)). The mean rating across all 95 films is 7.2.
- **Islands.** I read the story of each of the 95 films, noted the life lesson it returns to, and merged recurring lessons into eight islands. Every film has exactly one *primary* island (its chapter), and 91 of the 95 also speak to one or more *secondary* islands ([`data/annotations/film_islands.csv`](data/annotations/film_islands.csv)). The lessons are my own interpretation of each story's central theme, not a measured quantity.
- **Posters.** Each film uses its studio's official catalogue poster, linked from the studio's website ([`src/posters-data.json`](src/posters-data.json)).
- **Scenery.** The pop-up scenes are generic illustrations, each loosely inspired by one film in the chapter. Each chapter also displays one film image or poster supplied by the author. These are decoration only.

The earlier data report remains available: [Data Report](DATA_REPORT.md) · [Source Guide](SOURCE_GUIDE.md) · [Methodology](METHODOLOGY.md).

## Explore

| Page | About |
|---|---|
| **[The Pop-up Storybook](https://jieyishang7.github.io/growing-up-with-magic/)** | The finished project, and the site's home page |
| **[The Eight Islands](https://jieyishang7.github.io/growing-up-with-magic/islands.html)** | The flat 2D map that the book's contents grew from |
| **[Evidence Atlas](https://jieyishang7.github.io/growing-up-with-magic/evidence.html)** | The first prototype, from the data-report stage |

## Sources

- IMDb Dataset: ratings, votes and plot summaries
- [Walt Disney Animation Studios](https://disneyanimation.com/films/): film catalogue and posters
- [Pixar Animation Studios](https://www.pixar.com/feature-films): film catalogue and posters
- [Disney Wiki](https://disney.fandom.com/): background reading on the films
- [pixarfilms](https://github.com/erictleung/pixarfilms) by Eric Leung and contributors (CC0): the original Pixar metadata snapshot

## Credits and rights

Designed by **Jay Jieyi Shang** for the GSAPP Data Visualization course at Columbia University. Built with [Three.js](https://threejs.org/) and [D3](https://d3js.org/).

**AI assistance:** I used AI coding assistants (OpenAI Codex and Anthropic Claude) to help me build this project: gathering and checking data, writing and debugging code, and drafting documentation. The concept, the storybook design, the eight life lessons and the reading of each film are my own, and I directed and reviewed the work throughout.

This is a non-commercial student project. Film titles, posters and related marks belong to The Walt Disney Company and Pixar Animation Studios. They are used here for commentary and education, and the project is not affiliated with or endorsed by either studio.
