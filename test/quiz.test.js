import test from "node:test";
import assert from "node:assert/strict";
import { createQuiz, validateQuestions } from "../src/quiz.js";
import { questions } from "../examples/questions.js";
const fixed = {shuffleQuestions:false,shuffleOptions:false};
test("validates original bilingual questions",()=>assert.equal(validateQuestions(questions),true));
test("rejects duplicate question IDs and invalid answer IDs",()=>{
  assert.throws(()=>validateQuestions([questions[0],questions[0]]));
  assert.throws(()=>validateQuestions([{...questions[0],correctId:"missing"}]));
});
test("rejects missing translations and invalid limits",()=>{
  assert.throws(()=>validateQuestions([{...questions[0],prompt:{en:"Hello"}}]));
  assert.throws(()=>createQuiz(questions,{limit:0}));
});
test("localizes and does not expose answers before answering",()=>{
  const q=createQuiz(questions,{...fixed,locale:"es"}).questions()[0];
  assert.match(q.prompt,/Cuánto/);
  assert.equal("correctId" in q,false);
  assert.equal("explanation" in q,false);
});
test("scores correct, wrong and unanswered questions",()=>{
  const q=createQuiz(questions,fixed);
  assert.equal(q.answer("math-1","b").correct,true);
  assert.equal(q.answer("science-1","b").correct,false);
  assert.deepEqual(q.finish(),{total:3,answered:2,correct:1,incorrect:1,unanswered:1,percentage:33,locale:"en"});
});
test("rejects invalid and repeated answers",()=>{
  const q=createQuiz(questions,fixed);
  assert.throws(()=>q.answer("math-1","z"));
  q.answer("math-1","b");
  assert.throws(()=>q.answer("math-1","a"));
});
test("finishes on timer expiry",()=>{
  let clock=1000;
  const q=createQuiz(questions,{...fixed,durationSeconds:2,now:()=>clock});
  assert.equal(q.remainingSeconds(),2);
  clock+=2000;
  assert.equal(q.isFinished(),true);
  assert.throws(()=>q.answer("math-1","b"));
  assert.equal(q.result().unanswered,3);
});
test("automatically finishes after all questions",()=>{
  const q=createQuiz(questions,{...fixed,limit:1});
  assert.throws(()=>q.result());
  q.answer("math-1","b");
  assert.equal(q.result().percentage,100);
});
test("shuffle retains correct IDs and original input",()=>{
  const before=JSON.stringify(questions);
  const q=createQuiz(questions,{random:()=>0});
  assert.notEqual(q.questions()[0].id,questions[0].id);
  for(const item of q.questions()) assert.equal(q.answer(item.id,questions.find(x=>x.id===item.id).correctId).correct,true);
  assert.equal(q.result().percentage,100);
  assert.equal(JSON.stringify(questions),before);
});
