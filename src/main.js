import { getNode, getNodes, cloneTemplate, forEach, on } from './utils/dom.js';
import { loadJson, loadJsonUrls } from './utils/fetch.js';

// ---------------------------------------------------------------------------
// Constantes
// ---------------------------------------------------------------------------

// Miroir si swapi.dev est lent : 'https://chabloz.eu/sw/films'
const MOVIES_URL = 'https://swapi.dev/api/films/';
const THEME_KEY = 'theme';

// "Carnet" : identifiant du film (episode_id) -> URLs de ses planètes
const planetsByMovie = {};

// ---------------------------------------------------------------------------
// Loader (retour visuel)
// ---------------------------------------------------------------------------

// Nombre de chargements en cours. Il vaut 1 au départ car le loader
// est déjà visible à l'ouverture de la page (chargement initial des films).
let loadingCount = 1;

function showLoader() {
  loadingCount++;
  getNode('#fetch-loader').hidden = false;
}

function hideLoader() {
  loadingCount--;
  // On ne masque le loader que si TOUS les chargements sont terminés
  if (loadingCount === 0) {
    getNode('#fetch-loader').hidden = true;
  }
}

// ---------------------------------------------------------------------------
// Films
// ---------------------------------------------------------------------------

async function loadMovies() {
  const data = await loadJson(MOVIES_URL);
  const movies = data.results;
  movies.sort((a, b) => a.episode_id - b.episode_id);
  return movies;
}

function createMovieDom(movie) {
  const movieDom = cloneTemplate('#movie-template');
  getNode('.movie-name', movieDom).textContent = movie.title;
  getNode('.movie-episode', movieDom).textContent = movie.episode_id;
  movieDom.dataset.movieId = movie.episode_id;
  return movieDom;
}

function displayMovies(movies) {
  const moviesNode = getNode('#movies');
  for (const movie of movies) {
    planetsByMovie[movie.episode_id] = movie.planets;
    moviesNode.append(createMovieDom(movie));
  }
}

// ---------------------------------------------------------------------------
// Planètes
// ---------------------------------------------------------------------------

async function loadPlanets(movieId) {
  const planets = await loadJsonUrls(planetsByMovie[movieId]);
  planets.sort((a, b) => a.name.localeCompare(b.name));
  return planets;
}

function createPlanetDom(planet) {
  const planetDom = cloneTemplate('#planet-template');
  getNode('.planet-name', planetDom).textContent = planet.name;
  getNode('.planet-climate', planetDom).textContent = planet.climate;
  getNode('.planet-diameter', planetDom).textContent = planet.diameter;
  return planetDom;
}

async function onPlanetsClick(btn) {
  const movieId = btn.closest('.movie').dataset.movieId;
  const planetsList = getNode(`[data-movie-id="${movieId}"] .planets`);

  // Planètes déjà chargées : on les cache / montre seulement (toggle)
  if (planetsList.children.length > 0) {
    planetsList.hidden = !planetsList.hidden;
    return;
  }

  // Premier clic : on charge les planètes
  btn.disabled = true;
  showLoader();
  try {
    const planets = await loadPlanets(movieId);
    for (const planet of planets) {
      planetsList.append(createPlanetDom(planet));
    }
  } finally {
    // Exécuté même en cas d'erreur réseau
    hideLoader();
    btn.disabled = false;
  }
}

// ---------------------------------------------------------------------------
// Thème
// ---------------------------------------------------------------------------

function applyTheme(theme) {
  document.body.dataset.theme = theme;
}

function toggleTheme() {
  const newTheme = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(newTheme);
  localStorage.setItem(THEME_KEY, newTheme);
}

function initTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme) applyTheme(savedTheme);
  on('#theme-toggle', 'click', toggleTheme);
}

// ---------------------------------------------------------------------------
// Démarrage
// ---------------------------------------------------------------------------

initTheme();

const movies = await loadMovies();
displayMovies(movies);
hideLoader();
on('.btn-planets', 'click', onPlanetsClick);
