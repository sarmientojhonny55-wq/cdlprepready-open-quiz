# CDLPrepReady Open Quiz Engine

A lightweight, dependency-free JavaScript library for bilingual educational practice quizzes. It is a standalone project inspired by the learning workflow of CDLPrepReady, not the commercial application itself.

## Features

- English and Spanish question text and feedback
- Question and answer randomization
- Configurable question limits and optional time limits
- Immediate feedback, scoring and unanswered-question counts
- Validation of question data and repeat-answer prevention
- No accounts, network access, database, or payment integration

## Quick start

Requires Node.js 20 or newer. No external packages are needed.

```sh
npm test
npm run demo
npm run demo -- --es
```

## Example

```js
import { createQuiz } from "./src/quiz.js";
import { questions } from "./examples/questions.js";

const quiz = createQuiz(questions, { locale: "es", durationSeconds: 60 });
const question = quiz.questions()[0];
console.log(question.prompt, question.options);
console.log(quiz.answer(question.id, question.options[0].id));
console.log(quiz.finish());
```

Each question has a unique `id`, bilingual `prompt` and `explanation`, at least two options with unique IDs and bilingual text, and a `correctId`. See the original sample bank in `examples/questions.js`.

Quiz sessions are in memory and intended for practice, not secure or high-stakes assessment. Applications that require protected answer banks, authoritative timers, or payment entitlements must enforce those controls on a trusted server.

## Contributing

Open an issue with a reproducible example or submit a pull request with tests. Please use original or permissively licensed sample questions, not confidential exam materials or customer data.

## Roadmap

- Additional supported locales and question formats
- Browser demonstration and accessibility testing
- More examples and integration guides
- Feedback from real educators and developers

## License

MIT. The commercial CDLPrepReady website, its proprietary question bank, customer records and payment system are not part of this repository. This project is an early preview and does not provide official CDL examination materials.
