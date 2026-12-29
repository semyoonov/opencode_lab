const LENGTH = 4;
const ATTEMPTS = 8;

function randomCode() {
  let code = '';
  for (let i = 0; i < LENGTH; i++) {
    code += Math.floor(Math.random() * 10);
  }
  return code;
}

export function score(secret, guess) {
  let exact = 0;
  const unused = [];
  const unmatched = [];

  // Сначала оставляем в списках только несовпавшие позиции.
  for (let i = 0; i < LENGTH; i++) {
    if (secret[i] === guess[i]) {
      exact++;
    } else {
      unused.push(secret[i]);
      unmatched.push(guess[i]);
    }
  }

  let misplaced = 0;
  for (const digit of unmatched) {
    const index = unused.indexOf(digit);
    if (index !== -1) {
      unused.splice(index, 1); // Эту копию цифры уже учли.
      misplaced++;
    }
  }
  return { exact, misplaced };
}

export function createGame(secret = randomCode()) {
  const history = [];

  function result(type) {
    return { type, remaining: ATTEMPTS - history.length, history: [...history] };
  }

  return function turn(line) {
    const guess = line.trim();
    if (guess === '?') return result('help');
    if (guess === 'история') return result('history');
    if (guess === 'выход') return result('exit');
    if (guess.length !== LENGTH || /[^0-9]/.test(guess)) return result('invalid');

    const { exact, misplaced } = score(secret, guess);
    history.push({ guess, exact, misplaced });
    if (exact === LENGTH) return result('win');
    if (history.length === ATTEMPTS) return { ...result('loss'), secret };
    return result('guess');
  };
}
