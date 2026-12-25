import trivia from './trivia.js';
import quips from './quips.js';
import scale from './scale.js';
import words from './words.js';
import eights from './eights.js';
import black from './black.js';
import poker from './poker.js';
import who from './who.js';
import four from './four.js';
// Nya spel: gör en fil som de andra och lägg till den här.
export const GAMES = [trivia, quips, scale, who, words, four, eights, black, poker];
export const byId = id => GAMES.find(g => g.id === id);
