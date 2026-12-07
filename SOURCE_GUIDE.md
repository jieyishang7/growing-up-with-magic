# Source guide

This guide lists where the data in **Growing Up with Magic** comes from. The first part covers the sources behind the finished [pop-up storybook](https://jieyishang7.github.io/growing-up-with-magic/). The second part covers the extra data behind the first prototype, the [Evidence Atlas](https://jieyishang7.github.io/growing-up-with-magic/evidence.html). The last part lists additional research: background reading and sources that were considered but not used.

## Part 1. Sources used in the storybook

| What | Source | Coverage | File |
| --- | --- | --- | --- |
| Disney film list | [Walt Disney Animation Studios film catalogue](https://disneyanimation.com/films/) | 64 films, *Snow White and the Seven Dwarfs* (1937) to *Zootopia 2* (2025); titles and years recorded 30 October 2026 | [`data/disney/disney_films.csv`](data/disney/disney_films.csv) |
| Pixar film list | [pixarfilms](https://github.com/erictleung/pixarfilms) by Eric Leung and contributors (CC0), checked against [Pixar's feature films](https://www.pixar.com/feature-films) | 31 films, *Toy Story* (1995) to *Toy Story 5* (2026) | [`data/raw/pixar_films.csv`](data/raw/pixar_films.csv) |
| Combined film list | Both lists above | 95 films | [`data/processed/films_master.csv`](data/processed/films_master.csv) |
| IMDb rating, votes and summary | Each film's IMDb title page | All 95 films, recorded 3 December 2026 | [`data/annotations/imdb_user_checked.csv`](data/annotations/imdb_user_checked.csv) |
| Eight islands | The author's reading of each film's story | All 95 films: one primary island each, plus secondary islands | [`data/annotations/film_islands.csv`](data/annotations/film_islands.csv) |
| Posters | The studios' official film catalogues | All 95 films (64 Disney, 31 Pixar) | [`sources/POSTER_PREVIEW.md`](sources/POSTER_PREVIEW.md) |
| Background reading | [Disney Wiki](https://disney.fandom.com/wiki/The_Disney_Wiki) | Used to read up on the films; no data taken from it | — |

### Which films count

The two groups are defined by **production studio**, not by Disney ownership or distribution:

- **Disney** means feature films made by Walt Disney Animation Studios, as listed in its own catalogue, including the studio's earlier names.
- **Pixar** means feature films made by Pixar Animation Studios. Pixar is part of the Disney company, but its films are counted only once, as Pixar.
- Disney live-action films and remakes, DisneyToon, television, Marvel and Lucasfilm are left out.

Films are matched by title, year and studio together, never by title alone.

### Notes on each source

- **IMDb.** The rating, vote count and one-line plot summary were read from each film's IMDb title page on 3 December 2026. Ratings change over time, so the figures describe that date. The mean across all 95 films is 7.2.
- **Eight islands.** The islands are not a measured quantity. They are the author's interpretation of the life lesson at the heart of each story, grouped into eight recurring lessons. See the [README](README.md#data-and-method).
- **Posters.** The storybook links each poster from the studio's website rather than storing a copy. The full list, with each film's official page and poster link, is in the [poster guide](sources/POSTER_PREVIEW.md).

## Part 2. The Evidence Atlas prototype (November 2026)

The first prototype used some extra data. Its method is in [METHODOLOGY.md](METHODOLOGY.md), and its statistics are in the [Data Report](DATA_REPORT.md).

### Pixar data tables

All six tables come from the [pixarfilms package](https://github.com/erictleung/pixarfilms), snapshot `e85a10a77b043d45fe8d950dbdf4d27886ccf520` (CC0; see [`sources/PIXARFILMS-LICENSE.md`](sources/PIXARFILMS-LICENSE.md)).

| File | Rows × columns | Contents |
| --- | --- | --- |
| [pixar_films.csv](data/raw/pixar_films.csv) | 31 × 6 | Title, release date, runtime, certificate and plot |
| [public_response.csv](data/raw/public_response.csv) | 31 × 17 | Aggregate ratings and review counts |
| [box_office.csv](data/raw/box_office.csv) | 31 × 5 | Budget and box-office takings |
| [genres.csv](data/raw/genres.csv) | 228 × 3 | Genre labels, several per film |
| [themes_vox.csv](data/raw/themes_vox.csv) | 124 × 2 | Story themes from a Vox article, covering 17 films up to 2016 |
| [pixar_franchises.csv](data/raw/pixar_franchises.csv) | 17 × 2 | Six franchise groups |

The Vox themes are an editorial reading of selected films, not audience data, and were not extended to other films.

### Pilot theme coding

For the Evidence Atlas, a small pilot set of films was coded by hand for themes (10 films), life stages (8 films) and relationships (8 films): [`film_themes.csv`](data/annotations/film_themes.csv), [`film_life_stages.csv`](data/annotations/film_life_stages.csv) and [`film_relationships.csv`](data/annotations/film_relationships.csv). The storybook replaced this pilot with the eight-island coding of all 95 films.

### Early IMDb supplement (superseded)

On 19 November 2026 the author supplied a JMP worksheet (`IDS_009.jmp`) with IMDb-style scores for 93 films. Only title, year, studio and the score column were extracted ([`data/raw/user_jmp_imdb.csv`](data/raw/user_jmp_imdb.csv); import record in [`sources/user_jmp_import.json`](sources/user_jmp_import.json)). Its source and observation dates were unknown, so the scores were treated as unverified. They were **replaced by the IMDb title-page data of 3 December 2026** listed in Part 1.

## Additional research

During the research stage (October–November 2026) I also read around the topic and looked at other possible data sources. None of these are part of the project's data, but they shaped how the films were read and which sources were chosen.

### Reading

[Izarra de Luna & Gelado Marcos (2024), *Disney Reloaded*](https://doi.org/10.3390/journalmedia5040091), an open-access study (CC BY 4.0) of character arcs in 23 Disney Animation films (1994–2018), gave a framework for thinking about character growth.

### Considered but not used

| Source | Why it was not used |
| --- | --- |
| [IMDb non-commercial datasets](https://data.imdb.com/non-commercial-datasets/) | The bulk files have ratings but no plot summaries; the title pages were used instead. |
| [IMDb list of Pixar films](https://www.imdb.com/list/ls087911008/) and [of Disney films](https://www.imdb.com/list/ls026785255/) | User-made lists, not official studio catalogues. |
| [TMDB API](https://developer.themoviedb.org/docs/getting-started) | Planned for viewer reviews; not needed for the final design. |
| [MovieLens 1M](https://files.grouplens.org/datasets/movielens/ml-1m-README.txt) | Ratings by user age bracket, but too old to cover recent films. |
| [Disney API](https://disneyapi.dev/) | Character data from a community project, not an official source. |

### Excluded

- [The Disney Movies Dataset (Kaggle, crystalbaby)](https://www.kaggle.com/datasets/crystalbaby/the-disney-movies-dataset): its own data card says the data is **synthetic**, with invented titles and future releases, so it cannot describe real films.
- [Disney Animation data sets](https://www.disneyanimation.com/data-sets/): graphics research resources, not film data.

## Rights

Film titles, posters and related marks belong to The Walt Disney Company and Pixar Animation Studios. IMDb data is used under IMDb's non-commercial terms. This is a non-commercial student project, not affiliated with or endorsed by either studio.
