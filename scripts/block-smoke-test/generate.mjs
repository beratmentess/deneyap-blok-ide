// Deneyap Blok IDE - Blok duman testi (smoke test) üreticisi
//
// Araç kutusundaki (toolbox) her bloğu başsız (headless) bir Blockly çalışma alanında
// oluşturur, C++ kodunu üretir ve her kategori + her blok için ayrı bir Arduino sketch'i
// yazar. Ardından compile.ps1 bu sketch'leri offline arduino-cli ile derler.
//
// Kullanım:  node scripts/block-smoke-test/generate.mjs [çıktı-klasörü]
import { createServer } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(here, '..', '..');
const outDir = path.resolve(process.argv[2] || path.join(projectRoot, 'toolchain', 'build', 'smoke'));

// Blockly Node girişi (jsdom kullanır) CommonJS'tir; Vite SSR içinde 'import * as Blockly'
// adlandırılmış dışa aktarımları göremediği için 'blockly/core' sanal bir modülle sağlanır.
const BlocklyNs = await import('blockly/core');
const Blockly = BlocklyNs.default && BlocklyNs.default.Workspace ? BlocklyNs.default : BlocklyNs;
await import('blockly/blocks');
const Tr = await import('blockly/msg/tr');
Blockly.setLocale(Tr.default || Tr);
globalThis.__DENEYAP_BLOCKLY__ = Blockly;

const blocklyShim = {
  name: 'deneyap-blockly-shim',
  enforce: 'pre',
  resolveId(id) {
    if (id === 'blockly/core' || id === 'blockly') return '\0blockly-core';
    if (id === 'blockly/blocks' || id.startsWith('blockly/msg/')) return '\0blockly-empty';
    if (id === '@blockly/field-colour') return '\0field-colour';
    return null;
  },
  load(id) {
    if (id === '\0blockly-empty') return 'export default {};';
    // Node ortamında renk seçici yerine aynı değeri tutan basit metin alanı
    if (id === '\0field-colour') return 'const B = globalThis.__DENEYAP_BLOCKLY__; export class FieldColour extends B.FieldTextInput {} export function registerFieldColour() {}';
    if (id !== '\0blockly-core') return null;
    const names = Object.keys(Blockly).filter((k) => /^[A-Za-z_$][\w$]*$/.test(k) && k !== 'default');
    return [
      'const B = globalThis.__DENEYAP_BLOCKLY__;',
      'export default B;',
      ...names.map((n) => `export const ${n} = B.${n};`)
    ].join('\n');
  }
};

const server = await createServer({
  root: projectRoot,
  configFile: false,
  logLevel: 'error',
  plugins: [blocklyShim],
  ssr: { noExternal: ['blockly', '@blockly/field-colour'] },
  server: { middlewareMode: true, hmr: false },
  appType: 'custom'
});

try {
  const { registerDeneyapBlocks } = await server.ssrLoadModule('/src/renderer/blockly/blocks/deneyapBlocks.ts');
  const { registerReferenceBlocks } = await server.ssrLoadModule('/src/renderer/blockly/blocks/referenceBlocks.ts');
  const { registerDeneyapGenerators } = await server.ssrLoadModule('/src/renderer/blockly/generators/deneyapGenerators.ts');
  const { registerStandardGenerators } = await server.ssrLoadModule('/src/renderer/blockly/generators/standardGenerators.ts');
  const { cppGenerator } = await server.ssrLoadModule('/src/renderer/blockly/generators/cppGenerator.ts');
  const { DENEYAP_TOOLBOX } = await server.ssrLoadModule('/src/renderer/blockly/toolbox/toolboxDefinition.ts');

  registerDeneyapBlocks();
  registerReferenceBlocks();
  registerDeneyapGenerators();
  registerStandardGenerators();

  const slug = (s) =>
    String(s)
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/ı/g, 'i')
      .replace(/[^a-zA-Z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .toLowerCase() || 'kategori';

  /** Toolbox girdisini (shadow/input değerleriyle) serileştirilmiş blok JSON'una çevirir. */
  const toState = (entry) => {
    const state = { type: entry.type };
    if (entry.fields) state.fields = entry.fields;
    if (entry.inputs) state.inputs = entry.inputs;
    if (entry.extraState) state.extraState = entry.extraState;
    return state;
  };

  /**
   * Bir bloğu derlenebilir bir sketch bağlamına yerleştirir:
   *  - deyim (statement) blokları -> Kurulum/Döngü bloğunun DÖNGÜ kısmına
   *  - değer (output) blokları   -> Seri Yaz bloğunun girişine
   *  - üst düzey (hat) bloklar   -> kendi başına
   */
  const placeBlock = (ws, entry, loopTail) => {
    const block = Blockly.serialization.blocks.append(toState(entry), ws);
    if (block.outputConnection) {
      const printer = ws.newBlock('deneyap_serial_print_ext');
      printer.getInput('TEXT').connection.connect(block.outputConnection);
      loopTail.push(printer);
    } else if (block.previousConnection) {
      loopTail.push(block);
    }
    return block;
  };

  const buildSketch = (entries) => {
    const ws = new Blockly.Workspace();
    const main = ws.newBlock('deneyap_kurulum_dongu');
    const chain = [];
    const errors = [];
    for (const entry of entries) {
      if (entry.type === 'deneyap_kurulum_dongu') continue;
      try {
        placeBlock(ws, entry, chain);
      } catch (err) {
        errors.push(`${entry.type}: blok oluşturulamadı: ${err.message}`);
      }
    }
    let prevConn = main.getInput('LOOP').connection;
    for (let b of chain) {
      try {
        // Sonrası olmayan bloklar (break/continue vb.) bir döngünün içine konur
        if (!b.nextConnection) {
          const wrapper = ws.newBlock('controls_whileUntil');
          wrapper.getInput('DO').connection.connect(b.previousConnection);
          b = wrapper;
        }
        prevConn.connect(b.previousConnection);
        prevConn = b.nextConnection;
      } catch (err) {
        errors.push(`${b.type}: bağlanamadı: ${err.message}`);
      }
    }
    let code = '';
    try {
      code = cppGenerator.workspaceToCode(ws);
    } catch (err) {
      errors.push(`kod üretimi hatası: ${err.message}`);
    }
    ws.dispose();
    return { code, errors };
  };

  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  const manifest = [];
  const write = (name, entries, category) => {
    const { code, errors } = buildSketch(entries);
    const dir = path.join(outDir, name);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, `${name}.ino`), code, 'utf8');
    manifest.push({ name, category, blocks: entries.map((e) => e.type), errors });
  };

  for (const cat of DENEYAP_TOOLBOX.contents) {
    const blocks = (cat.contents || []).filter((c) => c.kind === 'block');
    if (blocks.length === 0) continue;
    const catSlug = slug(cat.name);
    write(`cat_${catSlug}`, blocks, cat.name);
    for (const b of blocks) {
      write(`blk_${catSlug}__${b.type}`, [b], cat.name);
    }
  }

  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');
  const genErrors = manifest.filter((m) => m.errors.length);
  console.log(`${manifest.length} sketch yazıldı -> ${outDir}`);
  console.log(`Üretim aşamasında hata veren: ${genErrors.length}`);
  for (const m of genErrors) console.log(` - ${m.name}: ${m.errors.join(' | ')}`);
} finally {
  await server.close();
}
