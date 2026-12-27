// Genera con Antigravity (agy, senza scorciatoie) le righe di prova.json. Uso: node genera_prova.js
// Una versione per riga. Si ferma su quota finita o avviso di attivita insolita. Nessun commit.
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const gemini = path.join(os.homedir(), '.gemini'), agy = path.join(gemini, 'bin', 'agy.exe');
const brain = path.join(gemini, 'antigravity-cli', 'brain'), out = path.join(__dirname, 'uscita');
const STOP = /quota|exhaust|unusual|insolit|rate.?limit|\b429\b|too many requests|billing/i;
const IMG = /\.(jpe?g|png|webp)$/i;
const cerca = (d, id, t) => !fs.existsSync(d) ? [] : fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
  const f = path.join(d, e.name);
  if (e.isDirectory()) return cerca(f, id, t);
  return IMG.test(e.name) && e.name.toLowerCase().startsWith(id) && fs.statSync(f).mtimeMs >= t ? [f] : [];
});
fs.mkdirSync(out, { recursive: true });
for (const r of JSON.parse(fs.readFileSync(path.join(__dirname, process.argv[2] || 'prova.json'), 'utf8'))) {
  if (fs.readdirSync(out).some((f) => f.startsWith(r.id + '.'))) { console.log('gia fatta', r.id); continue; }
  const rif = r.references.map((x) => path.join(__dirname, x));
  const ask = `Use your image generation tool exactly once to create one image, never edit, retouch or regenerate it afterwards, with aspect ratio ${r.aspect}. Image name: ${r.id}. `
    + `Attach exactly these two reference images through the ImagePaths parameter and no other image: ${rif.join(' ; ')}. `
    + `Use exactly this prompt, unchanged: ${r.prompt}\n`
    + 'Do not run any shell command and do not edit project files. Reply with only the absolute path of the saved image, or the exact error message.';
  let msg = '', f;
  for (let k = 0; k < 3; k++) {
    const t = Date.now();
    const x = spawnSync(agy, ['--model', 'gemini-4-hydrogen-low', '--mode', 'accept-edits', '--add-dir', __dirname, '--print-timeout', '8m', '-p', ask], { encoding: 'utf8', timeout: 540000 });
    msg = `${x.stdout || ''} ${x.stderr || ''} ${x.error?.message || ''}`.trim();
    [f] = cerca(brain, r.id, t);
    if (f || STOP.test(msg) || !/503|no capacity|UNAVAILABLE/i.test(msg)) break;
    console.log('capacita, pausa 90 s', r.id); spawnSync('node', ['-e', 'setTimeout(()=>{},90000)']);
  }
  if (f) { fs.copyFileSync(f, path.join(out, r.id + path.extname(f).toLowerCase())); console.log('ok', r.id); continue; }
  console.log('ERRORE', r.id, msg.slice(-400));
  if (STOP.test(msg)) { console.log('STOP: quota o avviso'); process.exitCode = 1; break; }
}
