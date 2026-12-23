import test from 'node:test';
import assert from 'node:assert/strict';
import { CrosswordGrid } from '../src/grid.js';
import { WordList } from '../src/wordlist.js';
import { escapeHTML } from '../src/renderers.js';

test('10 × 10, проверка границ и направления', () => {
  const grid = new CrosswordGrid();
  assert.equal(grid.grid.length, 10);
  assert.equal(grid.grid[0].length, 10);
  assert.equal(grid.placeWord('чай', '', 9, 8, 'horizontal'), false);
  assert.equal(grid.placeWord('чай', '', -1, 0, 'vertical'), false);
  assert.equal(grid.placeWord('чай', '', 0, 0, 'diagonal'), false);
});

test('пересечение, запрет конфликтов и повторного размещения', () => {
  const grid = new CrosswordGrid();
  assert.equal(grid.placeWord('повар', '', 0, 0, 'horizontal'), true);
  assert.equal(grid.placeWord('чай', '', 0, 2, 'vertical'), false);
  assert.equal(grid.placeWord('вода', '', 0, 2, 'vertical'), true);
  assert.equal(grid.placeWord('повар', '', 5, 0, 'horizontal'), false);
  assert.equal(grid.placeWord('вар', '', 0, 2, 'horizontal'), false);
  grid.removeWord('повар');
  assert.equal(grid.grid[0][2].letter, 'в');
  assert.equal(grid.grid[0][0], null);
});

test('редактирование размещённого слова сохраняет прежнюю сетку при ошибке', () => {
  const grid = new CrosswordGrid();
  grid.placeWord('повар', '', 0, 0, 'horizontal');
  grid.placeWord('вода', '', 0, 2, 'vertical');
  assert.equal(grid.updateWord('повар', 'пекарь', ''), false);
  assert.equal(grid.grid[0][0].letter, 'п');
  assert.equal(grid.grid[0][2].letter, 'в');
  assert.equal(grid.updateWord('повар', 'товар', 'новое'), true);
  assert.equal(grid.grid[0][0].letter, 'т');
  assert.equal(grid.placedWords[0].description, 'новое');
});

test('список слов: добавление, выбор, изменение, удаление', () => {
  const words = new WordList();
  assert.equal(words.addWord('чай', 'напиток'), true);
  assert.equal(words.addWord('чай', 'повтор'), false);
  words.setCurrentWord('чай');
  assert.equal(words.updateWord('чай', 'кофе', 'напиток'), true);
  assert.equal(words.getCurrentWord().word, 'кофе');
  words.removeWord('кофе');
  assert.equal(words.getWords().length, 0);
  assert.equal(words.getCurrentWord(), null);
});

test('экранирование пользовательского текста', () => {
  assert.equal(escapeHTML('<b>"&\'</b>'), '&lt;b&gt;&quot;&amp;&#39;&lt;/b&gt;');
});
