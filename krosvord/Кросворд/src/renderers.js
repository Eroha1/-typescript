export const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);

export const renderWordList = (wordlist, grid) => {
  const words = wordlist.getWords();
  const currentWord = wordlist.getCurrentWord();
  if (!words.length) {
    return '<div class="empty-message">Нет слов. Добавьте первое слово!</div>';
  }
  return `<table class="word-list">
    <thead><tr><th>Слово</th><th>Описание</th><th>Действие</th></tr></thead>
    <tbody>${words.map(({ word, description }) => {
      const placed = grid.placedWords.some(item => item.word === word);
      return `<tr class="word-row ${currentWord?.word === word ? 'selected' : ''}" data-word="${escapeHTML(word)}">
        <td class="word">${escapeHTML(word)}${placed ? ' <span class="placed-mark" title="Размещено">✓</span>' : ''}</td>
        <td class="description">${escapeHTML(description)}</td>
        <td class="remove-cell"><button type="button" class="remove-btn" data-word="${escapeHTML(word)}" aria-label="Удалить ${escapeHTML(word)}">×</button></td>
      </tr>`;
    }).join('')}</tbody>
  </table>`;
};

export const renderAddForm = (currentWord) => `
  <form class="word-form">
    <input type="text" name="word" placeholder="Слово" aria-label="Слово" maxlength="10" value="${escapeHTML(currentWord?.word)}" required />
    <input type="text" name="description" placeholder="Описание" aria-label="Описание" value="${escapeHTML(currentWord?.description)}" />
    <button type="submit" class="form-btn">${currentWord ? 'Обновить' : 'Добавить'}</button>
    <button type="button" class="cancel-btn">Отмена</button>
  </form>`;
