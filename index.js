#!/usr/bin/env node

const readline = require('readline');

const questions = [
  {
    prompt: 'What does API stand for?',
    options: ['Application Programming Interface', 'Application Process Interface', 'Advanced Programming Interface', 'Automated Process Integration'],
    answer: 0,
  },
  {
    prompt: 'Which command enables you to make a new directory?',
    options: ['mkdir', 'rmdir', 'ls', 'cd'],
    answer: 0,
  },
  {
    prompt: 'Which of these is a CSS framework?',
    options: ['Python', 'Node.js', 'Ruby', 'Bootstrap'],
    answer: 3,
  },
  {
    prompt: 'What is the correct syntax for referring to an external script called "script.js"? ',
    options: ['<script src="script.js"></script>', '<script href="script.js"></script>', '<script ref="script.js"></script>', '<script link="script.js"></script>'],
    answer: 0,
  },
  {
    prompt: 'What is the fundamental difference between "forEach()" and "map()" in JavaScript?',
    options: ['map() returns a new array, forEach() does not', 'forEach() returns a new array, map() does not', 'Both return new arrays', 'Neither returns a new array'],
    answer: 0,
  },
  {
    prompt: 'What does the "this" keyword refer to in JavaScript?',
    options: ['The global object', 'The object that owns the method', 'The first argument of the function', 'The last argument of the function'],
    answer: 1,
  },
  {
    prompt: 'Which of the following is NOT a JavaScript data type?',
    options: ['string', 'number', 'boolean', 'function'],
    answer: 3,
  }
];

function parseChoice(input) {
  const normalized = input.trim().toLowerCase();
  if (['1', '2', '3', '4'].includes(normalized)) {
    return Number(normalized) - 1;
  }

  const letterMap = { a: 0, b: 1, c: 2, d: 3 };
  return letterMap[normalized];
}

function shuffleQuestions(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const swapIndex = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[swapIndex]] = [copy[swapIndex], copy[i]];
  }
  return copy;
}

function getScoreMessage(score, total) {
  if (score === total) {
    return 'Perfect score! You are a trivia master.';
  }

  if (score >= total / 2) {
    return 'Nice work! You know your stuff.';
  }

  return 'Keep practicing and try again!';
}

function buildQuestionPreview(questionList) {
  return questionList.map((question, index) => `${index + 1}. ${question.prompt}`).join('\n');
}

function askInput(rl, prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, resolve);
  });
}

function askQuestionWithTimeout(rl, prompt, timeoutMs) {
  return new Promise((resolve) => {
    let settled = false;

    const finish = (value) => {
      if (settled) {
        return;
      }

      settled = true;
      clearTimeout(timer);
      rl.removeListener('line', onLine);
      resolve(value);
    };

    const onLine = (line) => finish(line);
    const timer = setTimeout(() => {
      console.log('\nTime is up! Moving on.');
      finish(null);
    }, timeoutMs);

    rl.setPrompt(prompt);
    rl.prompt();
    rl.on('line', onLine);
  });
}

async function runGame() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

  console.log('========================');
  console.log('  CLI Trivia Challenge  ');
  console.log('========================');

  const startChoice = (await askInput(rl, 'Type "start" to begin or "quit" to exit: ')).trim().toLowerCase();
  if (startChoice !== 'start') {
    console.log('Thanks for playing!');
    rl.close();
    return;
  }

  const name = (await askInput(rl, 'What is your name? ')).trim() || 'Player';
  console.log(`\nWelcome, ${name}!`);

  const preview = buildQuestionPreview(questions);
  console.log('Quiz preview:');
  console.log(preview);
  console.log('Each question has a 20-second timer, and the full quiz has a 45-second limit.');

  const shuffledQuestions = shuffleQuestions(questions);
  let score = 0;
  const totalTimeLimitMs = 45_000;
  const perQuestionTimeLimitMs = 20_000;
  const startedAt = Date.now();

  for (let i = 0; i < shuffledQuestions.length; i += 1) {
    if (Date.now() - startedAt >= totalTimeLimitMs) {
      console.log('\nTime is up for the whole quiz!');
      break;
    }

    const currentQuestion = shuffledQuestions[i];
    console.log(`\n${i + 1}. ${currentQuestion.prompt}`);

    currentQuestion.options.forEach((option, index) => {
      console.log(`   ${index + 1}. ${option}`);
    });

    const answerInput = await askQuestionWithTimeout(rl, 'Choose an answer (1-4): ', perQuestionTimeLimitMs);

    if (answerInput === null) {
      console.log('No answer entered in time.');
      continue;
    }

    const choiceIndex = parseChoice(answerInput);
    if (choiceIndex === undefined) {
      console.log('That selection was not valid.');
      continue;
    }

    if (choiceIndex === currentQuestion.answer) {
      score += 1;
      console.log('Correct!');
    } else {
      console.log(`Not quite. The correct answer was: ${currentQuestion.options[currentQuestion.answer]}`);
    }
  }

  console.log(`\nGame over, ${name}!`);
  console.log(`You scored ${score} out of ${shuffledQuestions.length}.`);
  console.log(getScoreMessage(score, shuffledQuestions.length));

  rl.close();
}

if (require.main === module) {
  runGame().catch((error) => {
    console.error('Something went wrong:', error);
    process.exit(1);
  });
}

module.exports = {
  parseChoice,
  shuffleQuestions,
  getScoreMessage,
  buildQuestionPreview,
};
