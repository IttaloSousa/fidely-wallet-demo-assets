// Verifica, ANTES de publicar, que o repositório contém só imagens PNG genéricas + documentação. Sai com erro se achar qualquer outra coisa.
import { readdirSync, statSync, readFileSync } from 'node:fs';
import { join, extname } from 'node:path';
import { createHash } from 'node:crypto';
// Lista branca: só PNG dentro de aurora-cafe/ (marca FICTÍCIA). Qualquer outra pasta de imagens (ex.: marcas reais) reprova.
const PASTAS = new Set(['aurora-cafe']);
const ok = new Set(['.png', '.md', '.mjs', '.txt']); const bad = []; const lines = [];
const walk = (d) => { for (const n of readdirSync(d)) { if (n === '.git') continue; const p = join(d, n); if (statSync(p).isDirectory()) { if (d === '.' && !PASTAS.has(n)) bad.push('pasta não autorizada: ' + p); walk(p); } else {
  if (!ok.has(extname(n).toLowerCase()) && n !== '.gitignore') bad.push(`extensão não permitida: ${p}`);
  if ((/\.(md|mjs|txt)$/.test(n) && n !== 'verificar.mjs') || n === '.gitignore') { const t = readFileSync(p, 'utf8'); if (/BEGIN (RSA |EC )?PRIVATE KEY|private_key|client_secret|AKIA[0-9A-Z]{16}|eyJ[A-Za-z0-9_-]{20,}\./.test(t)) bad.push(`possível segredo em ${p}`); }
  if (extname(n) === '.png') lines.push(`${createHash('sha256').update(readFileSync(p)).digest('hex')}  ${p.replace(/\\/g, '/')}`); } } };
walk('.');
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`${lines.length} imagens PNG, nenhum arquivo proibido.`);
