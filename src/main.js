import './style.css';
import { createApp } from './ui/app.js';
import { createStorage } from './storage/storage.js';
import { QUESTIONS } from './data/questions.js';

function browserStorage() {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

createApp({
  root: document.querySelector('#app'),
  storage: createStorage(browserStorage()),
  bank: QUESTIONS,
});
