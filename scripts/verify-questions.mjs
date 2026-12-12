import { spawnSync } from 'node:child_process';

const { QUESTIONS } = await import(new URL('../src/data/questions.js', import.meta.url));

// Runs every question snippet with Node and prints its real output next to the
// marked answer, so each answer can be checked by actually executing the code.
// Snippets that only define functions need an extra call; "completar" fills the blank.
// Uncaught errors are reported as "lanza <Error>: <mensaje>".
const extra = {
  b04: '\nconsole.log(suma([1, 2, 3]));',
  b08: '\nconsole.log(contieneA([5, 6], 5), contieneB([5, 6], 5));',
  b10: '\nconsole.log(esMayor(5));',
  i04: '\nnew Temporizador().iniciar();',
  i07: `
const medir = async (f) => { const t = Date.now(); await f(); return Math.round((Date.now() - t) / 100) * 100; };
(async () => console.log('secuencial ~' + (await medir(secuencial)) + 'ms, paralelo ~' + (await medir(paralelo)) + 'ms'))();`,
  i09: '\nconst precio = async (id) => id * 10;\ntotal([1, 2]).then((t) => console.log("total:", t));',
};

/** Same question with other options plugged into a "completar" blank, to show why they are wrong. */
const alsoTry = { i06: true };

function run(code) {
  const r = spawnSync('node', ['-e', code], { encoding: 'utf8' });
  if (r.status !== 0) {
    const line = r.stderr.split('\n').find((l) => /^\w*Error/.test(l)) ?? r.stderr.trim().split('\n')[0];
    return `lanza ${line}`;
  }
  return r.stdout.trim().replace(/\n/g, ' | ');
}

for (const q of QUESTIONS) {
  const fill = (opt) => q.codigo.replace('____', opt) + (extra[q.id] ?? '');
  console.log(`${q.id} [${q.tipo}] salida: ${run(fill(q.opciones[q.correcta]))}  →  correcta: ${q.opciones[q.correcta]}`);
  if (alsoTry[q.id]) {
    q.opciones.forEach((opt, i) => {
      if (i !== q.correcta) console.log(`      con "${opt}": ${run(fill(opt))}`);
    });
  }
}
