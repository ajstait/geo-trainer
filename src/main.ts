import './style.css';
import { onAuthFailure } from './maps/google';
import { el } from './ui/dom';
import { homeView } from './ui/home';
import { playView } from './ui/play';
import { trainView } from './ui/train';
import { drillView } from './ui/drill';
import { sandboxView } from './ui/sandbox';
import { statsView } from './ui/stats';
import { lessonView } from './ui/lesson';
import { addRoute, startRouter } from './ui/router';

onAuthFailure(() => {
  if (document.querySelector('.banner')) return;
  document.body.append(el('div', { class: 'banner' },
    'Google rejected the API key. Check that the Maps JavaScript API is enabled and the key allows this address.'));
});

addRoute(/^\/$/, homeView);
addRoute(/^\/play$/, playView);
addRoute(/^\/train$/, trainView);
addRoute(/^\/drill\/(quiz|my|mly)\/(.+)$/, drillView);
addRoute(/^\/sandbox\/([A-Z]{2})$/, sandboxView);
addRoute(/^\/stats$/, statsView);
addRoute(/^\/lesson\/([\w-]+)$/, lessonView);

startRouter();
