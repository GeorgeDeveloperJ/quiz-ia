import { execFileSync } from 'node:child_process';
const { QUESTIONS } = await import(new URL("../src/data/questions.js", import.meta.url));
// Runs every question snippet with Node and prints its real output next to the
// marked answer, so each answer can be checked by actually executing the code.
// Snippets that only define functions need an extra call; "completar" fills the blank.
const extra = {
  b04: '\nconsole.log(suma([1, 2, 3]));',
  b08: '\nconsole.log(contieneA([5, 6], 5), contieneB([5, 6], 5));',
  b10: '\nconsole.log(esMayor(5));',
};
for (const q of QUESTIONS) {
  let code = q.codigo.replace('____', q.opciones[q.correcta]) + (extra[q.id] ?? '');
  const out = execFileSync('node', ['-e', code], { encoding: 'utf8' }).trim().replace(/\n/g, ' | ');
  console.log(`${q.id} [${q.tipo}] salida: ${out}  →  correcta: ${q.opciones[q.correcta]}`);
}
