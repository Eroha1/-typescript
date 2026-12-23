import { escapeHTML } from './renderers.js';

export class CrosswordGrid {
  constructor(rows = 10, cols = 10) {
    this.rows = rows;
    this.cols = cols;
    this.placedWords = [];
    this.rebuildGrid();
  }

  rebuildGrid() {
    this.grid = Array.from({ length: this.rows }, () => Array(this.cols).fill(null));
    for (const placed of this.placedWords) {
      placed.letters.forEach(({ row, col }, i) => {
        this.grid[row][col] = { letter: [...placed.word][i], wordId: placed, position: i };
      });
    }
  }

  canPlaceWord(word, row, col, direction, ignore = null) {
    if (!word || !Number.isInteger(row) || !Number.isInteger(col) || row < 0 || col < 0 ||
      !['horizontal', 'vertical'].includes(direction)) return false;
    if (this.placedWords.some(item => item !== ignore && item.word === word)) return false;
    const letters = [...word];
    return letters.every((letter, i) => {
      const r = row + (direction === 'vertical' ? i : 0);
      const c = col + (direction === 'horizontal' ? i : 0);
      if (r >= this.rows || c >= this.cols) return false;
      return this.placedWords.every(placed => {
        if (placed === ignore) return true;
        const index = placed.letters.findIndex(cell => cell.row === r && cell.col === c);
        if (index === -1) return true;
        // Разрешаем пересечение одинаковых букв, но не наложение параллельных слов.
        return placed.direction !== direction && [...placed.word][index] === letter;
      });
    });
  }

  makePlacement(word, description, row, col, direction) {
    return { word, description, row, col, direction, letters: [...word].map((_, i) => ({
      row: row + (direction === 'vertical' ? i : 0),
      col: col + (direction === 'horizontal' ? i : 0)
    })) };
  }

  placeWord(word, description, row, col, direction) {
    if (!this.canPlaceWord(word, row, col, direction)) return false;
    this.placedWords.push(this.makePlacement(word, description, row, col, direction));
    this.rebuildGrid();
    return true;
  }

  updateWord(oldWord, word, description) {
    const index = this.placedWords.findIndex(item => item.word === oldWord);
    if (index === -1) return true;
    const placed = this.placedWords[index];
    const { row, col, direction } = placed;
    if (!this.canPlaceWord(word, row, col, direction, placed)) return false;
    this.placedWords[index] = this.makePlacement(word, description, row, col, direction);
    this.rebuildGrid();
    return true;
  }

  removeWord(word) {
    this.placedWords = this.placedWords.filter(item => item.word !== word);
    this.rebuildGrid();
  }

  renderToHTML() {
    return `<table class="crossword-grid" aria-label="Сетка кроссворда"><tbody>${this.grid.map((cells, row) =>
      `<tr>${cells.map((cell, col) => `<td tabindex="0" class="grid-cell ${cell ? 'filled' : 'empty'}" data-row="${row}" data-col="${col}" aria-label="Строка ${row + 1}, столбец ${col + 1}">${escapeHTML(cell?.letter)}</td>`).join('')}</tr>`
    ).join('')}</tbody></table>`;
  }
}
