// Builds the static question file js/bank.js from tools/gen-bank.js.  Usage: node tools/build-bank.js
const fs=require("fs"),path=require("path");global.window={};
require("../js/questions.js");require("./gen-bank.js");
const {hq,he}=require("./hinglish.js");
const G=window.CLA_GEN.map(q=>{const r=[...q,hq(q[1])||"",he(q[4])||""];while(r.length>5&&!r[r.length-1])r.pop();return r;}),lines=G.map(q=>JSON.stringify(q));
const head=`/* RailLaw Arena – static MCQ bank: ${G.length} questions (+ ${window.CLA_SEED.filter(q=>q[0]!=="ca").length} in questions.js = 10,000 non-current-affairs MCQs).
   Built from verified bare-act/Constitution/railway tables and computed maths by tools/gen-bank.js.
   Sections: Law 5,000 · General Awareness 1,500 · Reasoning 1,500 · Maths 1,000 · General Science 1,000 (RRB CBT ratio).
   Format: [subject, question, [A,B,C,D], correctIndex, explanation, hinglishQuestion, hinglishExplanation] */\nwindow.CLA_GEN=[\n`;
fs.writeFileSync(path.join(__dirname,"../js/bank.js"),head+lines.join(",\n")+"\n];\n");
const by={};G.forEach(q=>by[q[0]]=(by[q[0]]||0)+1);console.log(G.length,by);
