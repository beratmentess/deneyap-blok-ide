import * as Blockly from 'blockly/core';

const TR_CHAR_MAP: Record<string, string> = {
  ç: 'c', Ç: 'C', ğ: 'g', Ğ: 'G', ı: 'i', İ: 'I',
  ö: 'o', Ö: 'O', ş: 's', Ş: 'S', ü: 'u', Ü: 'U'
};

const CPP_RESERVED = new Set([
  'auto', 'bool', 'break', 'case', 'char', 'class', 'const', 'continue', 'default',
  'delete', 'do', 'double', 'else', 'enum', 'extern', 'false', 'float', 'for', 'goto',
  'if', 'inline', 'int', 'long', 'new', 'namespace', 'operator', 'private', 'protected',
  'public', 'register', 'return', 'short', 'signed', 'sizeof', 'static', 'struct',
  'switch', 'template', 'this', 'true', 'typedef', 'union', 'unsigned', 'using',
  'virtual', 'void', 'volatile', 'while', 'setup', 'loop', 'String', 'byte', 'word'
]);

/**
 * Kullanıcının verdiği (Türkçe karakter / boşluk içerebilen) adı geçerli bir C++
 * tanımlayıcısına dönüştürür. Değişken, fonksiyon ve "adresini al" bloklarının hepsi
 * aynı dönüşümü kullanmalıdır; aksi halde tanım ile kullanım farklı isim üretir.
 */
export function toCppIdentifier(name: unknown, fallback = 'degisken'): string {
  let id = String(name ?? '')
    .replace(/[çÇğĞıİöÖşŞüÜ]/g, (ch) => TR_CHAR_MAP[ch] || ch)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9_]/g, '_');
  if (!id || /^_+$/.test(id)) id = fallback;
  if (/^[0-9]/.test(id)) id = '_' + id;
  if (CPP_RESERVED.has(id)) id = id + '_';
  return id;
}

