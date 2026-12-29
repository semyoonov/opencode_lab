import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, score } from '../src/game.mjs';

test('Повторяющиеся цифры учитываются один раз на каждую позицию кода', () => {
  assert.deepEqual(score('1123', '1111'), { exact: 2, misplaced: 0 });
  assert.deepEqual(score('1123', '2111'), { exact: 1, misplaced: 2 });
  assert.deepEqual(score('0011', '1100'), { exact: 0, misplaced: 4 });
});

test('Пробелы по краям удаляются, а начальный ноль сохраняется', () => {
  const turn = createGame('0123');
  const result = turn(' 0123 ');
  assert.equal(result.type, 'win');
  assert.equal(result.remaining, 7);
  assert.deepEqual(result.history, [{ guess: '0123', exact: 4, misplaced: 0 }]);
});

test('Команды и неверный ввод не тратят попытки и не попадают в историю', () => {
  const turn = createGame('0123');
  assert.equal(turn('?').type, 'help');
  for (const line of ['', '12 3', '123', '12a4', '12345', '+123', '1e03']) {
    assert.equal(turn(line).type, 'invalid', line);
  }
  assert.deepEqual(turn('история'), { type: 'history', remaining: 8, history: [] });
  assert.deepEqual(turn('выход'), { type: 'exit', remaining: 8, history: [] });
});

test('История сохраняет догадки и обе подсказки в порядке ввода', () => {
  const turn = createGame('0123');
  assert.equal(turn('4567').type, 'guess');
  const first = { guess: '4567', exact: 0, misplaced: 0 };
  assert.deepEqual(turn('история'), { type: 'history', remaining: 7, history: [first] });
  turn('1024');
  assert.deepEqual(turn('история').history, [first, { guess: '1024', exact: 1, misplaced: 2 }]);
});

test('На восьмом ходу ещё можно выиграть', () => {
  const turn = createGame('0123');
  for (let i = 0; i < 7; i++) assert.equal(turn('4567').type, 'guess');
  const result = turn('0123');
  assert.equal(result.type, 'win');
  assert.equal(result.remaining, 0);
});

test('После восьми одинаковых ошибок игра раскрывает код', () => {
  const turn = createGame('0123');
  for (let i = 0; i < 7; i++) assert.equal(turn('4567').secret, undefined);
  const result = turn('4567');
  assert.equal(result.type, 'loss');
  assert.equal(result.secret, '0123');
  assert.equal(result.remaining, 0);
  assert.equal(result.history.length, 8);
});
