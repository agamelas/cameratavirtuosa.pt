#!/usr/bin/env node
/* Escreve a lista de concertos (de public/dados.js) diretamente no public/index.html,
   entre os marcadores <!-- concertos:inicio --> e <!-- concertos:fim -->.
   Assim os concertos estão no HTML para o Google e para as pré-visualizações de partilha,
   sem depender do JavaScript. Corre sozinho em cada publicação na Cloudflare
   (comando de build: node scripts/concertos.js); também se pode correr à mão. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const pub = path.join(__dirname, '..', 'public');
const ctx = { window: {} };
ctx.globalThis = ctx.window;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(pub, 'dados.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(pub, 'concertos.js'), 'utf8'), ctx);
const { CV, CVmodelo } = ctx.window;

const html = CV.concertos.map(c => '      ' + CVmodelo.htmlConcerto(c)).join('\n');
const ficheiro = path.join(pub, 'index.html');
const antes = fs.readFileSync(ficheiro, 'utf8');
const re = /(<!-- concertos:inicio -->)[\s\S]*?(\s*<!-- concertos:fim -->)/;
if (!re.test(antes)) { console.error('Marcadores dos concertos não encontrados no index.html'); process.exit(1); }
const depois = antes.replace(re, (m, a, b) => a + '\n' + html + b);
if (depois !== antes) fs.writeFileSync(ficheiro, depois);
console.log(CV.concertos.length + ' concertos escritos no index.html' + (depois === antes ? ' (sem alterações)' : ''));
