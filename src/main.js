import { getNode, getNodes, cloneTemplate, on, delegateOn } from './utils/dom.js';
import { loadJson, loadJsonUrls } from './utils/fetch.js';
import { switchTheme, loadDefaultTheme } from './utils/theme.js';

const planetsUrl = {};

function hideLoader() {
  const loader = getNode('#fetch-loader');
  loader.hidden = true;
}

function showLoader() {
  const loader = getNode('#fetch-loader');
  loader.hidden = false;
}

function compareMovie(m1, m2) {
  return m1.episode_id - m2.episode_id;
}

function comparePlanets(p1, p2) {
  return p1.name.localeCompare(p2.name);
}

function makeDomMovies(movies) {
  const moviesSorted = movies.toSorted(compareMovie);
  const moviesDom = [];
  for (const movie of moviesSorted) {
    const tmpl = cloneTemplate('#movie-template');
    getNode('.movie-episode', tmpl).textContent = movie.episode_id;
    getNode('.movie-name', tmpl).textContent = movie.title;
    getNode('.movie-episode', tmpl).textContent = movie.episode_id;
    tmpl.dataset.movieId = movie.episode_id;
    planetsUrl[movie.episode_id] = movie.planets;
    moviesDom.push(tmpl);
  }
  getNode('#movies').replaceChildren(...moviesDom);
}

function makeDomPlanets(planets, movieDom) {
  const planetsSorted = planets.toSorted(comparePlanets);
  const planetsDom = [];
  for (const planet of planetsSorted) {
    const tmpl = cloneTemplate('#planet-template');
    getNode('.planet-name', tmpl).textContent = planet.name;
    getNode('.planet-climate', tmpl).textContent = planet.climate;
    getNode('.planet-diameter', tmpl).textContent = planet.diameter;
    planetsDom.push(tmpl);
  }
  getNode('.planets', movieDom).replaceChildren(...planetsDom);
}

function togglePlanets(movieDom) {
  const planetsDom = getNode('.planets', movieDom);
  planetsDom.hidden = !planetsDom.hidden;
}

const movies = await loadJson('https://swapi.dev/api/films/');
hideLoader();
makeDomMovies(movies.results);

delegateOn('#movies', '.btn-planets', 'click', async (btn) => {
  btn.classList.toggle('selected');
  const movieDom = btn.closest('.movie');
  // If planets already exist, toggle them.
  if (getNodes('.planet', movieDom).length > 0) {
    return togglePlanets(movieDom);
  }

  const episodeId = movieDom.dataset.movieId;
  const urls = planetsUrl[episodeId];
  showLoader();
  const planets = await loadJsonUrls(urls);
  hideLoader();
  makeDomPlanets(planets, movieDom);
});

on('#theme-toggle', 'click', switchTheme);
loadDefaultTheme();
