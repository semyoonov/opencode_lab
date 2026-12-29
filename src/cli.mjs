import { createInterface } from 'node:readline';
import { createGame } from './game.mjs';

const rules = `Кодовый замок
Угадайте 4 цифры за 8 попыток. Возможны повторы и ноль в начале.
«На месте» — верны и цифра, и позиция.
«Не на месте» — цифра есть в коде, но стоит в другой позиции.
Команды: ? — правила, история — все ходы, выход — закончить игру.`;

function printMove({ guess, exact, misplaced }, index) {
  console.log(`${index + 1}. ${guess}   На месте: ${exact}   Не на месте: ${misplaced}`);
}

const input = createInterface({ input: process.stdin, output: process.stdout });
const turn = createGame();

console.log(rules);
input.setPrompt('Ваш ход > ');
if (process.stdin.isTTY) input.prompt();

for await (const line of input) {
  const { type, history, remaining, secret } = turn(line);
  if (type === 'exit') break;

  if (type === 'help') {
    console.log(rules);
  } else if (type === 'history') {
    if (history.length === 0) console.log('История пуста.');
    history.forEach(printMove);
  } else if (type === 'invalid') {
    console.log('Введите ровно 4 цифры от 0 до 9 или ? для справки.');
  } else {
    printMove(history.at(-1), history.length - 1);
    console.log(`Осталось попыток: ${remaining}`);
    if (type === 'win') {
      console.log('Победа! Замок открыт.');
      break;
    }
    if (type === 'loss') {
      console.log(`Попытки закончились. Код: ${secret}`);
      break;
    }
  }

  if (process.stdin.isTTY) input.prompt();
}

// После команды выхода или финала не ждём конца потока в терминале.
input.close();
