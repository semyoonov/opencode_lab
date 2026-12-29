import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';

function run(lines) {
  const result = spawnSync(process.execPath, ['src/cli.mjs'], {
    input: lines.join('\n'),
    encoding: 'utf8',
    timeout: 5000,
  });
  assert.equal(result.error, undefined);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, '');
  return result.stdout;
}

test('Подсказка, ошибка и просмотр истории не занимают ходы', () => {
  const output = run(['?', '12a4', 'история', 'выход', '0123']);
  assert.match(output, /Кодовый замок/i);
  assert.match(output, /8 попыток/);
  assert.match(output, /Введите ровно 4 цифры/);
  assert.match(output, /История пуста/);
  assert.doesNotMatch(output, /0123|На месте: \d/i);
});

test('На конце ввода игра завершается без ошибки', () => {
  const output = run([]);
  assert.match(output, /история/);
  assert.match(output, /выход/);
});

test('Команда выхода завершает процесс, даже когда stdin остаётся открытым', async () => {
  const child = spawn(process.execPath, ['src/cli.mjs'], { timeout: 3000 });
  child.stdin.write('выход\n');
  const [code, signal] = await once(child, 'close');
  assert.equal(signal, null, 'Процесс не завершился самостоятельно');
  assert.equal(code, 0);
});

test('После финала программа игнорирует оставшиеся строки', () => {
  const output = run([...Array(8).fill('4567'), '0123', 'ошибка']);
  // Секрет либо равен 4567 (победа сразу), либо отличается во всех восьми ходах.
  const won = output.includes('Победа!');
  assert.equal(output.match(/На месте: \d/g)?.length, won ? 1 : 8);
  if (won) assert.doesNotMatch(output, /Попытки закончились/);
  else assert.match(output, /Попытки закончились\. Код: \d{4}/);
  assert.doesNotMatch(output, /9\. 0123|Введите ровно/);
});
