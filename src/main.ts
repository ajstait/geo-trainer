import './style.css';
import { onAuthFailure } from './maps/google';
import { el } from './ui/dom';
import { homeView } from './ui/home';
import { addRoute, startRouter } from './ui/router';
import { shell } from './ui/shell';

onAuthFailure(() => {
  if (document.querySelector('.banner')) return;
  document.body.append(el('div', { class: 'banner' },
    'Google rejected the API key. Check that the Maps JavaScript API is enabled and the key allows this address.'));
});

addRoute(/^\/$/, homeView);
addRoute(/^\/play$/, (root) => { shell(root, el('p', {}, 'Play mode is coming.')); });
addRoute(/^\/train$/, (root) => { shell(root, el('p', {}, 'Training is coming.')); });
addRoute(/^\/stats$/, (root) => { shell(root, el('p', {}, 'Stats are coming.')); });

startRouter();
