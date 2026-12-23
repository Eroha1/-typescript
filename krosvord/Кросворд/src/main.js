import './style.css';
import { WordList } from './wordlist.js';
import { CrosswordGrid } from './grid.js';
import { renderWordList, renderAddForm } from './renderers.js';

const wl = new WordList();
const grid = new CrosswordGrid(10, 10);

const root = document.querySelector('#root');
root.innerHTML = `
  <div class="container">
    <header><h1>Crossword Editor</h1></header>
    <div class="main-content">
      <div class="word-list-section">
        <h2>Управление словами</h2>
        <div class="form-container"></div>
        <div class="words-container"></div>
      </div>
      <div class="grid-section">
        <h2>Сетка кроссворда</h2>
        <p class="grid-hint">Выберите ячейку, затем слово и направление.</p>
        <div class="grid-container"></div>
      </div>
    </div>
  </div>`;

function updateUI() {
  root.querySelector('.words-container').innerHTML = renderWordList(wl, grid);
  root.querySelector('.form-container').innerHTML = renderAddForm(wl.getCurrentWord());
  root.querySelector('.grid-container').innerHTML = grid.renderToHTML();
}

// Делегирование событий: обработчики остаются при перерисовке интерфейса.
root.addEventListener('click', event => {
  const remove = event.target.closest('.remove-btn');
  const row = event.target.closest('.word-row');
  const cell = event.target.closest('.grid-cell');
  if (remove) {
    wl.removeWord(remove.dataset.word);
    grid.removeWord(remove.dataset.word);
    updateUI();
  } else if (row) {
    wl.setCurrentWord(row.dataset.word);
    updateUI();
  } else if (event.target.closest('.cancel-btn')) {
    wl.setCurrentWord(null);
    updateUI();
  } else if (cell) {
    showWordDialog(Number(cell.dataset.row), Number(cell.dataset.col));
  }
});

root.addEventListener('submit', event => {
  if (!event.target.matches('.word-form')) return;
  event.preventDefault();
  const form = event.target;
  const word = form.elements.word.value.trim().toLowerCase();
  const description = form.elements.description.value.trim();
  if (!/^[\p{L}\p{N}]{1,10}$/u.test(word)) {
    alert('Введите от 1 до 10 букв или цифр без пробелов.');
    return;
  }
  const oldWord = wl.getCurrentWord()?.word;
  if (wl.getWords().some(item => item.word === word && item.word !== oldWord)) {
    alert('Слово уже существует');
    return;
  }
  if (oldWord) {
    if (!grid.updateWord(oldWord, word, description)) {
      alert('Новое слово не помещается на прежнем месте или конфликтует с другим словом.');
      return;
    }
    wl.updateWord(oldWord, word, description);
    wl.setCurrentWord(null);
  } else {
    wl.addWord(word, description);
  }
  updateUI();
});

root.addEventListener('keydown', event => {
  if (event.target.matches('.grid-cell') && ['Enter', ' '].includes(event.key)) {
    event.preventDefault();
    event.target.click();
  }
});

function showWordDialog(row, col) {
  const available = wl.getWords().filter(item => !grid.placedWords.some(placed => placed.word === item.word));
  if (!available.length) {
    alert('Добавьте в список ещё не размещённое слово.');
    return;
  }
  document.querySelector('.dialog-overlay')?.remove();
  const fragment = document.getElementById('word-selector-dialog').content.cloneNode(true);
  document.body.append(fragment);
  const overlay = document.querySelector('.dialog-overlay');
  const select = overlay.querySelector('#dialog-word-select');
  available.forEach(item => select.add(new Option(`${item.word} — ${item.description}`, item.word)));
  const horizontal = overlay.querySelector('#orientation-horizontal');
  const vertical = overlay.querySelector('#orientation-vertical');
  const close = () => {
    document.removeEventListener('keydown', onEscape);
    overlay.remove();
  };
  const onEscape = event => { if (event.key === 'Escape') close(); };
  const place = direction => {
    const item = available.find(item => item.word === select.value);
    if (!item) return alert('Выберите слово');
    if (!grid.placeWord(item.word, item.description, row, col, direction)) {
      alert('Слово не помещается или буквы не совпадают.');
      return;
    }
    close();
    updateUI();
  };
  horizontal.addEventListener('click', () => place('horizontal'));
  vertical.addEventListener('click', () => place('vertical'));
  overlay.querySelector('#dialog-cancel').addEventListener('click', close);
  overlay.addEventListener('click', event => { if (event.target === overlay) close(); });
  document.addEventListener('keydown', onEscape);
  select.focus();
}

wl.addWord('повар', 'такая профессия');
wl.addWord('чай', 'вкусный, делает меня человеком');
wl.addWord('яблоки', 'с ананасами');
wl.addWord('сосисочки', 'я — Никита Литвинков');
updateUI();