/** Metni çift tırnaklı geçerli bir C++ string literal'ine dönüştürür. */
export function toCppStringLiteral(text: unknown): string {
  const escaped = String(text ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n')
    .replace(/\t/g, '\\t');
  return `"${escaped}"`;
}

export class CppGenerator extends Blockly.Generator {
  public includes: Set<string> = new Set();
  public declarations: Map<string, string> = new Map();
  public setups: Map<string, string> = new Map();
  public userFunctions: Map<string, string> = new Map();
  /** Global değişkenler ve C++ türleri (int < float < String önceliği ile yükseltilir) */
  public variableTypes: Map<string, string> = new Map();

  constructor() {
    super('CPP');

    // Register operator precedences
    this.ORDER_ATOMIC = 0;
    this.ORDER_UNARY_POSTFIX = 1;
    this.ORDER_UNARY_PREFIX = 2;
    this.ORDER_MULTIPLICATIVE = 3;
    this.ORDER_ADDITIVE = 4;
    this.ORDER_SHIFT = 5;
    this.ORDER_RELATIONAL = 6;
    this.ORDER_EQUALITY = 7;
    this.ORDER_BITWISE_AND = 8;
    this.ORDER_BITWISE_XOR = 9;
    this.ORDER_BITWISE_OR = 10;
    this.ORDER_LOGICAL_AND = 11;
    this.ORDER_LOGICAL_OR = 12;
    this.ORDER_CONDITIONAL = 13;
    this.ORDER_ASSIGNMENT = 14;
    this.ORDER_COMMA = 15;
    this.ORDER_NONE = 99;
  }

  // Precedences
  public ORDER_ATOMIC: number;
  public ORDER_UNARY_POSTFIX: number;
  public ORDER_UNARY_PREFIX: number;
  public ORDER_MULTIPLICATIVE: number;
  public ORDER_ADDITIVE: number;
  public ORDER_SHIFT: number;
  public ORDER_RELATIONAL: number;
  public ORDER_EQUALITY: number;
  public ORDER_BITWISE_AND: number;
  public ORDER_BITWISE_XOR: number;
  public ORDER_BITWISE_OR: number;
  public ORDER_LOGICAL_AND: number;
  public ORDER_LOGICAL_OR: number;
  public ORDER_CONDITIONAL: number;
  public ORDER_ASSIGNMENT: number;
  public ORDER_COMMA: number;
  public ORDER_NONE: number;

  public addInclude(key: string, includeCode: string) {
    this.includes.add(includeCode);
  }

  public addDeclaration(key: string, code: string) {
    this.declarations.set(key, code);
  }

  public addSetup(key: string, code: string) {
    this.setups.set(key, code);
  }

  public addFunction(key: string, code: string) {
    this.userFunctions.set(key, code);
  }

  /**
   * Global bir değişken bildirir. Aynı değişken farklı türlerle kullanılırsa
   * daha kapsayıcı tür seçilir (int -> float -> String).
   */
  public declareVariable(name: string, type: string = 'int') {
    const rank = (t: string) => (t === 'String' ? 3 : t === 'float' ? 2 : t === 'int' ? 1 : 0);
    const current = this.variableTypes.get(name);
    if (!current || rank(type) > rank(current)) {
      this.variableTypes.set(name, type);
    }
  }

  public resetGenerator() {
    this.includes.clear();
    this.declarations.clear();
    this.setups.clear();
    this.userFunctions.clear();
    this.variableTypes.clear();

    // Default include
    this.includes.add('#include <Arduino.h>');
  }

  /**
   * scrub_ is called by Blockly's blockToCode to handle
   * the "next" (bottom) connection of statement blocks.
   * Without this, only the first block in a chain produces code.
   */
  public scrub_(block: Blockly.Block, code: string, _opt_thisOnly?: boolean): string {
    const nextBlock = block.nextConnection && block.nextConnection.targetBlock();
    if (nextBlock && !_opt_thisOnly) {
      const nextCode = this.blockToCode(nextBlock);
      if (typeof nextCode === 'string') {
        return code + nextCode;
      } else if (Array.isArray(nextCode)) {
        return code + nextCode[0];
      }
    }
    return code;
  }

  public workspaceToCode(workspace: Blockly.Workspace): string {
    this.resetGenerator();

    if (!workspace) return '';

    // Çalışma alanındaki tüm değişkenleri (yalnızca okunanlar dahil) global olarak bildir.
    // Aksi halde sadece "al" bloğu ile kullanılan bir değişken derlemede
    // "was not declared in this scope" hatası verir.
    for (const v of workspace.getVariableMap().getAllVariables()) {
      this.declareVariable(toCppIdentifier(v.getName(), 'x'));
    }

    const topBlocks = workspace.getTopBlocks(true);
    let loopCode = '';
    let explicitSetupCode = '';

    for (const block of topBlocks) {
      if (!block.isEnabled()) continue;

      // Check if this is the main Deneyap Kurulum/Döngü block
      if (block.type === 'deneyap_kurulum_dongu') {
        const setupStatements = this.statementToCode(block, 'SETUP');
        if (setupStatements.trim().length > 0) {
          explicitSetupCode += setupStatements;
        }
        const loopStatements = this.statementToCode(block, 'LOOP');
        if (loopStatements.trim().length > 0) {
          loopCode += loopStatements;
        }
        continue;
      }

      // Check if this is the Tanımlama (global definitions) block
      if (block.type === 'deneyap_tanimlama') {
        const declStatements = this.statementToCode(block, 'DECL');
        if (declStatements.trim().length > 0) {
          this.addDeclaration('tanimlama_block', declStatements);
        }
        continue;
      }

      // Any other top-level blocks
      const line = this.blockToCode(block);
      if (typeof line === 'string') {
        loopCode += line;
      }
      // Bir yere bağlanmamış değer (çıkışlı) blokları tek başına geçerli bir C++ satırı
      // değildir (ör. String("...") ;'suz); bunlar koda eklenmez.
    }

    // Build the complete C++ sketch
    let fullSketch = '// ==================================================\n';
    fullSketch += '// Deneyap Blok IDE ile Otomatik Oluşturulmuştur\n';
    fullSketch += '// ==================================================\n\n';

    // 1. Includes
    for (const inc of this.includes) {
      fullSketch += `${inc}\n`;
    }
    fullSketch += '\n';

    // 2. Global declarations
    if (this.declarations.size > 0 || this.variableTypes.size > 0) {
      fullSketch += '// --- Değişkenler ve Modül Tanımları ---\n';
      for (const [, decl] of this.declarations) {
        fullSketch += `${decl}\n`;
      }
      for (const [name, type] of this.variableTypes) {
        fullSketch += type === 'String' ? `String ${name} = "";\n` : `${type} ${name} = 0;\n`;
      }
      fullSketch += '\n';
    }

    // 3. User functions
    if (this.userFunctions.size > 0) {
      fullSketch += '// --- Kullanıcı Fonksiyonları ---\n';
      for (const [, func] of this.userFunctions) {
        fullSketch += `${func}\n`;
      }
      fullSketch += '\n';
    }

    // 4. Setup function
    fullSketch += 'void setup() {\n';
    if (this.setups.size > 0) {
      for (const [, setupLine] of this.setups) {
        fullSketch += `  ${setupLine}\n`;
      }
    }
    if (explicitSetupCode.trim().length > 0) {
      const indentedSetup = explicitSetupCode
        .split('\n')
        .map((l) => (l.trim().length > 0 ? `  ${l}` : ''))
        .join('\n');
      fullSketch += `${indentedSetup}\n`;
    }
    fullSketch += '}\n\n';

    // 5. Loop function
    fullSketch += 'void loop() {\n';
    if (loopCode.trim().length > 0) {
      const indented = loopCode
        .split('\n')
        .map((l) => (l.trim().length > 0 ? `  ${l}` : ''))
        .join('\n');
      fullSketch += `${indented}\n`;
    }
    fullSketch += '}\n';

    return fullSketch;
  }
}

export const cppGenerator = new CppGenerator();
