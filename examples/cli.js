import { createInterface } from "node:readline/promises";
import { createQuiz } from "../src/quiz.js";
import { questions } from "./questions.js";
const locale = process.argv.includes("--es") ? "es" : "en";
const quiz = createQuiz(questions, {locale});
const rl = createInterface({input:process.stdin,output:process.stdout});
try {
  for (const q of quiz.questions()) {
    console.log("\n" + q.prompt);
    q.options.forEach((o,i)=>console.log((i+1)+". "+o.text));
    let choice;
    while (!choice) {
      const index = Number(await rl.question(locale === "es" ? "Respuesta: " : "Answer: "));
      if (Number.isInteger(index) && index >= 1 && index <= q.options.length) choice=q.options[index-1];
    }
    const feedback = quiz.answer(q.id,choice.id);
    console.log((feedback.correct ? "✓ " : "✗ ") + feedback.explanation);
  }
  console.log(quiz.result());
} finally { rl.close(); }
