import trivia from './trivia.js';
import quips from './quips.js';
import scale from './scale.js';
import words from './words.js';
import eights from './eights.js';
import lastCard from './last.js';
import black from './black.js';
import poker from './poker.js';
import who from './who.js';
import four from './four.js';
import { all, truth } from './allquiz.js';
import near from './near.js';
// Nya spel: gör en fil som de andra och lägg till den här.
export const GAMES = [trivia, all, truth, near, quips, scale, who, words, four, eights, lastCard, black, poker];
export const byId = id => GAMES.find(g => g.id === id);
