import * as Blockly from 'blockly/core';
import { cppGenerator, toCppIdentifier, toCppStringLiteral } from './cppGenerator';

export function registerDeneyapGenerators() {
  // ==========================================
  // 1. ☪ Deneyap
  // ==========================================

  (cppGenerator as any).forBlock['deneyap_include'] = function () {
    cppGenerator.addInclude('deneyap_core', '#include <deneyap.h>');
    return '';
  };

  (cppGenerator as any).forBlock['deneyap_pin_array'] = function (block: any) {
    const pins = block.getFieldValue('PINS') || 'D0, D1, D4, D5';
    cppGenerator.addDeclaration('pin_array', `const int deneyap_pins[] = { ${pins} };`);
    return '';
  };

  (cppGenerator as any).forBlock['deneyap_tanimlama'] = function (block: any) {
    const code = cppGenerator.statementToCode(block, 'DECL');
    cppGenerator.addDeclaration('tanimlama_block', code);
    return '';
  };

  (cppGenerator as any).forBlock['deneyap_kurulum_dongu'] = function () {
    // Processed directly in cppGenerator.workspaceToCode
    return '';
  };

  (cppGenerator as any).forBlock['deneyap_raw_code_stmt'] = function (block: any) {
    const code = block.getFieldValue('CODE') || '';
    return `${code}\n`;
  };

  (cppGenerator as any).forBlock['deneyap_raw_code_expr'] = function (block: any) {
    const code = block.getFieldValue('CODE') || '0';
    return [code, cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_to_hex'] = function (block: any) {
    const val = cppGenerator.valueToCode(block, 'VALUE', cppGenerator.ORDER_NONE) || '0';
    return [`String(${val}, HEX)`, cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_button_read'] = function () {
    cppGenerator.addSetup('pinMode_GPKEY', 'pinMode(GPKEY, INPUT_PULLUP);');
    return ['(!digitalRead(GPKEY))', cppGenerator.ORDER_LOGICAL_AND];
  };

  // ==========================================
  // 2. ⇆ Mantık
  // ==========================================

  (cppGenerator as any).forBlock['deneyap_logic_constant'] = function (block: any) {
    const val = block.getFieldValue('VAL');
    return [val, cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_switch_case'] = function (block: any) {
    const expr = cppGenerator.valueToCode(block, 'EXPR', cppGenerator.ORDER_NONE) || '0';
    const c1Val = cppGenerator.valueToCode(block, 'CASE1_VAL', cppGenerator.ORDER_NONE) || '1';
    const c1Do = cppGenerator.statementToCode(block, 'CASE1_DO');
    const c2Val = cppGenerator.valueToCode(block, 'CASE2_VAL', cppGenerator.ORDER_NONE) || '2';
    const c2Do = cppGenerator.statementToCode(block, 'CASE2_DO');
    const defDo = cppGenerator.statementToCode(block, 'DEFAULT_DO');

    return `switch (${expr}) {\n  case ${c1Val}:\n${c1Do}    break;\n  case ${c2Val}:\n${c2Do}    break;\n  default:\n${defDo}    break;\n}\n`;
  };

  // ==========================================
  // 3. ⏱ Zaman
  // ==========================================

  (cppGenerator as any).forBlock['deneyap_delay_unit'] = function (block: any) {
    const time = cppGenerator.valueToCode(block, 'TIME', cppGenerator.ORDER_NONE) || '1000';
    const unit = block.getFieldValue('UNIT');
    if (unit === 'MICROS') {
      return `delayMicroseconds(${time});\n`;
    }
    return `delay(${time});\n`;
  };

  (cppGenerator as any).forBlock['deneyap_delay'] = function (block: any) {
    const delayMs = cppGenerator.valueToCode(block, 'DELAY_MS', cppGenerator.ORDER_NONE) || '1000';
    return `delay(${delayMs});\n`;
  };

  (cppGenerator as any).forBlock['deneyap_interval'] = function (block: any) {
    const interval = block.getFieldValue('INTERVAL') || 1000;
    const unit = block.getFieldValue('UNIT');
    const branch = cppGenerator.statementToCode(block, 'DO');
    const timeFunc = unit === 'MICROS' ? 'micros()' : 'millis()';
    // Blok ID'sine bağlı deterministik değişken adı (her kod üretiminde aynı kalır)
    const varName = `prev_time_${String(block.id).replace(/[^a-zA-Z0-9_]/g, '_')}`;

    cppGenerator.addDeclaration(varName, `unsigned long ${varName} = 0;`);
    return `if (${timeFunc} - ${varName} >= ${interval}) {\n  ${varName} = ${timeFunc};\n${branch}}\n`;
  };

  (cppGenerator as any).forBlock['deneyap_time_read'] = function (block: any) {
    const unit = block.getFieldValue('UNIT');
    return [unit === 'MICROS' ? 'micros()' : 'millis()', cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_millis'] = function () {
    return ['millis()', cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_pulse_in'] = function (block: any) {
    const val = block.getFieldValue('VAL');
    const pin = block.getFieldValue('PIN');
    const timeout = block.getFieldValue('TIMEOUT') || 1000000;
    cppGenerator.addSetup(`pinMode_${pin}`, `pinMode(${pin}, INPUT);`);
    return [`pulseIn(${pin}, ${val}, ${timeout})`, cppGenerator.ORDER_ATOMIC];
  };

  // ==========================================
  // 4. ∑ Matematik
  // ==========================================

  (cppGenerator as any).forBlock['deneyap_math_map'] = function (block: any) {
    const val = cppGenerator.valueToCode(block, 'VAL', cppGenerator.ORDER_NONE) || '0';
    const fLow = cppGenerator.valueToCode(block, 'F_LOW', cppGenerator.ORDER_NONE) || '0';
    const fHigh = cppGenerator.valueToCode(block, 'F_HIGH', cppGenerator.ORDER_NONE) || '1023';
    const tLow = cppGenerator.valueToCode(block, 'T_LOW', cppGenerator.ORDER_NONE) || '0';
    const tHigh = cppGenerator.valueToCode(block, 'T_HIGH', cppGenerator.ORDER_NONE) || '255';
    return [`map(${val}, ${fLow}, ${fHigh}, ${tLow}, ${tHigh})`, cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_math_angle'] = function (block: any) {
    const angle = block.getFieldValue('ANGLE') || '90';
    return [angle, cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_math_analog_pin'] = function (block: any) {
    const pin = block.getFieldValue('PIN');
    return [pin, cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_math_chained_compare'] = function (block: any) {
    const low = cppGenerator.valueToCode(block, 'LOW', cppGenerator.ORDER_RELATIONAL) || '0';
    const val = cppGenerator.valueToCode(block, 'VAL', cppGenerator.ORDER_RELATIONAL) || '0';
    const high = cppGenerator.valueToCode(block, 'HIGH', cppGenerator.ORDER_RELATIONAL) || '100';
    return [`(${low} < ${val} && ${val} < ${high})`, cppGenerator.ORDER_LOGICAL_AND];
  };

  // ==========================================
  // 5. “ Metin
  // ==========================================

  (cppGenerator as any).forBlock['deneyap_text_char'] = function (block: any) {
    const ch = block.getFieldValue('CHAR') || ' ';
    const escaped = ch.charAt(0) === "'" ? "\\'" : ch.charAt(0);
    return [`'${escaped}'`, cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_text_compare'] = function (block: any) {
    const a = cppGenerator.valueToCode(block, 'A', cppGenerator.ORDER_NONE) || '""';
    const op = block.getFieldValue('OP') === 'NEQ' ? '!=' : '==';
    const b = cppGenerator.valueToCode(block, 'B', cppGenerator.ORDER_NONE) || '""';
    return [`(String(${a}) ${op} String(${b}))`, cppGenerator.ORDER_EQUALITY];
  };

  // ==========================================
  // 6. ∿ Değişken
  // ==========================================

  (cppGenerator as any).forBlock['deneyap_variable_address'] = function (block: any) {
    const varField = block.getField('VAR');
    const varName = varField ? (varField.getText ? varField.getText() : varField.getValue()) : 'x';
    const safeName = toCppIdentifier(varName, 'x');
    cppGenerator.declareVariable(safeName);
    return [`(&${safeName})`, cppGenerator.ORDER_UNARY_PREFIX];
  };

  // ==========================================
  // 7. ∫∫ Fonksiyon
  // ==========================================

  (cppGenerator as any).forBlock['deneyap_procedure_defreturn_typed'] = function (block: any) {
    const funcName = toCppIdentifier(block.getFieldValue('NAME') || 'fonksiyonum', 'fonksiyonum');
    const type = block.getFieldValue('TYPE') || 'int';
    const branch = cppGenerator.statementToCode(block, 'STACK');
    const retVal = cppGenerator.valueToCode(block, 'RETURN', cppGenerator.ORDER_NONE) || '0';
    const code = `${type} ${funcName}() {\n${branch}  return ${retVal};\n}\n`;
    cppGenerator.addFunction(funcName, code);
    return '';
  };

  // ==========================================
  // 8. ⇅ Giriş/Çıkış
  // ==========================================

  (cppGenerator as any).forBlock['deneyap_digital_read'] = function (block: any) {
    const pin = block.getFieldValue('PIN');
    cppGenerator.addSetup(`pinMode_${pin}`, `pinMode(${pin}, INPUT);`);
    return [`digitalRead(${pin})`, cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_digital_write'] = function (block: any) {
    const pin = block.getFieldValue('PIN');
    const state = block.getFieldValue('STATE');
    cppGenerator.addSetup(`pinMode_${pin}`, `pinMode(${pin}, OUTPUT);`);
    return `digitalWrite(${pin}, ${state});\n`;
  };

  (cppGenerator as any).forBlock['deneyap_analog_read'] = function (block: any) {
    const pin = block.getFieldValue('PIN');
    return [`analogRead(${pin})`, cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_analog_write'] = function (block: any) {
    const pin = block.getFieldValue('PIN');
    const val = cppGenerator.valueToCode(block, 'VALUE', cppGenerator.ORDER_NONE) || '128';
    cppGenerator.addSetup(`pinMode_${pin}`, `pinMode(${pin}, OUTPUT);`);
    return `analogWrite(${pin}, ${val});\n`;
  };

  (cppGenerator as any).forBlock['deneyap_pwm_write'] = (cppGenerator as any).forBlock['deneyap_analog_write'];

  (cppGenerator as any).forBlock['deneyap_digital_read_pullup'] = function (block: any) {
    const pin = block.getFieldValue('PIN');
    const mode = block.getFieldValue('PULLUP') === 'FALSE' ? 'INPUT' : 'INPUT_PULLUP';
    cppGenerator.addSetup(`pinMode_${pin}`, `pinMode(${pin}, ${mode});`);
    return [`digitalRead(${pin})`, cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_attach_interrupt'] = function (block: any) {
    const pin = block.getFieldValue('PIN');
    const mode = block.getFieldValue('MODE');
    const branch = cppGenerator.statementToCode(block, 'DO');
    const isrName = `deneyap_isr_${pin}`;

    cppGenerator.addFunction(isrName, `void IRAM_ATTR ${isrName}() {\n${branch}}\n`);
    cppGenerator.addSetup(`attachInterrupt_${pin}`, `pinMode(${pin}, INPUT_PULLUP);\n  attachInterrupt(digitalPinToInterrupt(${pin}), ${isrName}, ${mode});`);
    return `// Kesme yapılandırıldı: ${pin}\n`;
  };

  (cppGenerator as any).forBlock['deneyap_detach_interrupt'] = function (block: any) {
    const pin = block.getFieldValue('PIN');
    return `detachInterrupt(digitalPinToInterrupt(${pin}));\n`;
  };

  (cppGenerator as any).forBlock['deneyap_pin_mode'] = function (block: any) {
    const pin = block.getFieldValue('PIN');
    const mode = block.getFieldValue('MODE');
    cppGenerator.addSetup(`pinMode_${pin}`, `pinMode(${pin}, ${mode});`);
    return `pinMode(${pin}, ${mode});\n`;
  };

  (cppGenerator as any).forBlock['deneyap_pwm_setup'] = function (block: any) {
    const pin = block.getFieldValue('PIN');
    const freq = block.getFieldValue('FREQ') || 5000;
    const res = block.getFieldValue('RES') || 8;
    const ch = block.getFieldValue('CHANNEL') || 0;
    // ESP32 Arduino çekirdeği 3.x: ledcSetup/ledcAttachPin kaldırıldı
    cppGenerator.addSetup(`ledc_setup_${ch}`, `ledcAttachChannel(${pin}, ${freq}, ${res}, ${ch});`);
    return `// PWM ${pin} Kanal ${ch} frekans: ${freq}Hz\n`;
  };

  (cppGenerator as any).forBlock['deneyap_pwm_custom_write'] = function (block: any) {
    const pin = block.getFieldValue('PIN');
    const freq = block.getFieldValue('FREQ') || 5000;
    const res = block.getFieldValue('RES') || 8;
    const ch = block.getFieldValue('CHANNEL') || 0;
    const val = cppGenerator.valueToCode(block, 'VAL', cppGenerator.ORDER_NONE) || '128';
    cppGenerator.addSetup(`ledc_setup_${ch}`, `ledcAttachChannel(${pin}, ${freq}, ${res}, ${ch});`);
    // ESP32 Arduino çekirdeği 3.x: ledcWrite pin numarası ile çağrılır
    return `ledcWrite(${pin}, ${val});\n`;
  };

  (cppGenerator as any).forBlock['deneyap_pin_toggle'] = function (block: any) {
    const pin = block.getFieldValue('PIN');
    cppGenerator.addSetup(`pinMode_${pin}`, `pinMode(${pin}, OUTPUT);`);
    return `digitalWrite(${pin}, !digitalRead(${pin}));\n`;
  };

  // ==========================================
  // 9. Saat (RTC)
  // ==========================================
  // EPNİ Ortaokul 7. Bölüm: RTC DS3231 saat modülü (I2C) kullanılır. Eski sürüm ESP32'nin
  // dahili saatini kullanıyordu; modülden okuma yapmıyor ve her resetlemede zaman sıfırlanıyordu.
  const ensureDs3231 = () => {
    cppGenerator.addInclude('wire_h', '#include <Wire.h>');
    cppGenerator.addInclude('rtclib_h', '#include <RTClib.h>');
    cppGenerator.addDeclaration('rtc_ds3231', 'RTC_DS3231 rtc;\nDateTime rtcSimdi;');
    cppGenerator.addSetup('rtc_ds3231_begin', 'rtc.begin();\n  rtcSimdi = rtc.now();');
  };

  (cppGenerator as any).forBlock['deneyap_rtc_set_time'] = function (block: any) {
    const y = block.getFieldValue('YEAR');
    const m = block.getFieldValue('MONTH');
    const d = block.getFieldValue('DAY');
    const h = block.getFieldValue('HOUR');
    const min = block.getFieldValue('MINUTE');
    const s = block.getFieldValue('SECOND');
    ensureDs3231();
    return `rtc.adjust(DateTime(${y}, ${m}, ${d}, ${h}, ${min}, ${s}));\nrtcSimdi = rtc.now();\n`;
  };

  (cppGenerator as any).forBlock['deneyap_rtc_refresh'] = function () {
    ensureDs3231();
    return `rtcSimdi = rtc.now();\n`;
  };

  (cppGenerator as any).forBlock['deneyap_rtc_get_part'] = function (block: any) {
    const part = block.getFieldValue('PART');
    ensureDs3231();
    const map: Record<string, string> = {
      YEAR: 'year()', MONTH: 'month()', DAY: 'day()', HOUR: 'hour()',
      MINUTE: 'minute()', SECOND: 'second()', DOW: 'dayOfTheWeek()'
    };
    return [`(int)rtc.now().${map[part] || 'second()'}`, cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_rtc_get_date'] = function () {
    ensureDs3231();
    cppGenerator.addFunction('getRtcDateStr', `String getRtcDateStr() {
  DateTime t = rtc.now();
  char buf[16];
  snprintf(buf, sizeof(buf), "%02d/%02d/%04d", t.day(), t.month(), t.year());
  return String(buf);
}`);
    return ['getRtcDateStr()', cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_rtc_get_time'] = function () {
    ensureDs3231();
    cppGenerator.addFunction('getRtcTimeStr', `String getRtcTimeStr() {
  DateTime t = rtc.now();
  char buf[16];
  snprintf(buf, sizeof(buf), "%02d:%02d:%02d", t.hour(), t.minute(), t.second());
  return String(buf);
}`);
    return ['getRtcTimeStr()', cppGenerator.ORDER_ATOMIC];
  };

  // ==========================================
  // 10. ▦ Dizi
  // ==========================================

  (cppGenerator as any).forBlock['deneyap_array_define'] = function (block: any) {
    const name = block.getFieldValue('NAME') || 'dizi1';
    const type = block.getFieldValue('TYPE') || 'int';
    const size = block.getFieldValue('SIZE') || 10;
    cppGenerator.addDeclaration(`arr_${name}`, `${type} ${name}[${size}];`);
    return '';
  };

  // Dizi oluştur bloğu olmadan kullanılan dizi için varsayılan tanım (int ad[10])
  const ensureArray = (block: any, name: string) => {
    const defined = block.workspace
      ?.getAllBlocks(false)
      .some((b: any) => b.type === 'deneyap_array_define' && b.isEnabled() && (b.getFieldValue('NAME') || 'dizi1') === name);
    if (!defined) cppGenerator.addDeclaration(`arr_${name}`, `int ${name}[10];`);
  };

  (cppGenerator as any).forBlock['deneyap_array_set'] = function (block: any) {
    const name = block.getFieldValue('NAME') || 'dizi1';
    ensureArray(block, name);
    const idx = cppGenerator.valueToCode(block, 'INDEX', cppGenerator.ORDER_NONE) || '0';
    const val = cppGenerator.valueToCode(block, 'VAL', cppGenerator.ORDER_ASSIGNMENT) || '0';
    return `${name}[${idx}] = ${val};\n`;
  };

  (cppGenerator as any).forBlock['deneyap_array_get'] = function (block: any) {
    const name = block.getFieldValue('NAME') || 'dizi1';
    ensureArray(block, name);
    const idx = cppGenerator.valueToCode(block, 'INDEX', cppGenerator.ORDER_NONE) || '0';
    return [`${name}[${idx}]`, cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_array_size'] = function (block: any) {
    const name = block.getFieldValue('NAME') || 'dizi1';
    ensureArray(block, name);
    return [`(sizeof(${name}) / sizeof(${name}[0]))`, cppGenerator.ORDER_MULTIPLICATIVE];
  };

  // ==========================================
  // 11. ↻ Step Motor
  // ==========================================

  (cppGenerator as any).forBlock['deneyap_l298n_init'] = function (block: any) {
    const a1 = block.getFieldValue('INA1');
    const a2 = block.getFieldValue('INA2');
    const b1 = block.getFieldValue('INB1');
    const b2 = block.getFieldValue('INB2');
    cppGenerator.addSetup('l298n_pins', `pinMode(${a1}, OUTPUT);\n  pinMode(${a2}, OUTPUT);\n  pinMode(${b1}, OUTPUT);\n  pinMode(${b2}, OUTPUT);`);
    return `// L298N Sürücü Motor A(${a1},${a2}) Motor B(${b1},${b2})\n`;
  };

  (cppGenerator as any).forBlock['deneyap_l298n_drive'] = function (block: any) {
    const motor = block.getFieldValue('MOTOR');
    const dir = block.getFieldValue('DIR');
    const speed = cppGenerator.valueToCode(block, 'SPEED', cppGenerator.ORDER_NONE) || '255';
    return `// L298N Sür: ${motor} Yön: ${dir} Hız: ${speed}\n`;
  };

  (cppGenerator as any).forBlock['deneyap_stepper_def'] = function (block: any) {
    const id = block.getFieldValue('ID') || 'step1';
    const steps = block.getFieldValue('STEPS') || 2048;
    const in1 = block.getFieldValue('IN1');
    const in2 = block.getFieldValue('IN2');
    const in3 = block.getFieldValue('IN3');
    const in4 = block.getFieldValue('IN4');
    cppGenerator.addInclude('stepper_h', '#include <Stepper.h>');
    cppGenerator.addDeclaration(`stepper_${id}`, `Stepper ${id}(${steps}, ${in1}, ${in3}, ${in2}, ${in4});`);
    return `// Step motor ${id} tanımlandı\n`;
  };

  (cppGenerator as any).forBlock['deneyap_stepper_set_speed'] = function (block: any) {
    const id = block.getFieldValue('ID') || 'step1';
    const speed = cppGenerator.valueToCode(block, 'SPEED', cppGenerator.ORDER_NONE) || '60';
    return `${id}.setSpeed(${speed});\n`;
  };

  (cppGenerator as any).forBlock['deneyap_stepper_step_custom'] = function (block: any) {
    const id = block.getFieldValue('ID') || 'step1';
    const steps = cppGenerator.valueToCode(block, 'STEPS', cppGenerator.ORDER_NONE) || '100';
    return `${id}.step(${steps});\n`;
  };

  (cppGenerator as any).forBlock['deneyap_stepper_init'] = (cppGenerator as any).forBlock['deneyap_stepper_def'];
  (cppGenerator as any).forBlock['deneyap_stepper_speed'] = (cppGenerator as any).forBlock['deneyap_stepper_set_speed'];
  (cppGenerator as any).forBlock['deneyap_stepper_step'] = (cppGenerator as any).forBlock['deneyap_stepper_step_custom'];

  // ==========================================
  // 12. ∿ Servo
  // ==========================================

  (cppGenerator as any).forBlock['deneyap_servo_full'] = function (block: any) {
    const pin = block.getFieldValue('PIN');
    const angle = block.getFieldValue('ANGLE') || '90';
    const wait = block.getFieldValue('WAIT') || 100;
    cppGenerator.addInclude('deneyap_servo', '#include <ESP32Servo.h>');
    cppGenerator.addDeclaration(`servo_${pin}`, `Servo servo_${pin};`);
    cppGenerator.addSetup(`servo_attach_${pin}`, `servo_${pin}.attach(${pin});`);
    return `servo_${pin}.write(${angle});\ndelay(${wait});\n`;
  };

  (cppGenerator as any).forBlock['deneyap_servo_attach'] = function (block: any) {
    const pin = block.getFieldValue('PIN');
    cppGenerator.addInclude('deneyap_servo', '#include <ESP32Servo.h>');
    cppGenerator.addDeclaration(`servo_${pin}`, `Servo servo_${pin};`);
    cppGenerator.addSetup(`servo_attach_${pin}`, `servo_${pin}.attach(${pin});`);
    return `// Servo ${pin} başlatıldı\n`;
  };

  (cppGenerator as any).forBlock['deneyap_servo_write'] = function (block: any) {
    const pin = block.getFieldValue('PIN');
    const angle = cppGenerator.valueToCode(block, 'ANGLE', cppGenerator.ORDER_NONE) || '90';
    cppGenerator.addInclude('deneyap_servo', '#include <ESP32Servo.h>');
    cppGenerator.addDeclaration(`servo_${pin}`, `Servo servo_${pin};`);
    cppGenerator.addSetup(`servo_attach_${pin}`, `servo_${pin}.attach(${pin});`);
    return `servo_${pin}.write(${angle});\n`;
  };

  // ==========================================
  // 13. 🗎 LCD I2C
  // ==========================================

  (cppGenerator as any).forBlock['deneyap_lcd_init'] = function (block: any) {
    const addr = block.getFieldValue('ADDR') || '0x27';
    const cols = block.getFieldValue('COLS') || 16;
    const rows = block.getFieldValue('ROWS') || 2;
    cppGenerator.addInclude('wire_h', '#include <Wire.h>');
    cppGenerator.addInclude('lcd_i2c_h', '#include <LiquidCrystal_I2C.h>');
    cppGenerator.addDeclaration('lcd_obj', `LiquidCrystal_I2C lcd(${addr}, ${cols}, ${rows});`);
    cppGenerator.addSetup('wire_begin', 'Wire.begin();');
    cppGenerator.addSetup('lcd_init', 'lcd.init();\n  lcd.backlight();');
    return `// LCD I2C (${addr}, ${cols}x${rows}) başlatıldı\n`;
  };

  (cppGenerator as any).forBlock['deneyap_lcd_set_cursor'] = function (block: any) {
    const col = block.getFieldValue('COL') || 0;
    const row = block.getFieldValue('ROW') || 0;
    return `lcd.setCursor(${col}, ${row});\n`;
  };

  (cppGenerator as any).forBlock['deneyap_lcd_print_val'] = function (block: any) {
    const text = cppGenerator.valueToCode(block, 'TEXT', cppGenerator.ORDER_NONE) || '""';
    return `lcd.print(${text});\n`;
  };

  (cppGenerator as any).forBlock['deneyap_lcd_print'] = function (block: any) {
    const text = cppGenerator.valueToCode(block, 'TEXT', cppGenerator.ORDER_NONE) || '""';
    const col = cppGenerator.valueToCode(block, 'COL', cppGenerator.ORDER_NONE) || '0';
    const row = cppGenerator.valueToCode(block, 'ROW', cppGenerator.ORDER_NONE) || '0';
    return `lcd.setCursor(${col}, ${row});\nlcd.print(${text});\n`;
  };

  (cppGenerator as any).forBlock['deneyap_lcd_write_char'] = function (block: any) {
    const ch = cppGenerator.valueToCode(block, 'CHAR', cppGenerator.ORDER_NONE) || "'A'";
    return `lcd.write(${ch});\n`;
  };

  (cppGenerator as any).forBlock['deneyap_lcd_create_char'] = function (block: any) {
    const id = block.getFieldValue('ID') || 0;
    const bytes = block.getFieldValue('BYTES') || '0x00,0x0A,0x1F,0x1F,0x0E,0x04,0x00,0x00';
    cppGenerator.addDeclaration(`custom_char_${id}`, `byte customChar_${id}[8] = { ${bytes} };`);
    cppGenerator.addSetup(`create_char_${id}`, `lcd.createChar(${id}, customChar_${id});`);
    return `// Özel Karakter ${id} tanımlandı\n`;
  };

  (cppGenerator as any).forBlock['deneyap_lcd_write_custom_char'] = function (block: any) {
    const id = block.getFieldValue('ID') || 0;
    return `lcd.write((uint8_t)${id});\n`;
  };

  (cppGenerator as any).forBlock['deneyap_lcd_clear'] = function () {
    return `lcd.clear();\n`;
  };

  (cppGenerator as any).forBlock['deneyap_lcd_home'] = function () {
    return `lcd.home();\n`;
  };

  (cppGenerator as any).forBlock['deneyap_lcd_display_power'] = function (block: any) {
    const mode = block.getFieldValue('MODE');
    return `lcd.${mode}();\n`;
  };

  (cppGenerator as any).forBlock['deneyap_lcd_scroll'] = function (block: any) {
    const dir = block.getFieldValue('DIR');
    return `lcd.${dir}();\n`;
  };

  (cppGenerator as any).forBlock['deneyap_lcd_backlight'] = function (block: any) {
    const mode = block.getFieldValue('MODE');
    return `lcd.${mode}();\n`;
  };

  (cppGenerator as any).forBlock['deneyap_lcd_cursor_mode'] = function (block: any) {
    const mode = block.getFieldValue('MODE');
    return `lcd.${mode}();\n`;
  };

  (cppGenerator as any).forBlock['deneyap_lcd_blink_mode'] = function (block: any) {
    const mode = block.getFieldValue('MODE');
    return `lcd.${mode}();\n`;
  };

  // ==========================================
  // 14. ♫ Ses
  // ==========================================

  (cppGenerator as any).forBlock['deneyap_buzzer_tone_full'] = function (block: any) {
    const pin = block.getFieldValue('PIN');
    const freq = block.getFieldValue('FREQ') || 440;
    const dur = block.getFieldValue('DURATION') || 500;
    cppGenerator.addSetup(`buzzer_pin_${pin}`, `pinMode(${pin}, OUTPUT);`);
    return `tone(${pin}, ${freq}, ${dur});\ndelay(${dur});\n`;
  };

  (cppGenerator as any).forBlock['deneyap_buzzer_tone'] = (cppGenerator as any).forBlock['deneyap_buzzer_tone_full'];

  (cppGenerator as any).forBlock['deneyap_buzzer_note'] = function (block: any) {
    const pin = block.getFieldValue('PIN');
    const note = block.getFieldValue('NOTE');
    const beat = block.getFieldValue('BEAT');
    cppGenerator.addSetup(`buzzer_pin_${pin}`, `pinMode(${pin}, OUTPUT);`);
    return `tone(${pin}, ${note}, ${beat});\ndelay(${beat});\n`;
  };

  (cppGenerator as any).forBlock['deneyap_buzzer_notone'] = function (block: any) {
    const pin = block.getFieldValue('PIN');
    return `noTone(${pin});\n`;
  };

  (cppGenerator as any).forBlock['deneyap_music_note_const'] = function (block: any) {
    const note = block.getFieldValue('NOTE');
    return [note, cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_speaker_init'] = function (block: any) {
    const pin = block.getFieldValue('PIN');
    cppGenerator.addSetup(`speaker_${pin}`, `pinMode(${pin}, OUTPUT);`);
    return `// Hoparlör ${pin} yapılandırıldı\n`;
  };

  (cppGenerator as any).forBlock['deneyap_play_melody'] = function (block: any) {
    const pin = block.getFieldValue('PIN');
    const melody = block.getFieldValue('MELODY');
    return `// Melodi Çal: ${melody} Pinde: ${pin}\n`;
  };

  // ==========================================
  // 15. ☎ Seri İletişim
  // ==========================================

  (cppGenerator as any).forBlock['deneyap_serial_begin'] = function (block: any) {
    const baud = block.getFieldValue('BAUD');
    cppGenerator.addSetup('serial_begin', `Serial.begin(${baud});`);
    return `// Seri port başlatıldı (${baud})\n`;
  };

  (cppGenerator as any).forBlock['deneyap_serial_available'] = function () {
    cppGenerator.addSetup('serial_begin', 'Serial.begin(115200);');
    return ['(Serial.available() > 0)', cppGenerator.ORDER_RELATIONAL];
  };

  (cppGenerator as any).forBlock['deneyap_serial_print_ext'] = function (block: any) {
    const text = cppGenerator.valueToCode(block, 'TEXT', cppGenerator.ORDER_NONE) || '""';
    const newline = block.getFieldValue('NEWLINE') === 'TRUE';
    cppGenerator.addSetup('serial_begin', 'Serial.begin(115200);');
    return newline ? `Serial.println(${text});\n` : `Serial.print(${text});\n`;
  };

  (cppGenerator as any).forBlock['deneyap_serial_print'] = (cppGenerator as any).forBlock['deneyap_serial_print_ext'];
  (cppGenerator as any).forBlock['deneyap_serial_println'] = (cppGenerator as any).forBlock['deneyap_serial_print_ext'];

  (cppGenerator as any).forBlock['deneyap_serial_read_type'] = function (block: any) {
    const type = block.getFieldValue('TYPE');
    cppGenerator.addSetup('serial_begin', 'Serial.begin(115200);');
    if (type === 'INT') return ['Serial.parseInt()', cppGenerator.ORDER_ATOMIC];
    if (type === 'CHAR') return ['(char)Serial.read()', cppGenerator.ORDER_ATOMIC];
    return ['Serial.readString()', cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_serial_read'] = (cppGenerator as any).forBlock['deneyap_serial_read_type'];

  (cppGenerator as any).forBlock['deneyap_serial_write_byte'] = function (block: any) {
    const b = cppGenerator.valueToCode(block, 'BYTE', cppGenerator.ORDER_NONE) || '0';
    return `Serial.write(${b});\n`;
  };

  (cppGenerator as any).forBlock['deneyap_i2c_init'] = function (block: any) {
    const sda = block.getFieldValue('SDA');
    const scl = block.getFieldValue('SCL');
    cppGenerator.addInclude('wire_h', '#include <Wire.h>');
    if (!sda || !scl) {
      cppGenerator.addSetup('wire_begin', 'Wire.begin();');
      return '';
    }
    cppGenerator.addSetup('wire_begin', `Wire.begin(${sda}, ${scl});`);
    return `// I2C başlatıldı (SDA: ${sda}, SCL: ${scl})\n`;
  };

  (cppGenerator as any).forBlock['deneyap_i2c_begin_transmission'] = function (block: any) {
    const addr = block.getFieldValue('ADDR') || '0x27';
    cppGenerator.addInclude('wire_h', '#include <Wire.h>');
    return `Wire.beginTransmission(${addr});\n`;
  };

  (cppGenerator as any).forBlock['deneyap_i2c_end_transmission'] = function () {
    return `Wire.endTransmission();\n`;
  };

  (cppGenerator as any).forBlock['deneyap_i2c_read'] = function (block: any) {
    const addr = block.getFieldValue('ADDR') || '0x27';
    const count = block.getFieldValue('COUNT') || 1;
    return [`(Wire.requestFrom(${addr}, ${count}) > 0 ? Wire.read() : 0)`, cppGenerator.ORDER_CONDITIONAL];
  };

  // ==========================================
  // 16. ⇊ Algılayıcılar
  // ==========================================

  // Deneyap Kart üzerindeki dahili 6 eksen IMU (LSM6DSM, I2C 0x6A)
  (cppGenerator as any).forBlock['deneyap_imu_read'] = function (block: any) {
    const sensor = block.getFieldValue('SENSOR') === 'GYRO' ? 'Gyro' : 'Accel';
    const axis = block.getFieldValue('AXIS') || 'X';
    cppGenerator.addInclude('deneyap_imu6_h', '#include <Deneyap_6EksenAtaletselOlcumBirimi.h>');
    cppGenerator.addDeclaration('dahili_imu', 'LSM6DSM DahiliIMU;');
    cppGenerator.addSetup('dahili_imu_begin', 'DahiliIMU.begin(0x6A);');
    return [`DahiliIMU.readFloat${sensor}${axis}()`, cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_ultrasonic_read'] = function (block: any) {
    const trig = block.getFieldValue('TRIG');
    const echo = block.getFieldValue('ECHO');

    const funcCode = `long readDistanceCM(int trigPin, int echoPin) {
  pinMode(trigPin, OUTPUT);
  pinMode(echoPin, INPUT);
  digitalWrite(trigPin, LOW);
  delayMicroseconds(2);
  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);
  long duration = pulseIn(echoPin, HIGH, 30000);
  if (duration == 0) return 999;
  return duration * 0.034 / 2;
}`;
    cppGenerator.addFunction('read_distance_cm', funcCode);
    return [`readDistanceCM(${trig}, ${echo})`, cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_dht11_read'] = function (block: any) {
    const type = block.getFieldValue('TYPE');
    const pin = block.getFieldValue('PIN');
    cppGenerator.addInclude('dht_h', '#include <DHT.h>');
    cppGenerator.addDeclaration(`dht_${pin}`, `DHT dht_${pin}(${pin}, DHT11);`);
    cppGenerator.addSetup(`dht_begin_${pin}`, `dht_${pin}.begin();`);
    return [type === 'HUM' ? `dht_${pin}.readHumidity()` : `dht_${pin}.readTemperature()`, cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_mic_read'] = function (block: any) {
    const pin = block.getFieldValue('PIN');
    if (!pin) {
      ensureMic();
      return ['readMicLevel()', cppGenerator.ORDER_ATOMIC];
    }
    return [`analogRead(${pin})`, cppGenerator.ORDER_ATOMIC];
  };

  // Manyetik alan: Deneyap 9-Eksen Ataletsel Ölçüm Birimi manyetometresi (I2C 0x60)
  const ensureMagnetometer = () => {
    cppGenerator.addInclude('deneyap_mag_h', '#include <Deneyap_9EksenAtaletselOlcumBirimi.h>');
    cppGenerator.addDeclaration('deneyap_mag', 'MAGNETOMETER Manyetometre;');
    cppGenerator.addSetup('deneyap_mag_begin', 'Manyetometre.begin(0x60);');
    cppGenerator.addFunction('readMagnetic', `float readMagnetic(char axis) {
  Manyetometre.RegRead();
  int x = Manyetometre.readMagnetometerX();
  int y = Manyetometre.readMagnetometerY();
  int z = Manyetometre.readMagnetometerZ();
  if (axis == 'X') return x;
  if (axis == 'Y') return y;
  if (axis == 'Z') return z;
  float heading = atan2((float)y, (float)x) * 180.0 / PI;
  if (heading < 0) heading += 360.0;
  return heading;
}`);
  };

  (cppGenerator as any).forBlock['deneyap_magnetic_read'] = function (block: any) {
    const axis = block.getFieldValue('AXIS') || 'X';
    ensureMagnetometer();
    return [`readMagnetic('${axis === 'ANGLE' ? 'A' : axis}')`, cppGenerator.ORDER_ATOMIC];
  };

  // TCS34725 renk sensörü (EPNİ Ortaokul 9. Bölüm - Bonibon ayırıcı)
  const ensureTcs = (gain = '4') => {
    cppGenerator.addInclude('wire_h', '#include <Wire.h>');
    cppGenerator.addInclude('tcs34725_h', '#include <Adafruit_TCS34725.h>');
    cppGenerator.addDeclaration(
      'tcs34725_obj',
      `Adafruit_TCS34725 renkSensoru = Adafruit_TCS34725(TCS34725_INTEGRATIONTIME_50MS, TCS34725_GAIN_${gain}X);\nuint16_t tcsR = 0, tcsG = 0, tcsB = 0, tcsC = 0;`
    );
    cppGenerator.addSetup('tcs34725_begin', 'renkSensoru.begin();');
    cppGenerator.addFunction('readTcsChannel', `uint16_t readTcsChannel(char ch) {
  uint16_t r, g, b, c;
  renkSensoru.getRawData(&r, &g, &b, &c);
  if (ch == 'R') return r;
  if (ch == 'G') return g;
  if (ch == 'B') return b;
  return c;
}`);
    cppGenerator.addFunction('getTcsColorName', `String getTcsColorName() {
  float r, g, b;
  uint16_t rr, gg, bb, c;
  renkSensoru.getRawData(&rr, &gg, &bb, &c);
  renkSensoru.getRGB(&r, &g, &b);
  if (c < 60) return "BLACK";
  if (r > 200 && g > 200 && b > 200) return "WHITE";
  if (r > 140 && g > 110 && b < 80) return "YELLOW";
  if (r >= g && r >= b) return "RED";
  if (g >= r && g >= b) return "GREEN";
  return "BLUE";
}`);
  };

  (cppGenerator as any).forBlock['deneyap_tcs34725_init'] = function (block: any) {
    const gain = block.getFieldValue('GAIN');
    ensureTcs(['1', '4', '16', '60'].includes(gain) ? gain : '4');
    return `// TCS34725 renk sensörü başlatıldı\n`;
  };

  (cppGenerator as any).forBlock['deneyap_tcs34725_read'] = function (block: any) {
    const ch = block.getFieldValue('CHANNEL');
    ensureTcs();
    if (!ch) return 'renkSensoru.getRawData(&tcsR, &tcsG, &tcsB, &tcsC);\n';
    return [`readTcsChannel('${ch}')`, cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_tcs34725_is_color'] = function (block: any) {
    const color = block.getFieldValue('COLOR');
    ensureTcs();
    return [`(getTcsColorName() == "${color}")`, cppGenerator.ORDER_EQUALITY];
  };

  // ==========================================
  // 17. ⚚ RGB Led
  // ==========================================

  (cppGenerator as any).forBlock['deneyap_rgb_builtin_blink'] = function (block: any) {
    const speed = block.getFieldValue('SPEED');
    const ms = speed === 'FAST' ? 200 : 800;
    cppGenerator.addSetup('led_builtin', 'pinMode(LED_BUILTIN, OUTPUT);');
    return `digitalWrite(LED_BUILTIN, HIGH);\ndelay(${ms});\ndigitalWrite(LED_BUILTIN, LOW);\ndelay(${ms});\n`;
  };

  (cppGenerator as any).forBlock['deneyap_rgb_led_picker'] = function (block: any) {
    const type = block.getFieldValue('TYPE');
    const rPin = block.getFieldValue('R');
    const gPin = block.getFieldValue('G');
    const bPin = block.getFieldValue('B');
    const hex = block.getFieldValue('COLOR') || '#ff0000';

    const r = parseInt(hex.substring(1, 3), 16) || 0;
    const g = parseInt(hex.substring(3, 5), 16) || 0;
    const b = parseInt(hex.substring(5, 7), 16) || 0;

    const rVal = type === 'ANODE' ? 255 - r : r;
    const gVal = type === 'ANODE' ? 255 - g : g;
    const bVal = type === 'ANODE' ? 255 - b : b;

    cppGenerator.addSetup(`rgb_pins_${rPin}_${gPin}_${bPin}`, `pinMode(${rPin}, OUTPUT);\n  pinMode(${gPin}, OUTPUT);\n  pinMode(${bPin}, OUTPUT);`);
    return `analogWrite(${rPin}, ${rVal});\nanalogWrite(${gPin}, ${gVal});\nanalogWrite(${bPin}, ${bVal});\n`;
  };

  // Kartın dahili RGB LED'i: Deneyap Kart / Mini'de ayrı LEDR-LEDG-LEDB pinleri (ortak anot, ters mantık),
  // Kart 1A, 1A v2, Kart v2, Kart G ve Mini v2'de adreslenebilir tek LED (RGBLED, rgbLedWrite).
  const ensureBuiltinRgb = () => {
    cppGenerator.addFunction(
      'dahiliRgbYaz',
      `void dahiliRgbYaz(int r, int g, int b) {
  r = constrain(r, 0, 255); g = constrain(g, 0, 255); b = constrain(b, 0, 255);
#if defined(LEDR) && defined(LEDG) && defined(LEDB)
  analogWrite(LEDR, 255 - r);
  analogWrite(LEDG, 255 - g);
  analogWrite(LEDB, 255 - b);
#elif defined(RGBLED)
  rgbLedWrite(RGBLED, r, g, b);
#else
#error "Bu kartta dahili RGB LED yok"
#endif
}`
    );
  };

  const RGB_NAMES: Record<string, [number, number, number]> = {
    kirmizi: [255, 0, 0], red: [255, 0, 0],
    yesil: [0, 255, 0], green: [0, 255, 0],
    mavi: [0, 0, 255], blue: [0, 0, 255],
    sari: [255, 255, 0], yellow: [255, 255, 0],
    turkuaz: [0, 255, 255], cyan: [0, 255, 255],
    mor: [255, 0, 255], magenta: [255, 0, 255], pembe: [255, 0, 255],
    turuncu: [255, 100, 0], orange: [255, 100, 0],
    beyaz: [255, 255, 255], white: [255, 255, 255],
    siyah: [0, 0, 0], black: [0, 0, 0], kapali: [0, 0, 0], off: [0, 0, 0]
  };

  // "#ff8800", "#f80", "255,128,0" veya renk adı ("kırmızı", "mavi"...) -> [r, g, b]; bilinmeyen -> beyaz
  const parseColorText = (text: string): [number, number, number] => {
    const t = String(text || '').trim();
    let m = t.match(/^#?([0-9a-fA-F]{6})$/);
    if (m) return [0, 2, 4].map((i) => parseInt(m![1].substring(i, i + 2), 16)) as [number, number, number];
    m = t.match(/^#?([0-9a-fA-F]{3})$/);
    if (m) return [0, 1, 2].map((i) => parseInt(m![1][i] + m![1][i], 16)) as [number, number, number];
    m = t.match(/^(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})$/);
    if (m) return [1, 2, 3].map((i) => Math.min(255, parseInt(m![i], 10))) as [number, number, number];
    const key = toCppIdentifier(t.toLowerCase(), '').replace(/_/g, '');
    return RGB_NAMES[key] || [255, 255, 255];
  };

  (cppGenerator as any).forBlock['deneyap_rgb_builtin_pwm'] = function (block: any) {
    const r = Number(block.getFieldValue('R')) || 0;
    const g = Number(block.getFieldValue('G')) || 0;
    const b = Number(block.getFieldValue('B')) || 0;
    ensureBuiltinRgb();
    return `dahiliRgbYaz(${r}, ${g}, ${b});\n`;
  };

  (cppGenerator as any).forBlock['deneyap_rgb_neopixel'] = function (block: any) {
    const [r, g, b] = parseColorText(block.getFieldValue('COLOR'));
    ensureBuiltinRgb();
    return `dahiliRgbYaz(${r}, ${g}, ${b});\n`;
  };

  // Harici 3 pinli RGB LED'ler: ID ile tanımlanır
  const ensureRgbPinWriter = () => {
    cppGenerator.addFunction(
      'rgbPinYaz',
      `void rgbPinYaz(const int pinler[3], bool ortakAnot, int r, int g, int b) {
  int d[3] = {constrain(r, 0, 255), constrain(g, 0, 255), constrain(b, 0, 255)};
  for (int i = 0; i < 3; i++) analogWrite(pinler[i], ortakAnot ? 255 - d[i] : d[i]);
}`
    );
  };

  const declareRgbId = (id: string, r: string, g: string, b: string, anode: boolean) => {
    const name = toCppIdentifier(id, 'rgb1');
    cppGenerator.addDeclaration(
      `rgb_id_${name}`,
      `const int rgb_${name}_pinler[3] = {${r}, ${g}, ${b}};\nconst bool rgb_${name}_anot = ${anode ? 'true' : 'false'};`
    );
    cppGenerator.addSetup(`rgb_id_${name}`, `for (int i = 0; i < 3; i++) pinMode(rgb_${name}_pinler[i], OUTPUT);`);
    return name;
  };

  // Tanımla bloğu olmadan kullanılan ID için varsayılan pinler (D0, D1, D4 / ortak katot)
  const ensureRgbId = (block: any, id: string) => {
    const def = block.workspace
      ?.getAllBlocks(false)
      .find((b: any) => b.type === 'deneyap_rgb_def_id' && b.isEnabled() && (b.getFieldValue('ID') || 'rgb1') === id);
    if (def) {
      return declareRgbId(id, def.getFieldValue('R'), def.getFieldValue('G'), def.getFieldValue('B'), def.getFieldValue('TYPE') === 'ANODE');
    }
    return declareRgbId(id, 'D0', 'D1', 'D4', false);
  };

  (cppGenerator as any).forBlock['deneyap_rgb_def_id'] = function (block: any) {
    const id = block.getFieldValue('ID') || 'rgb1';
    declareRgbId(id, block.getFieldValue('R'), block.getFieldValue('G'), block.getFieldValue('B'), block.getFieldValue('TYPE') === 'ANODE');
    return '';
  };

  (cppGenerator as any).forBlock['deneyap_rgb_set_id'] = function (block: any) {
    const id = block.getFieldValue('ID') || 'rgb1';
    const name = ensureRgbId(block, id);
    ensureRgbPinWriter();
    const r = Number(block.getFieldValue('R')) || 0;
    const g = Number(block.getFieldValue('G')) || 0;
    const b = Number(block.getFieldValue('B')) || 0;
    return `rgbPinYaz(rgb_${name}_pinler, rgb_${name}_anot, ${r}, ${g}, ${b});\n`;
  };

  (cppGenerator as any).forBlock['deneyap_rgb_pick_id'] = function (block: any) {
    const id = block.getFieldValue('ID') || 'rgb1';
    const name = ensureRgbId(block, id);
    ensureRgbPinWriter();
    const [r, g, b] = parseColorText(block.getFieldValue('COLOR'));
    return `rgbPinYaz(rgb_${name}_pinler, rgb_${name}_anot, ${r}, ${g}, ${b});\n`;
  };

  // Tek pinli adreslenebilir (WS2812) RGB LED
  (cppGenerator as any).forBlock['deneyap_rgb_simple_def'] = function (block: any) {
    const pin = block.getFieldValue('PIN');
    const [r, g, b] = parseColorText(block.getFieldValue('COLOR'));
    return `rgbLedWrite(${pin}, ${r}, ${g}, ${b});\n`;
  };

  (cppGenerator as any).forBlock['deneyap_rgb_show_values'] = function (block: any) {
    const r = cppGenerator.valueToCode(block, 'R', cppGenerator.ORDER_NONE) || '0';
    const g = cppGenerator.valueToCode(block, 'G', cppGenerator.ORDER_NONE) || '0';
    const b = cppGenerator.valueToCode(block, 'B', cppGenerator.ORDER_NONE) || '0';
    ensureBuiltinRgb();
    return `dahiliRgbYaz(${r}, ${g}, ${b});\n`;
  };

  (cppGenerator as any).forBlock['deneyap_rgb_color_field'] = function (block: any) {
    const color = block.getFieldValue('COLOR');
    return [toCppStringLiteral(String(color)), cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_rgb_builtin_set'] = (cppGenerator as any).forBlock['deneyap_rgb_show_values'];
  (cppGenerator as any).forBlock['deneyap_rgb_builtin_color'] = function (block: any) {
    const color = block.getFieldValue('COLOR');
    const map: Record<string, [number, number, number]> = {
      RED: [255, 0, 0], GREEN: [0, 255, 0], BLUE: [0, 0, 255], YELLOW: [255, 255, 0],
      CYAN: [0, 255, 255], MAGENTA: [255, 0, 255], WHITE: [255, 255, 255], OFF: [0, 0, 0]
    };
    const [r, g, b] = map[color] || [0, 0, 0];
    ensureBuiltinRgb();
    return `dahiliRgbYaz(${r}, ${g}, ${b});\n`;
  };

  // ==========================================
  // 18. Bluetooth
  // ==========================================

  (cppGenerator as any).forBlock['deneyap_bluetooth_begin'] = function (block: any) {
    const name = block.getFieldValue('NAME') || 'Deneyap_BT';
    cppGenerator.addInclude('bluetooth_serial', '#include <DeneyapBluetooth.h>');
    cppGenerator.addDeclaration('bt_serial_obj', 'DeneyapBluetooth SerialBT;');
    cppGenerator.addSetup('bt_begin', `SerialBT.begin(${toCppStringLiteral(name)});`);
    return `// Bluetooth başlatıldı: "${name}"\n`;
  };

  (cppGenerator as any).forBlock['deneyap_bluetooth_available'] = function () {
    cppGenerator.addInclude('bluetooth_serial', '#include <DeneyapBluetooth.h>');
    cppGenerator.addDeclaration('bt_serial_obj', 'DeneyapBluetooth SerialBT;');
    return ['(SerialBT.available() > 0)', cppGenerator.ORDER_RELATIONAL];
  };

  (cppGenerator as any).forBlock['deneyap_bluetooth_print_ext'] = function (block: any) {
    const text = cppGenerator.valueToCode(block, 'TEXT', cppGenerator.ORDER_NONE) || '""';
    const nl = block.getFieldValue('NEWLINE') === 'TRUE';
    cppGenerator.addInclude('bluetooth_serial', '#include <DeneyapBluetooth.h>');
    cppGenerator.addDeclaration('bt_serial_obj', 'DeneyapBluetooth SerialBT;');
    return nl ? `SerialBT.println(${text});\n` : `SerialBT.print(${text});\n`;
  };

  (cppGenerator as any).forBlock['deneyap_bluetooth_println'] = (cppGenerator as any).forBlock['deneyap_bluetooth_print_ext'];

  (cppGenerator as any).forBlock['deneyap_bluetooth_read_ext'] = function (block: any) {
    const type = block.getFieldValue('TYPE');
    cppGenerator.addInclude('bluetooth_serial', '#include <DeneyapBluetooth.h>');
    cppGenerator.addDeclaration('bt_serial_obj', 'DeneyapBluetooth SerialBT;');
    return [type === 'BYTE' ? 'SerialBT.read()' : 'SerialBT.readString()', cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_bluetooth_read'] = (cppGenerator as any).forBlock['deneyap_bluetooth_read_ext'];

  (cppGenerator as any).forBlock['deneyap_bluetooth_write_byte'] = function (block: any) {
    const byteVal = cppGenerator.valueToCode(block, 'BYTE', cppGenerator.ORDER_NONE) || '0';
    cppGenerator.addInclude('bluetooth_serial', '#include <DeneyapBluetooth.h>');
    cppGenerator.addDeclaration('bt_serial_obj', 'DeneyapBluetooth SerialBT;');
    return `SerialBT.write((uint8_t)(${byteVal}));\n`;
  };

  // ==========================================
  // 19. Kızılötesi
  // ==========================================

  // Alıcı: kod geldiğinde decode + resume yapılır, son kod saklanır
  const ensureIrRecv = (pin: string) => {
    cppGenerator.addInclude('ir_recv_h', '#include <IRrecv.h>\n#include <IRutils.h>');
    cppGenerator.addDeclaration(
      `irrecv_${pin}`,
      `IRrecv irrecv_${pin}(${pin});\ndecode_results ir_results_${pin};\nuint64_t irSonKod_${pin} = 0;\nbool irKodGeldi_${pin}() {\n  if (irrecv_${pin}.decode(&ir_results_${pin})) {\n    irSonKod_${pin} = ir_results_${pin}.value;\n    irrecv_${pin}.resume();\n    return true;\n  }\n  return false;\n}`
    );
    cppGenerator.addSetup(`ir_begin_${pin}`, `irrecv_${pin}.enableIRIn();`);
  };

  (cppGenerator as any).forBlock['deneyap_ir_recv_init'] = function (block: any) {
    const pin = block.getFieldValue('PIN');
    ensureIrRecv(pin);
    return `// IR Alıcı ${pin} başlatıldı\n`;
  };

  (cppGenerator as any).forBlock['deneyap_ir_available'] = function (block: any) {
    const pin = block.getFieldValue('PIN');
    ensureIrRecv(pin);
    return [`irKodGeldi_${pin}()`, cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_ir_read_code'] = function (block: any) {
    const pin = block.getFieldValue('PIN');
    ensureIrRecv(pin);
    return [`uint64ToString(irSonKod_${pin}, 16)`, cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_ir_send'] = function (block: any) {
    const pin = block.getFieldValue('PIN');
    const proto = block.getFieldValue('PROTO');
    const raw = String(block.getFieldValue('CODE') || '0').trim();
    const code = /^(0x[0-9a-fA-F]+|[0-9]+)$/.test(raw) ? raw : '0';
    cppGenerator.addInclude('ir_send_h', '#include <IRsend.h>');
    cppGenerator.addDeclaration(`irsend_${pin}`, `IRsend irsend_${pin}(${pin});`);
    cppGenerator.addSetup(`irsend_begin_${pin}`, `irsend_${pin}.begin();`);
    const fn = proto === 'SONY' ? 'sendSony' : proto === 'RC5' ? 'sendRC5' : 'sendNEC';
    return `irsend_${pin}.${fn}(${code}ULL);\n`;
  };

  // ==========================================
  // 20. RFID
  // ==========================================

  (cppGenerator as any).forBlock['deneyap_rfid_init'] = function (block: any) {
    const sda = block.getFieldValue('SDA');
    const rst = block.getFieldValue('RST');
    cppGenerator.addInclude('spi_h', '#include <SPI.h>');
    cppGenerator.addInclude('mfrc522_h', '#include <MFRC522.h>');
    cppGenerator.addDeclaration('rfid_obj', `MFRC522 rfid(${sda}, ${rst});`);
    cppGenerator.addSetup('spi_begin', 'SPI.begin();');
    cppGenerator.addSetup('rfid_init', 'rfid.PCD_Init();');
    return `// RFID Okuyucu (${sda}, ${rst}) başlatıldı\n`;
  };

  // Kart okunduğunda UID bir kez okunup saklanır; "UID oku" ve "UID eşit mi" blokları bu değeri kullanır
  // (eski sürümde her UID bloğu kartı yeniden okuyup PICC_HaltA ile durduruyordu, ikinci okuma boş dönüyordu).
  const ensureRfidHelpers = () => {
    cppGenerator.addFunction(
      'rfid_helpers',
      `String rfidSonUID = "";
bool rfidKartVarMi() {
  if (!rfid.PICC_IsNewCardPresent() || !rfid.PICC_ReadCardSerial()) return false;
  rfidSonUID = "";
  for (byte i = 0; i < rfid.uid.size; i++) {
    if (rfid.uid.uidByte[i] < 0x10) rfidSonUID += "0";
    rfidSonUID += String(rfid.uid.uidByte[i], HEX);
  }
  rfidSonUID.toUpperCase();
  rfid.PICC_HaltA();
  rfid.PCD_StopCrypto1();
  return true;
}`
    );
  };

  (cppGenerator as any).forBlock['deneyap_rfid_card_present'] = function () {
    ensureRfidHelpers();
    return ['rfidKartVarMi()', cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_rfid_read_uid'] = function () {
    ensureRfidHelpers();
    return ['rfidSonUID', cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_rfid_uid_equals'] = function (block: any) {
    const uid = String(block.getFieldValue('UID') || '').replace(/[\s:-]+/g, '').toUpperCase();
    ensureRfidHelpers();
    return [`(rfidSonUID == ${toCppStringLiteral(uid)})`, cppGenerator.ORDER_EQUALITY];
  };

  // ==========================================
  // 21. Tuş Takımı
  // ==========================================

  (cppGenerator as any).forBlock['deneyap_keypad_3x4_init'] = function (block: any) {
    const r1 = block.getFieldValue('R1'), r2 = block.getFieldValue('R2'), r3 = block.getFieldValue('R3'), r4 = block.getFieldValue('R4');
    const c1 = block.getFieldValue('C1'), c2 = block.getFieldValue('C2'), c3 = block.getFieldValue('C3');
    cppGenerator.addInclude('keypad_h', '#include <Keypad.h>');
    // Projede tek tuş takımı nesnesi olur (aynı anahtar: son tanım geçerli)
    cppGenerator.addDeclaration('keypad_obj', `const byte ROWS_3x4 = 4; const byte COLS_3x4 = 3;
char keys_3x4[ROWS_3x4][COLS_3x4] = { {'1','2','3'}, {'4','5','6'}, {'7','8','9'}, {'*','0','#'} };
byte rowPins_3x4[ROWS_3x4] = {${r1}, ${r2}, ${r3}, ${r4}};
byte colPins_3x4[COLS_3x4] = {${c1}, ${c2}, ${c3}};
Keypad customKeypad = Keypad(makeKeymap(keys_3x4), rowPins_3x4, colPins_3x4, ROWS_3x4, COLS_3x4);`);
    return `// 3x4 Tuş Takımı başlatıldı\n`;
  };

  (cppGenerator as any).forBlock['deneyap_keypad_4x4_init'] = function (block: any) {
    const r1 = block.getFieldValue('R1'), r2 = block.getFieldValue('R2'), r3 = block.getFieldValue('R3'), r4 = block.getFieldValue('R4');
    const c1 = block.getFieldValue('C1'), c2 = block.getFieldValue('C2'), c3 = block.getFieldValue('C3'), c4 = block.getFieldValue('C4');
    cppGenerator.addInclude('keypad_h', '#include <Keypad.h>');
    cppGenerator.addDeclaration('keypad_obj', `const byte ROWS_4x4 = 4; const byte COLS_4x4 = 4;
char keys_4x4[ROWS_4x4][COLS_4x4] = { {'1','2','3','A'}, {'4','5','6','B'}, {'7','8','9','C'}, {'*','0','#','D'} };
byte rowPins_4x4[ROWS_4x4] = {${r1}, ${r2}, ${r3}, ${r4}};
byte colPins_4x4[COLS_4x4] = {${c1}, ${c2}, ${c3}, ${c4}};
Keypad customKeypad = Keypad(makeKeymap(keys_4x4), rowPins_4x4, colPins_4x4, ROWS_4x4, COLS_4x4);`);
    return `// 4x4 Tuş Takımı başlatıldı\n`;
  };

  // "Tuşa basıldı mı?" ve "Basılan tuş" blokları birlikte kullanıldığında tuş kaybolmasın diye
  // son basılan tuş bir değişkende saklanır (getKey() her çağrıda tuşu tüketir).
  const ensureKeypadHelpers = () => {
    cppGenerator.addDeclaration('keypad_last', 'char sonTus = NO_KEY;');
    cppGenerator.addFunction('tusBasildiMi', `bool tusBasildiMi() {
  char k = customKeypad.getKey();
  if (k != NO_KEY) sonTus = k;
  return sonTus != NO_KEY;
}`);
    cppGenerator.addFunction('tusOku', `String tusOku() {
  char k = customKeypad.getKey();
  if (k != NO_KEY) sonTus = k;
  String s = (sonTus == NO_KEY) ? String("") : String(sonTus);
  sonTus = NO_KEY;
  return s;
}`);
  };

  (cppGenerator as any).forBlock['deneyap_keypad_get_key'] = function () {
    ensureKeypadHelpers();
    return ['tusOku()', cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_keypad_is_pressed'] = function () {
    ensureKeypadHelpers();
    return ['tusBasildiMi()', cppGenerator.ORDER_ATOMIC];
  };

  // ==========================================
  // 22. SD Kart
  // ==========================================

  (cppGenerator as any).forBlock['deneyap_sd_init'] = function (block: any) {
    const cs = block.getFieldValue('CS');
    cppGenerator.addInclude('sd_h', '#include <SD.h>\n#include <SPI.h>');
    cppGenerator.addSetup('sd_init', `SD.begin(${cs});`);
    return `// SD Kart (${cs}) başlatıldı\n`;
  };

  (cppGenerator as any).forBlock['deneyap_sd_write'] = function (block: any) {
    const file = block.getFieldValue('FILE');
    const text = cppGenerator.valueToCode(block, 'TEXT', cppGenerator.ORDER_NONE) || '""';
    const nl = block.getFieldValue('NEWLINE') === 'TRUE';
    return `{ File f = SD.open(${toCppStringLiteral(file)}, FILE_APPEND); if (f) { f.${nl ? 'println' : 'print'}(${text}); f.close(); } }\n`;
  };

  (cppGenerator as any).forBlock['deneyap_sd_read'] = function (block: any) {
    const file = block.getFieldValue('FILE');
    return [`(SD.open(${toCppStringLiteral(file)}).readString())`, cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_sd_exists'] = function (block: any) {
    const file = block.getFieldValue('FILE');
    return [`SD.exists(${toCppStringLiteral(file)})`, cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_sd_remove'] = function (block: any) {
    const file = block.getFieldValue('FILE');
    return `SD.remove(${toCppStringLiteral(file)});\n`;
  };

  // ==========================================
  // 23. ☁ Nesnelerin İnterneti
  // ==========================================

  // WiFi ve MQTT (EPNİ Ortaokul 8. Bölüm: Adafruit IO, Lise 10. Bölüm: Wi-Fi)
  const ensureWifi = () => {
    cppGenerator.addInclude('wifi_h', '#include <WiFi.h>');
  };

  (cppGenerator as any).forBlock['deneyap_wifi_connect'] = function (block: any) {
    const ssid = toCppStringLiteral(block.getFieldValue('SSID'));
    const pass = toCppStringLiteral(block.getFieldValue('PASS'));
    ensureWifi();
    cppGenerator.addFunction('wifiBaglan', `void wifiBaglan(const char* ssid, const char* sifre) {
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, sifre);
  unsigned long baslangic = millis();
  // En fazla 15 sn bağlantı beklenir; program bağlantı olmadan da çalışmaya devam eder
  while (WiFi.status() != WL_CONNECTED && millis() - baslangic < 15000) {
    delay(250);
  }
}`);
    return `wifiBaglan(${ssid}, ${pass});\n`;
  };

  (cppGenerator as any).forBlock['deneyap_wifi_status'] = function () {
    ensureWifi();
    return ['(WiFi.status() == WL_CONNECTED)', cppGenerator.ORDER_EQUALITY];
  };

  (cppGenerator as any).forBlock['deneyap_wifi_ip'] = function () {
    ensureWifi();
    return ['WiFi.localIP().toString()', cppGenerator.ORDER_ATOMIC];
  };

  const ensureHttp = () => {
    ensureWifi();
    cppGenerator.addInclude('http_h', '#include <HTTPClient.h>');
    cppGenerator.addDeclaration(
      'http_get_fn',
      'String httpSonYanit = "";\nint httpGet(String url) {\n  if (WiFi.status() != WL_CONNECTED) return -1;\n  HTTPClient http;\n  http.begin(url);\n  int kod = http.GET();\n  httpSonYanit = kod > 0 ? http.getString() : "";\n  http.end();\n  return kod;\n}'
    );
  };

  (cppGenerator as any).forBlock['deneyap_http_get'] = function (block: any) {
    ensureHttp();
    const url = cppGenerator.valueToCode(block, 'URL', cppGenerator.ORDER_NONE) || '""';
    return [`httpGet(String(${url}))`, cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_http_response'] = function () {
    ensureHttp();
    return ['httpSonYanit', cppGenerator.ORDER_ATOMIC];
  };

  const ensureMqtt = () => {
    ensureWifi();
    cppGenerator.addInclude('mqtt_h', '#include <PubSubClient.h>\n#include <WiFiClient.h>');
    cppGenerator.addDeclaration(
      'mqtt_client',
      'WiFiClient espClient;\nPubSubClient mqttClient(espClient);\nString mqttLastMessage = "";\nString mqttIstemci = "DeneyapClient";\nString mqttKullanici = "";\nString mqttSifre = "";'
    );
    cppGenerator.addFunction('mqttCallback', `void mqttCallback(char* konu, byte* veri, unsigned int uzunluk) {
  mqttLastMessage = "";
  for (unsigned int i = 0; i < uzunluk; i++) mqttLastMessage += (char)veri[i];
}`);
    cppGenerator.addFunction('mqttBaglantiKontrol', `bool mqttBaglantiKontrol() {
  if (mqttClient.connected()) return true;
  if (WiFi.status() != WL_CONNECTED) return false;
  if (mqttKullanici.length() > 0) {
    return mqttClient.connect(mqttIstemci.c_str(), mqttKullanici.c_str(), mqttSifre.c_str());
  }
  return mqttClient.connect(mqttIstemci.c_str());
}`);
  };

  (cppGenerator as any).forBlock['deneyap_mqtt_connect'] = function (block: any) {
    const server = toCppStringLiteral(block.getFieldValue('SERVER') || 'broker.hivemq.com');
    const port = Number(block.getFieldValue('PORT')) || 1883;
    const client = toCppStringLiteral(block.getFieldValue('CLIENT_ID') || 'DeneyapClient');
    const user = toCppStringLiteral(block.getFieldValue('USER') || '');
    const pass = toCppStringLiteral(block.getFieldValue('PASS') || '');
    ensureMqtt();
    return `mqttIstemci = ${client};\nmqttKullanici = ${user};\nmqttSifre = ${pass};\nmqttClient.setServer(${server}, ${port});\nmqttClient.setCallback(mqttCallback);\nmqttBaglantiKontrol();\n`;
  };

  (cppGenerator as any).forBlock['deneyap_mqtt_subscribe'] = function (block: any) {
    const topic = toCppStringLiteral(block.getFieldValue('TOPIC'));
    ensureMqtt();
    return `if (mqttBaglantiKontrol()) mqttClient.subscribe(${topic});\n`;
  };

  (cppGenerator as any).forBlock['deneyap_mqtt_publish'] = function (block: any) {
    const topic = toCppStringLiteral(block.getFieldValue('TOPIC'));
    const msg = cppGenerator.valueToCode(block, 'MSG', cppGenerator.ORDER_NONE) || '""';
    ensureMqtt();
    return `if (mqttBaglantiKontrol()) mqttClient.publish(${topic}, String(${msg}).c_str());\n`;
  };

  (cppGenerator as any).forBlock['deneyap_mqtt_loop'] = function () {
    ensureMqtt();
    return `mqttBaglantiKontrol();\nmqttClient.loop();\n`;
  };

  (cppGenerator as any).forBlock['deneyap_mqtt_message'] = function () {
    ensureMqtt();
    return ['mqttLastMessage', cppGenerator.ORDER_ATOMIC];
  };

  // ==========================================
  // 24. ☪ Deneyap LED Matris (Deneyap 5x7 LED Matris, I2C 0x0A)
  // ==========================================
  // Modül çoklamalı (multiplex) çalışır: drawLedMatrix() çağrıldığı süre boyunca görüntü
  // tazelenir. Bloklar bir görüntü tamponunu (35 piksel) günceller ve tamponu çizer.
  const MATRIX_ICONS: Record<string, string[]> = {
    HEART: ['01010', '11111', '11111', '11111', '01110', '00100', '00000'],
    SMILE: ['00000', '01010', '00000', '00100', '10001', '01110', '00000'],
    SAD: ['00000', '01010', '00000', '00100', '01110', '10001', '00000'],
    ARROW_UP: ['00100', '01110', '10101', '00100', '00100', '00100', '00100'],
    ARROW_DOWN: ['00100', '00100', '00100', '00100', '10101', '01110', '00100'],
    STAR: ['00100', '00100', '11111', '01110', '01010', '10001', '00000'],
    CHECK: ['00000', '00001', '00010', '10100', '01000', '00000', '00000']
  };

  const ensureMatrix = (addr = '0x0A') => {
    cppGenerator.addInclude('deneyap_matrix_h', '#include <Deneyap_5x7LedEkran.h>');
    cppGenerator.addDeclaration('deneyap_matrix', 'DotMatrix ledMatris;\nbyte ledMatrisBuf[35] = {0};');
    cppGenerator.addSetup('deneyap_matrix_begin', `ledMatris.begin(${addr});`);
    cppGenerator.addFunction('ledMatrisCiz', `void ledMatrisCiz() {
  ledMatris.drawLedMatrix(ledMatrisBuf, 20);
}`);
  };

  const rowsToCpp = (rows: string[]) => {
    const bits: string[] = [];
    for (let r = 0; r < 7; r++) {
      const row = (rows[r] || '').padEnd(5, '0').slice(0, 5);
      for (const ch of row) bits.push(ch === '1' ? '1' : '0');
    }
    return bits.join(', ');
  };

  (cppGenerator as any).forBlock['deneyap_matrix_init'] = function (block: any) {
    const addr = block.getFieldValue('ADDR') || '0x0A';
    ensureMatrix(addr);
    return `// Deneyap LED Matris (${addr}) başlatıldı\n`;
  };

  (cppGenerator as any).forBlock['deneyap_matrix_pattern'] = function (block: any) {
    const pattern = String(block.getFieldValue('PATTERN') || '');
    ensureMatrix();
    const rows = pattern
      .split(/[,\s]+/)
      .filter(Boolean)
      .map((p) => p.replace(/^0b/i, '').replace(/[^01]/g, ''));
    return `{\n  const byte desen[35] = {${rowsToCpp(rows)}};\n  memcpy(ledMatrisBuf, desen, 35);\n}\nledMatrisCiz();\n`;
  };

  (cppGenerator as any).forBlock['deneyap_matrix_icon'] = function (block: any) {
    const icon = block.getFieldValue('ICON');
    ensureMatrix();
    const rows = MATRIX_ICONS[icon] || MATRIX_ICONS.HEART;
    return `{\n  const byte ikon[35] = {${rowsToCpp(rows)}};\n  memcpy(ledMatrisBuf, ikon, 35);\n}\nledMatrisCiz();\n`;
  };

  (cppGenerator as any).forBlock['deneyap_matrix_pixel'] = function (block: any) {
    const x = Number(block.getFieldValue('X')) || 0;
    const y = Number(block.getFieldValue('Y')) || 0;
    const state = block.getFieldValue('STATE') === '0' ? 0 : 1;
    ensureMatrix();
    return `ledMatrisBuf[${y} * 5 + ${x}] = ${state};\nledMatrisCiz();\n`;
  };

  (cppGenerator as any).forBlock['deneyap_matrix_row'] = function (block: any) {
    const row = Number(block.getFieldValue('ROW')) || 0;
    const val = String(block.getFieldValue('VAL') || '0b00000').replace(/^0b/i, '').replace(/[^01]/g, '').padStart(5, '0').slice(-5);
    ensureMatrix();
    const sets = [...val].map((b, i) => `ledMatrisBuf[${row * 5 + i}] = ${b};`).join(' ');
    return `${sets}\nledMatrisCiz();\n`;
  };

  (cppGenerator as any).forBlock['deneyap_matrix_col'] = function (block: any) {
    const col = Number(block.getFieldValue('COL')) || 0;
    const val = String(block.getFieldValue('VAL') || '0b0000000').replace(/^0b/i, '').replace(/[^01]/g, '').padStart(7, '0').slice(-7);
    ensureMatrix();
    const sets = [...val].map((b, i) => `ledMatrisBuf[${i * 5 + col}] = ${b};`).join(' ');
    return `${sets}\nledMatrisCiz();\n`;
  };

  (cppGenerator as any).forBlock['deneyap_matrix_clear'] = function () {
    ensureMatrix();
    return `memset(ledMatrisBuf, 0, sizeof(ledMatrisBuf));\nledMatris.resetDotRows();\n`;
  };

  (cppGenerator as any).forBlock['deneyap_matrix_brightness'] = function (block: any) {
    const bright = block.getFieldValue('BRIGHT');
    ensureMatrix();
    // Deneyap 5x7 LED Matris kütüphanesi parlaklık ayarı sunmaz
    return `// LED Matris parlaklık (${bright}) bu modülde desteklenmiyor\n`;
  };

  // ==========================================
  // 25. ☪ Deneyap OLED Ekran (SSD1306 128x64, Adafruit SSD1306 kütüphanesi)
  // ==========================================

  const ensureOled = (addr = '0x3C') => {
    cppGenerator.addInclude('wire_h', '#include <Wire.h>');
    cppGenerator.addInclude('oled_h', '#include <Adafruit_GFX.h>\n#include <Adafruit_SSD1306.h>');
    cppGenerator.addDeclaration('oled_obj', `Adafruit_SSD1306 display(128, 64, &Wire, -1);`);
    cppGenerator.addSetup('oled_begin', `display.begin(SSD1306_SWITCHCAPVCC, ${addr});\n  display.clearDisplay();\n  display.setTextColor(SSD1306_WHITE);`);
  };

  (cppGenerator as any).forBlock['deneyap_oled_init'] = function (block: any) {
    const addr = block.getFieldValue('ADDR') || '0x3C';
    ensureOled(addr);
    return `// OLED Ekran (${addr}) başlatıldı\n`;
  };

  (cppGenerator as any).forBlock['deneyap_oled_print_text'] = function (block: any) {
    const x = block.getFieldValue('X');
    const y = block.getFieldValue('Y');
    const size = block.getFieldValue('SIZE');
    const text = cppGenerator.valueToCode(block, 'TEXT', cppGenerator.ORDER_NONE) || '""';
    ensureOled();
    return `display.setTextSize(${size});\ndisplay.setCursor(${x}, ${y});\ndisplay.print(${text});\n`;
  };

  (cppGenerator as any).forBlock['deneyap_oled_print_num'] = function (block: any) {
    const x = block.getFieldValue('X');
    const y = block.getFieldValue('Y');
    const size = block.getFieldValue('SIZE');
    const val = cppGenerator.valueToCode(block, 'VAL', cppGenerator.ORDER_NONE) || '0';
    ensureOled();
    return `display.setTextSize(${size});\ndisplay.setCursor(${x}, ${y});\ndisplay.print(${val});\n`;
  };

  (cppGenerator as any).forBlock['deneyap_oled_clear'] = function () {
    ensureOled();
    return `display.clearDisplay();\n`;
  };

  (cppGenerator as any).forBlock['deneyap_oled_show'] = function () {
    ensureOled();
    return `display.display();\n`;
  };

  (cppGenerator as any).forBlock['deneyap_oled_draw_line'] = function (block: any) {
    const x1 = block.getFieldValue('X1'), y1 = block.getFieldValue('Y1');
    const x2 = block.getFieldValue('X2'), y2 = block.getFieldValue('Y2');
    ensureOled();
    return `display.drawLine(${x1}, ${y1}, ${x2}, ${y2}, SSD1306_WHITE);\n`;
  };

  (cppGenerator as any).forBlock['deneyap_oled_draw_rect'] = function (block: any) {
    const x = block.getFieldValue('X'), y = block.getFieldValue('Y');
    const w = block.getFieldValue('W'), h = block.getFieldValue('H');
    const fill = block.getFieldValue('FILL') === 'FILLED';
    ensureOled();
    return fill ? `display.fillRect(${x}, ${y}, ${w}, ${h}, SSD1306_WHITE);\n` : `display.drawRect(${x}, ${y}, ${w}, ${h}, SSD1306_WHITE);\n`;
  };

  (cppGenerator as any).forBlock['deneyap_oled_draw_circle'] = function (block: any) {
    const x = block.getFieldValue('X'), y = block.getFieldValue('Y');
    const r = block.getFieldValue('R');
    const fill = block.getFieldValue('FILL') === 'FILLED';
    ensureOled();
    return fill ? `display.fillCircle(${x}, ${y}, ${r}, SSD1306_WHITE);\n` : `display.drawCircle(${x}, ${y}, ${r}, SSD1306_WHITE);\n`;
  };

  (cppGenerator as any).forBlock['deneyap_oled_scroll'] = function (block: any) {
    const dir = block.getFieldValue('DIR');
    ensureOled();
    if (dir === 'RIGHT') return `display.startscrollright(0x00, 0x0F);\n`;
    if (dir === 'LEFT') return `display.startscrollleft(0x00, 0x0F);\n`;
    if (dir === 'DIAG_RIGHT') return `display.startscrolldiagright(0x00, 0x0F);\n`;
    if (dir === 'DIAG_LEFT') return `display.startscrolldiagleft(0x00, 0x0F);\n`;
    return `display.stopscroll();\n`;
  };

  // ==========================================
  // 26 & 27. ☪ Deneyap Algılayıcılar (I2C modüller)
  // ==========================================
  // Her modül resmi Deneyap Arduino kütüphanesi ve varsayılan I2C adresiyle kullanılır.
  // Kütüphaneler offline toolchain'de toolchain/user/libraries altında kuruludur.

  /** Bir Deneyap I2C modülünü (include + nesne + begin) bir kez tanımlar. */
  const useModule = (key: string, header: string, decl: string, setup: string) => {
    cppGenerator.addInclude('wire_h', '#include <Wire.h>');
    cppGenerator.addInclude(`${key}_h`, `#include <${header}>`);
    cppGenerator.addDeclaration(`${key}_obj`, decl);
    if (setup) cppGenerator.addSetup(`${key}_begin`, setup);
  };

  // Basınç Ölçer (Deneyap Basınç Ölçer - MS5637, 0x76)
  const ensureBaro = (addr = '0x76') =>
    useModule('deneyap_baro', 'Deneyap_BasincOlcer.h', 'AtmosphericPressure Barometre;', `Barometre.begin(${addr});`);

  (cppGenerator as any).forBlock['deneyap_i2c_barometer_init'] = function (block: any) {
    const addr = block.getFieldValue('ADDR') || '0x76';
    ensureBaro(addr);
    return `// Deneyap Basınç Ölçer (${addr}) başlatıldı\n`;
  };

  (cppGenerator as any).forBlock['deneyap_i2c_barometer_temp'] = function () {
    ensureBaro();
    return ['Barometre.getTemp()', cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_i2c_barometer_pressure'] = function () {
    ensureBaro();
    return ['Barometre.getPressure()', cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_i2c_barometer_altitude'] = function () {
    ensureBaro();
    // Uluslararası standart atmosfer formülü (deniz seviyesi 1013.25 hPa)
    return ['(44330.0 * (1.0 - pow(Barometre.getPressure() / 1013.25, 0.1903)))', cppGenerator.ORDER_ATOMIC];
  };

  // Sıcaklık Nem Basınç Ölçer (SHT4x 0x44 + Basınç Ölçer 0x76)
  const ensureSht4x = () => {
    useModule('deneyap_sht4x', 'Deneyap_SicaklikNemBasincOlcer.h', 'SHT4x SicaklikNem;', 'SicaklikNem.begin(0x44);');
    cppGenerator.addFunction('readSht4x', `float readSht4x(bool nem) {
  SicaklikNem.measure();
  return nem ? SicaklikNem.RHtoPercent() : SicaklikNem.TtoDegC();
}`);
  };

  (cppGenerator as any).forBlock['deneyap_i2c_bme280_init'] = function (block: any) {
    const addr = block.getFieldValue('ADDR') || '0x76';
    ensureSht4x();
    ensureBaro(addr);
    return `// Deneyap Sıcaklık Nem Basınç Ölçer başlatıldı\n`;
  };

  (cppGenerator as any).forBlock['deneyap_i2c_bme280_temp'] = function () {
    ensureSht4x();
    return ['readSht4x(false)', cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_i2c_bme280_humidity'] = function () {
    ensureSht4x();
    return ['readSht4x(true)', cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_i2c_bme280_pressure'] = function () {
    ensureBaro();
    return ['Barometre.getPressure()', cppGenerator.ORDER_ATOMIC];
  };

  // Pusula (Deneyap 9-Eksen manyetometre, 0x60)
  (cppGenerator as any).forBlock['deneyap_i2c_compass_init'] = function () {
    ensureMagnetometer();
    return `// Deneyap Pusula (manyetometre) başlatıldı\n`;
  };

  (cppGenerator as any).forBlock['deneyap_i2c_compass_read'] = function (block: any) {
    const axis = block.getFieldValue('AXIS') || 'X';
    ensureMagnetometer();
    return [`readMagnetic('${axis}')`, cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_i2c_compass_angle'] = function () {
    ensureMagnetometer();
    return [`readMagnetic('A')`, cppGenerator.ORDER_ATOMIC];
  };

  // 6 Eksen Ataletsel Ölçüm Birimi (LSM6DSM modülü, 0x6B)
  const ensureImu6 = () =>
    useModule('deneyap_imu6', 'Deneyap_6EksenAtaletselOlcumBirimi.h', 'LSM6DSM IMU6;', 'IMU6.begin(0x6B);');

  (cppGenerator as any).forBlock['deneyap_i2c_imu6_init'] = function () {
    ensureImu6();
    return `// Deneyap 6-Eksen Ataletsel başlatıldı\n`;
  };

  (cppGenerator as any).forBlock['deneyap_i2c_imu6_accel'] = function (block: any) {
    const axis = block.getFieldValue('AXIS') || 'X';
    ensureImu6();
    return [`IMU6.readFloatAccel${axis}()`, cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_i2c_imu6_gyro'] = function (block: any) {
    const axis = block.getFieldValue('AXIS') || 'X';
    ensureImu6();
    return [`IMU6.readFloatGyro${axis}()`, cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_i2c_imu6_temp'] = function () {
    ensureImu6();
    return ['IMU6.readTempC()', cppGenerator.ORDER_ATOMIC];
  };

  // Hareket, Işık, Renk Algılayıcı ve Mesafe Ölçer (APDS9960, 0x39)
  const ensureApds = () => {
    useModule(
      'deneyap_apds',
      'Deneyap_HareketIsikRenkAlgilayiciMesafeOlcer.h',
      'APDS9960 JestRenk;',
      'JestRenk.begin(0x39);\n  JestRenk.enableProximity(true);\n  JestRenk.enableGesture(true);\n  JestRenk.enableColor(true);'
    );
    cppGenerator.addFunction('readApdsGesture', `String readApdsGesture() {
  uint8_t g = JestRenk.readGesture();
  if (g == APDS9960_UP) return "YUKARI";
  if (g == APDS9960_DOWN) return "ASAGI";
  if (g == APDS9960_LEFT) return "SOL";
  if (g == APDS9960_RIGHT) return "SAG";
  return "";
}`);
    cppGenerator.addFunction('readApdsColor', `uint16_t readApdsColor(char ch) {
  uint16_t r = 0, g = 0, b = 0, c = 0;
  JestRenk.getColorData(&r, &g, &b, &c);
  if (ch == 'R') return r;
  if (ch == 'G') return g;
  if (ch == 'B') return b;
  return c;
}`);
  };

  (cppGenerator as any).forBlock['deneyap_i2c_apds9960_init'] = function () {
    ensureApds();
    return `// Deneyap Hareket/Işık/Renk/Mesafe algılayıcı başlatıldı\n`;
  };

  (cppGenerator as any).forBlock['deneyap_i2c_apds9960_gesture'] = function () {
    ensureApds();
    return ['readApdsGesture()', cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_i2c_apds9960_color'] = function (block: any) {
    const ch = block.getFieldValue('CHANNEL') || 'R';
    ensureApds();
    return [`readApdsColor('${ch}')`, cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_i2c_apds9960_proximity'] = function () {
    ensureApds();
    return ['JestRenk.readProximity()', cppGenerator.ORDER_ATOMIC];
  };

  // Sıcaklık Nem Ölçer (SHTC3, 0x70)
  const ensureTempHum = () => {
    useModule('deneyap_temphum', 'Deneyap_SicaklikNemOlcer.h', 'TempHum SicaklikNemOlcer;', 'SicaklikNemOlcer.begin(0x70);');
  };

  (cppGenerator as any).forBlock['deneyap_i2c_dht_init'] = function () {
    ensureTempHum();
    return `// Deneyap Sıcaklık Nem Ölçer başlatıldı\n`;
  };

  (cppGenerator as any).forBlock['deneyap_i2c_dht_temp'] = function () {
    ensureTempHum();
    return ['SicaklikNemOlcer.getTempValue()', cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_i2c_dht_humidity'] = function () {
    ensureTempHum();
    return ['SicaklikNemOlcer.getHumValue()', cppGenerator.ORDER_ATOMIC];
  };

  // Derinlik Ölçer (ToF, 0x29) - Lazer mesafe blokları da bu modülü kullanır
  const ensureTof = () =>
    useModule('deneyap_tof', 'Deneyap_DerinlikOlcer.h', 'TofRangeFinder MesafeOlcer;', 'MesafeOlcer.begin(0x29);');

  (cppGenerator as any).forBlock['deneyap_i2c_depth_init'] = function () {
    ensureTof();
    return `// Deneyap Derinlik Ölçer başlatıldı\n`;
  };

  (cppGenerator as any).forBlock['deneyap_i2c_depth_read'] = function () {
    ensureTof();
    // Kütüphane mm döndürür; blok cm gösterir
    return ['(MesafeOlcer.ReadDistance() / 10.0)', cppGenerator.ORDER_ATOMIC];
  };

  // Duman Dedektörü (0x20)
  const ensureSmoke = () =>
    useModule('deneyap_smoke', 'Deneyap_DumanDedektoru.h', 'SmokeDetector DumanSensor;', 'DumanSensor.begin(0x20);');

  (cppGenerator as any).forBlock['deneyap_i2c_smoke_init'] = function () {
    ensureSmoke();
    return `// Deneyap Duman Dedektörü başlatıldı\n`;
  };

  (cppGenerator as any).forBlock['deneyap_i2c_smoke_val'] = function () {
    ensureSmoke();
    return ['DumanSensor.ReadSmokeAnalog()', cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_i2c_smoke_detected'] = function () {
    ensureSmoke();
    return ['DumanSensor.ReadSmokeDigital()', cppGenerator.ORDER_ATOMIC];
  };

  // Kumanda Kolu (Joystick, 0x1A)
  const ensureJoystick = () =>
    useModule('deneyap_joystick', 'Deneyap_KumandaKolu.h', 'Joystick KumandaKolu;', 'KumandaKolu.begin(0x1A);');

  (cppGenerator as any).forBlock['deneyap_i2c_joystick_init'] = function () {
    ensureJoystick();
    return `// Deneyap Kumanda Kolu başlatıldı\n`;
  };

  (cppGenerator as any).forBlock['deneyap_i2c_joystick_axis'] = function (block: any) {
    const axis = block.getFieldValue('AXIS') === 'Y' ? 'y' : 'x';
    ensureJoystick();
    return [`KumandaKolu.${axis}Read()`, cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_i2c_joystick_button'] = function () {
    ensureJoystick();
    return ['KumandaKolu.swRead()', cppGenerator.ORDER_ATOMIC];
  };

  // Çift Kanallı Çizgi Algılayıcı (0x07)
  const ensureLine = () =>
    useModule('deneyap_line', 'Deneyap_CiftKanalliCizgiAlgilama.h', 'LineFollower2Channel CizgiSensor;', 'CizgiSensor.begin(0x07);');

  (cppGenerator as any).forBlock['deneyap_i2c_line_init'] = function () {
    ensureLine();
    return `// Deneyap Çizgi Algılayıcı başlatıldı\n`;
  };

  (cppGenerator as any).forBlock['deneyap_i2c_line_read'] = function (block: any) {
    const ch = block.getFieldValue('SIDE') === 'RIGHT' ? 2 : 1;
    ensureLine();
    return [`CizgiSensor.ReadLineFollowerAnalog${ch}()`, cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_i2c_line_status'] = function (block: any) {
    const black = block.getFieldValue('COLOR') !== 'WHITE';
    ensureLine();
    // Dijital çıkış siyah zeminde 1 verir
    const expr = `(CizgiSensor.ReadLineFollowerDigital1() || CizgiSensor.ReadLineFollowerDigital2())`;
    return [black ? expr : `(!${expr})`, cppGenerator.ORDER_UNARY_PREFIX];
  };

  // Lazer Mesafe (ToF) ve Ortam Işığı (Mesafe Ölçer Işık Algılayıcı, 0x23)
  (cppGenerator as any).forBlock['deneyap_i2c_vl53l0x_init'] = function () {
    ensureTof();
    return `// Deneyap Lazer Mesafe (ToF) başlatıldı\n`;
  };

  (cppGenerator as any).forBlock['deneyap_i2c_vl53l0x_dist'] = function () {
    ensureTof();
    return ['MesafeOlcer.ReadDistance()', cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_i2c_vl53l0x_ambient'] = function () {
    useModule(
      'deneyap_proxal',
      'Deneyap_MesafeOlcerIsikAlgilayici.h',
      'ProximityAL IsikMesafe;',
      'IsikMesafe.begin(0x23);'
    );
    return ['IsikMesafe.getLuxValue()', cppGenerator.ORDER_ATOMIC];
  };

  // Yağmur Algılayıcı (0x2E)
  const ensureRain = () =>
    useModule('deneyap_rain', 'Deneyap_YagmurAlgilama.h', 'Rain YagmurSensor;', 'YagmurSensor.begin(0x2E);');

  (cppGenerator as any).forBlock['deneyap_i2c_rain_init'] = function () {
    ensureRain();
    return `// Deneyap Yağmur Algılayıcı başlatıldı\n`;
  };

  (cppGenerator as any).forBlock['deneyap_i2c_rain_val'] = function () {
    ensureRain();
    return ['YagmurSensor.ReadRainAnalog()', cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_i2c_rain_is_raining'] = function () {
    ensureRain();
    return ['YagmurSensor.ReadRainDigital()', cppGenerator.ORDER_ATOMIC];
  };

  // Röle (0x0C) - modül tek kanallıdır
  const ensureRelay = () => useModule('deneyap_relay', 'Deneyap_Role.h', 'Relay Role;', 'Role.begin(0x0C);');

  (cppGenerator as any).forBlock['deneyap_i2c_relay_init'] = function () {
    ensureRelay();
    return `// Deneyap Röle başlatıldı\n`;
  };

  (cppGenerator as any).forBlock['deneyap_i2c_relay_set'] = function (block: any) {
    const state = block.getFieldValue('STATE') === 'HIGH' ? 1 : 0;
    ensureRelay();
    return `Role.RelayDrive(${state});\n`;
  };

  // Toprak Nemi Ölçer (0x0F)
  const ensureSoil = () =>
    useModule('deneyap_soil', 'Deneyap_ToprakNemiOlcer.h', 'SoilMoisture ToprakNemi;', 'ToprakNemi.begin(0x0F);');

  (cppGenerator as any).forBlock['deneyap_i2c_soil_init'] = function () {
    ensureSoil();
    return `// Deneyap Toprak Nemi Ölçer başlatıldı\n`;
  };

  (cppGenerator as any).forBlock['deneyap_i2c_soil_read'] = function () {
    ensureSoil();
    return ['ToprakNemi.ReadSoilMoisture()', cppGenerator.ORDER_ATOMIC];
  };

  // Dokunmatik Tuş Takımı (0x0E)
  // Not: Kütüphane "Keypad" adında sınıf tanımlar; aynı projede "Tuş Takımı" (Keypad.h)
  // bloklarıyla birlikte kullanılamaz.
  const ensureTouch = () =>
    useModule('deneyap_touch', 'Deneyap_DokunmatikTusTakimi.h', 'Keypad DokunmatikTus;', 'DokunmatikTus.begin(0x0E);');

  (cppGenerator as any).forBlock['deneyap_i2c_touch_init'] = function () {
    ensureTouch();
    return `// Deneyap Dokunmatik Tuş Takımı başlatıldı\n`;
  };

  (cppGenerator as any).forBlock['deneyap_i2c_touch_read'] = function () {
    ensureTouch();
    return ['DokunmatikTus.KeypadRead()', cppGenerator.ORDER_ATOMIC];
  };

  // Kızılötesi Alıcı Verici (0x22)
  const ensureIrModule = () =>
    useModule('deneyap_irx', 'Deneyap_KizilotesiAliciVerici.h', 'Transceiver KizilOtesi;', 'KizilOtesi.begin(0x22);');

  (cppGenerator as any).forBlock['deneyap_i2c_ir_init'] = function () {
    ensureIrModule();
    return `// Deneyap Kızılötesi Alıcı Verici başlatıldı\n`;
  };

  (cppGenerator as any).forBlock['deneyap_i2c_ir_read'] = function () {
    ensureIrModule();
    return ['KizilOtesi.transceiverRead()', cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_i2c_ir_send'] = function (block: any) {
    const raw = String(block.getFieldValue('CODE') || '0');
    const code = /^(0x[0-9a-f]+|\d+)$/i.test(raw.trim()) ? raw.trim() : '0';
    ensureIrModule();
    return `KizilOtesi.transceiverWrite(${code});\n`;
  };

  // Hareket Algılama (PIR, 0x32)
  const ensurePir = () =>
    useModule('deneyap_pir', 'Deneyap_HareketAlgilama.h', 'Gesture HareketSensor;', 'HareketSensor.begin(0x32);');

  (cppGenerator as any).forBlock['deneyap_i2c_pir_init'] = function () {
    ensurePir();
    return `// Deneyap Hareket Algılama başlatıldı\n`;
  };

  (cppGenerator as any).forBlock['deneyap_i2c_pir_motion'] = function () {
    ensurePir();
    return ['HareketSensor.readGesture()', cppGenerator.ORDER_ATOMIC];
  };

  // Gerçek Zamanlı Saat modülü (MCP7940)
  // Not: Kütüphane DateTime sınıfı tanımlar; "Saat (RTC)" (DS3231/RTClib) bloklarıyla
  // aynı projede kullanılamaz.
  const ensureDeneyapRtc = () => {
    useModule(
      'deneyap_rtc',
      'Deneyap_GercekZamanliSaat.h',
      'RTC GercekZamanliSaat;',
      'GercekZamanliSaat.begin();\n  GercekZamanliSaat.deviceStart();'
    );
    cppGenerator.addFunction('getDeneyapRtcStr', `String getDeneyapRtcStr(bool tarih) {
  DateTime t = GercekZamanliSaat.now();
  char buf[16];
  if (tarih) snprintf(buf, sizeof(buf), "%02d/%02d/%04d", t.day(), t.month(), t.year());
  else snprintf(buf, sizeof(buf), "%02d:%02d:%02d", t.hour(), t.minute(), t.second());
  return String(buf);
}`);
  };

  (cppGenerator as any).forBlock['deneyap_i2c_rtc_init'] = function () {
    ensureDeneyapRtc();
    return `// Deneyap Gerçek Zamanlı Saat başlatıldı\n`;
  };

  (cppGenerator as any).forBlock['deneyap_i2c_rtc_reset'] = function () {
    ensureDeneyapRtc();
    // adjust() parametresiz: derleme anının tarih/saatini yazar
    return `GercekZamanliSaat.adjust();\n`;
  };

  (cppGenerator as any).forBlock['deneyap_i2c_rtc_read'] = function (block: any) {
    const isDate = block.getFieldValue('TYPE') === 'DATE';
    ensureDeneyapRtc();
    return [`getDeneyapRtcStr(${isDate ? 'true' : 'false'})`, cppGenerator.ORDER_ATOMIC];
  };

  // Çift Kanallı Motor Sürücü (0x16) - hız 0-255 girilir, kütüphane 0-100 doluluk ister
  const ensureDualMotor = () =>
    useModule('deneyap_motor', 'Deneyap_CiftKanalliMotorSurucu.h', 'DualMotorDriver MotorSurucu;', 'MotorSurucu.begin(0x16);');

  (cppGenerator as any).forBlock['deneyap_i2c_dcmotor_init'] = function () {
    ensureDualMotor();
    return `// Deneyap Çift Kanallı Motor Sürücü başlatıldı\n`;
  };

  (cppGenerator as any).forBlock['deneyap_i2c_dcmotor_drive'] = function (block: any) {
    const m = block.getFieldValue('MOTOR');
    const dir = block.getFieldValue('DIR') === 'BACKWARD' ? 0 : 1;
    const speed = cppGenerator.valueToCode(block, 'SPEED', cppGenerator.ORDER_NONE) || '255';
    ensureDualMotor();
    const duty = `constrain(map(${speed}, 0, 255, 0, 100), 0, 100)`;
    const ids = m === 'BOTH' ? ['MOTOR1', 'MOTOR2'] : [m === '2' ? 'MOTOR2' : 'MOTOR1'];
    return ids.map((id) => `MotorSurucu.MotorDrive(${id}, ${duty}, ${dir});\n`).join('');
  };

  (cppGenerator as any).forBlock['deneyap_i2c_dcmotor_stop'] = function (block: any) {
    const m = block.getFieldValue('MOTOR');
    ensureDualMotor();
    const ids = m === 'BOTH' ? ['MOTOR1', 'MOTOR2'] : [m === '2' ? 'MOTOR2' : 'MOTOR1'];
    return ids.map((id) => `MotorSurucu.MotorDrive(${id}, 0, 1);\n`).join('');
  };

  // Çift Kanallı Motor Sürücü ile step motor (28BYJ-48: 4076 adım/tur)
  // Not: Kütüphanenin "Stepper" sınıfı, "Step Motor" kategorisindeki Stepper.h ile aynı
  // projede kullanılamaz.
  const ensureDeneyapStepper = () =>
    useModule(
      'deneyap_stepper',
      'Deneyap_CiftKanalliMotorSurucu.h',
      'Stepper DeneyapStep(4076);',
      'DeneyapStep.begin(0x16);'
    );

  (cppGenerator as any).forBlock['deneyap_i2c_stepper_init'] = function () {
    ensureDeneyapStepper();
    return `// Deneyap Motor Sürücü step modu başlatıldı\n`;
  };

  (cppGenerator as any).forBlock['deneyap_i2c_stepper_step'] = function (block: any) {
    const steps = cppGenerator.valueToCode(block, 'STEPS', cppGenerator.ORDER_NONE) || '100';
    const speed = cppGenerator.valueToCode(block, 'SPEED', cppGenerator.ORDER_NONE) || '10';
    ensureDeneyapStepper();
    return `DeneyapStep.setSpeed(${speed});\nDeneyapStep.step(${steps});\n`;
  };

  // Ultraviyole Işık Algılayıcı (LTR390, 0x53)
  const ensureUv = () =>
    useModule(
      'deneyap_uv',
      'Deneyap_UltraviyoleIsikAlgilici.h',
      'UVlight UVSensor;',
      'UVSensor.begin(0x53);\n  UVSensor.setMode(LTR390_MODE_UVS);'
    );

  (cppGenerator as any).forBlock['deneyap_i2c_uv_init'] = function () {
    ensureUv();
    return `// Deneyap UV Işık Algılayıcı başlatıldı\n`;
  };

  (cppGenerator as any).forBlock['deneyap_i2c_uv_read'] = function () {
    ensureUv();
    return ['UVSensor.getUVI()', cppGenerator.ORDER_ATOMIC];
  };

  // Dahili PDM mikrofon (Deneyap Kart MP34DT05: MICC/MICD pinleri, ESP_I2S)
  const ensureMic = () => {
    cppGenerator.addInclude('esp_i2s_h', '#include <ESP_I2S.h>');
    cppGenerator.addDeclaration(
      'deneyap_mic',
      '#if !defined(ARDUINO_DYDK)\n#error "Dahili mikrofon yalnizca Deneyap Kart (ilk surum) uzerinde var. Bu kartta harici analog ses sensoru (KY-038) ve Algilayicilar > Mikrofon (analog) blogunu kullanin."\n#endif\nI2SClass DahiliMikrofon;'
    );
    cppGenerator.addSetup(
      'deneyap_mic_begin',
      'DahiliMikrofon.setPinsPdmRx(MICC, MICD);\n  DahiliMikrofon.begin(I2S_MODE_PDM_RX, 16000, I2S_DATA_BIT_WIDTH_16BIT, I2S_SLOT_MODE_MONO);'
    );
    cppGenerator.addFunction('readMicLevel', `int readMicLevel() {
  int enKucuk = 32767, enBuyuk = -32768;
  for (int i = 0; i < 256; i++) {
    int ornek = (int16_t)DahiliMikrofon.read();
    if (ornek < enKucuk) enKucuk = ornek;
    if (ornek > enBuyuk) enBuyuk = ornek;
  }
  return enBuyuk - enKucuk;
}`);
  };

  (cppGenerator as any).forBlock['deneyap_i2c_mic_init'] = function () {
    ensureMic();
    return `// Deneyap Kart dahili mikrofonu başlatıldı\n`;
  };

  (cppGenerator as any).forBlock['deneyap_i2c_mic_read'] = function () {
    ensureMic();
    return ['readMicLevel()', cppGenerator.ORDER_ATOMIC];
  };

  // GPS ve GLONASS Konum Belirleyici (0x2F)
  const ensureGps = () => {
    useModule('deneyap_gps', 'Deneyap_GPSveGLONASSkonumBelirleyici.h', 'GPS KonumGPS;', 'KonumGPS.begin(0x2F);');
    cppGenerator.addFunction('readGpsValue', `double readGpsValue(int tur) {
  KonumGPS.readGPS(RMC);
  if (tur == 0) return KonumGPS.readLocationLat();
  return KonumGPS.readLocationLng();
}`);
  };

  (cppGenerator as any).forBlock['deneyap_i2c_gps_init'] = function () {
    ensureGps();
    return `// Deneyap GPS başlatıldı\n`;
  };

  (cppGenerator as any).forBlock['deneyap_i2c_gps_lat'] = function () {
    ensureGps();
    return ['readGpsValue(0)', cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_i2c_gps_lng'] = function () {
    ensureGps();
    return ['readGpsValue(1)', cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_i2c_gps_speed'] = function () {
    ensureGps();
    // Deneyap GPS kütüphanesi hız bilgisi sunmaz
    return ['0 /* hız bu modülde desteklenmiyor */', cppGenerator.ORDER_ATOMIC];
  };

  (cppGenerator as any).forBlock['deneyap_i2c_gps_sats'] = function () {
    ensureGps();
    // Deneyap GPS kütüphanesi uydu sayısı sunmaz
    return ['0 /* uydu sayısı bu modülde desteklenmiyor */', cppGenerator.ORDER_ATOMIC];
  };

  // ==========================================
  // Resmi Deneyap Blok görünümündeki yeni bloklar (blocks/referenceBlocks.ts)
  // ==========================================
  const gen = cppGenerator as any;
  const val = (block: any, name: string, def: string) => cppGenerator.valueToCode(block, name, cppGenerator.ORDER_NONE) || def;

  gen.forBlock['deneyap_pwm_pin_write'] = function (block: any) {
    const pin = block.getFieldValue('PIN');
    cppGenerator.addSetup(`pinMode_${pin}`, `pinMode(${pin}, OUTPUT);`);
    return `analogWrite(${pin}, ${val(block, 'VAL', '0')});\n`;
  };
  gen.forBlock['deneyap_pwm_pin_write_value'] = function (block: any) {
    let pin = val(block, 'PIN', 'D0');
    const m = pin.match(/^"\s*([DA](?:\d{1,2}))\s*"$/);
    if (m) pin = m[1];
    return `pinMode(${pin}, OUTPUT);\nanalogWrite(${pin}, ${val(block, 'VAL', '0')});\n`;
  };
  gen.forBlock['deneyap_i2c_stop'] = function () {
    cppGenerator.addInclude('wire_h', '#include <Wire.h>');
    cppGenerator.addSetup('wire_begin', 'Wire.begin();');
    return ['Wire.endTransmission()', cppGenerator.ORDER_ATOMIC];
  };
  gen.forBlock['deneyap_tcs34725_channel'] = function (block: any) {
    const ch = block.getFieldValue('CHANNEL') || 'R';
    ensureTcs();
    return [`readTcsChannel('${ch}')`, cppGenerator.ORDER_ATOMIC];
  };

  // ---- RGB LED (numaralı) ----
  const rgbNumbered = (block: any) => {
    const id = String(block.getFieldValue('ID') || '1').replace(/\D/g, '') || '1';
    const def = block.workspace
      ?.getAllBlocks(false)
      .find((b: any) => (b.type === 'deneyap_rgb_tanimla' || b.type === 'deneyap_rgb_tanimla2') && b.isEnabled() && b.getFieldValue('ID') === id);
    const pins = def ? [def.getFieldValue('R'), def.getFieldValue('G'), def.getFieldValue('B')] : ['D0', 'D1', 'D4'];
    cppGenerator.addDeclaration(`rgb_led_${id}`, `const int rgbLed${id}[3] = {${pins.join(', ')}};`);
    cppGenerator.addSetup(`rgb_led_${id}`, `for (int i = 0; i < 3; i++) pinMode(rgbLed${id}[i], OUTPUT);`);
    ensureRgbPinWriter();
    return `rgbLed${id}`;
  };
  gen.forBlock['deneyap_rgb_tanimla'] = function (block: any) {
    rgbNumbered(block);
    return '';
  };
  gen.forBlock['deneyap_rgb_tanimla2'] = gen.forBlock['deneyap_rgb_tanimla'];
  gen.forBlock['deneyap_rgb_yak'] = function (block: any) {
    const name = rgbNumbered(block);
    return `rgbPinYaz(${name}, false, ${val(block, 'R', '0')}, ${val(block, 'G', '0')}, ${val(block, 'B', '0')});\n`;
  };
  gen.forBlock['deneyap_rgb_renk_sec'] = function (block: any) {
    const name = rgbNumbered(block);
    const [r, g, b] = parseColorText(block.getFieldValue('COLOR'));
    return `rgbPinYaz(${name}, false, ${r}, ${g}, ${b});\n`;
  };
  gen.forBlock['deneyap_rgb_goster_values'] = function (block: any) {
    const name = rgbNumbered(block);
    const anot = block.getFieldValue('TYPE') === 'ANODE';
    return `rgbPinYaz(${name}, ${anot}, ${val(block, 'R', '0')}, ${val(block, 'G', '0')}, ${val(block, 'B', '0')});\n`;
  };
  gen.forBlock['deneyap_rgb_goster_colour'] = function (block: any) {
    const name = rgbNumbered(block);
    const anot = block.getFieldValue('TYPE') === 'ANODE';
    const [r, g, b] = parseColorText(block.getFieldValue('COLOR'));
    return `rgbPinYaz(${name}, ${anot}, ${r}, ${g}, ${b});\n`;
  };
  gen.forBlock['deneyap_rgb_addressable_values'] = function (block: any) {
    ensureBuiltinRgb();
    return `dahiliRgbYaz(${val(block, 'R', '0')}, ${val(block, 'G', '0')}, ${val(block, 'B', '0')});\n`;
  };

  // ---- LED Matris (desen kutuları) ----
  const matrixAddr = (block: any) => {
    const init = block.workspace?.getAllBlocks(false).find((b: any) => b.type === 'deneyap_matrix_init' && b.isEnabled());
    const a = String(init?.getFieldValue('ADDR') || '0x0A').trim();
    return /^(0x[0-9a-fA-F]{1,2}|\d{1,3})$/.test(a) ? a : '0x0A';
  };
  gen.forBlock['deneyap_matrix_init'] = function (block: any) {
    ensureMatrix(matrixAddr(block));
    return '';
  };
  const ensureMatrixPattern = (block: any) => {
    ensureMatrix(matrixAddr(block));
    cppGenerator.addFunction('ledMatrisDesenCiz', `void ledMatrisDesenCiz(String desen) {
  for (int i = 0; i < 35; i++) ledMatrisBuf[i] = (i < (int)desen.length() && desen[i] == '1') ? 1 : 0;
  ledMatrisCiz();
}`);
  };
  gen.forBlock['deneyap_matrix_grid'] = function (block: any) {
    let bits = '';
    for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) bits += block.getFieldValue(`P${r}_${c}`) === 'TRUE' ? '1' : '0';
    return [`String("${bits}")`, cppGenerator.ORDER_ATOMIC];
  };
  gen.forBlock['deneyap_matrix_draw_var'] = function (block: any) {
    const name = toCppIdentifier(block.getField('VAR')?.getText() || 'i', 'i');
    cppGenerator.declareVariable(name, 'String');
    ensureMatrixPattern(block);
    return `ledMatrisDesenCiz(String(${name}));\n`;
  };
  gen.forBlock['deneyap_matrix_pixel_on'] = function (block: any) {
    ensureMatrix(matrixAddr(block));
    const r = val(block, 'ROW', '0');
    const c = val(block, 'COL', '0');
    return `ledMatrisBuf[constrain(${r}, 0, 6) * 5 + constrain(${c}, 0, 4)] = 1;\nledMatrisCiz();\n`;
  };
  gen.forBlock['deneyap_matrix_row_select'] = function (block: any) {
    ensureMatrix(matrixAddr(block));
    const r = val(block, 'ROW', '0');
    const bits = [0, 1, 2, 3, 4].map((c) => (block.getFieldValue(`L${c}`) === 'TRUE' ? 1 : 0));
    return `{\n  const byte satir[5] = {${bits.join(', ')}};\n  int s = constrain(${r}, 0, 6);\n  for (int c = 0; c < 5; c++) ledMatrisBuf[s * 5 + c] = satir[c];\n}\nledMatrisCiz();\n`;
  };
  gen.forBlock['deneyap_matrix_col_select'] = function (block: any) {
    ensureMatrix(matrixAddr(block));
    const c = val(block, 'COL', '0');
    const bits = [0, 1, 2, 3, 4, 5, 6].map((r) => (block.getFieldValue(`L${r}`) === 'TRUE' ? 1 : 0));
    return `{\n  const byte sutun[7] = {${bits.join(', ')}};\n  int s = constrain(${c}, 0, 4);\n  for (int r = 0; r < 7; r++) ledMatrisBuf[r * 5 + s] = sutun[r];\n}\nledMatrisCiz();\n`;
  };

  // ---- Deneyap OLED Ekran (Deneyap_OLED kütüphanesi) ----
  const oledName = (block: any) => `oled${String(block.getFieldValue('ID') || '1').replace(/\D/g, '') || '1'}`;
  const ensureDeneyapOled = (block: any) => {
    const name = oledName(block);
    const id = name.slice(4);
    const init = block.workspace
      ?.getAllBlocks(false)
      .find((b: any) => b.type === 'deneyap_oled_ayarla' && b.isEnabled() && b.getFieldValue('ID') === id);
    const raw = String(init?.getFieldValue('ADDR') || '0x7A').trim();
    const addr = /^(0x[0-9a-fA-F]{1,2}|\d{1,3})$/.test(raw) ? raw : '0x7A';
    cppGenerator.addInclude('deneyap_oled_h', '#include <Deneyap_OLED.h>');
    cppGenerator.addDeclaration(`deneyap_oled_${id}`, `OLED ${name};`);
    cppGenerator.addSetup(`deneyap_oled_${id}`, `${name}.begin(${addr});\n  ${name}.clearDisplay();`);
    return name;
  };
  gen.forBlock['deneyap_oled_ayarla'] = function (block: any) {
    ensureDeneyapOled(block);
    return '';
  };
  gen.forBlock['deneyap_oled_goster_metin'] = function (block: any) {
    const o = ensureDeneyapOled(block);
    return `${o}.setTextXY(${val(block, 'ROW', '0')}, ${val(block, 'COL', '0')});\n${o}.putString(String(${val(block, 'TEXT', '""')}));\n`;
  };
  gen.forBlock['deneyap_oled_goster_veri'] = function (block: any) {
    const o = ensureDeneyapOled(block);
    const type = block.getFieldValue('TYPE');
    const v = val(block, 'VAL', '0');
    const put = type === 'FLOAT' ? `${o}.putFloat(${v});` : type === 'STRING' ? `${o}.putString(String(${v}));` : `${o}.putNumber((long)(${v}));`;
    return `${o}.setTextXY(${val(block, 'ROW', '0')}, ${val(block, 'COL', '0')});\n${put}\n`;
  };
  gen.forBlock['deneyap_oled_kayan'] = function (block: any) {
    const o = ensureDeneyapOled(block);
    const dir = block.getFieldValue('DIR');
    if (dir === 'STOP') return `${o}.deactivateScroll();\n`;
    const speed = block.getFieldValue('SPEED') || 'Scroll_2Frames';
    return `${o}.setHorizontalScrollProperties(${dir === 'LEFT' ? 'Scroll_Left' : 'Scroll_Right'}, 0, 7, ${speed});\n${o}.activateScroll();\n`;
  };
  gen.forBlock['deneyap_oled_temizle'] = function (block: any) {
    const o = ensureDeneyapOled(block);
    return `${o}.clearDisplay();\n`;
  };


  // ==========================================
  // Başlatma bloğu olmadan kullanılan bloklar
  // ==========================================
  // Öğrenci örn. "LCD'ye yaz" bloğunu "LCD başlat" bloğu olmadan kullanırsa derleme
  // "'lcd' was not declared" gibi anlaşılmaz bir hatayla düşüyordu. Bu durumda başlatma
  // bloğu varsayılan ayarlarıyla (ve kullanım bloğundaki ID/NAME ile) otomatik eklenir.
  const AUTO_INIT: Array<[RegExp, string[]]> = [
    [/^deneyap_lcd_(?!init$)/, ['deneyap_lcd_init']],
    [/^deneyap_rfid_(?!init$)/, ['deneyap_rfid_init']],
    [/^deneyap_sd_(?!init$)/, ['deneyap_sd_init']],
    [/^deneyap_i2c_(begin_transmission|end_transmission|read)$/, ['deneyap_i2c_init']],
    [/^deneyap_stepper_(set_speed|speed|step|step_custom)$/, ['deneyap_stepper_def', 'deneyap_stepper_init']],
    [/^deneyap_keypad_(get_key|is_pressed)$/, ['deneyap_keypad_4x4_init', 'deneyap_keypad_3x4_init']],
    [/^deneyap_bluetooth_(?!begin$)/, ['deneyap_bluetooth_begin']]
  ];

  const ensureInitBlock = (useBlock: any, initTypes: string[]) => {
    const ws = useBlock.workspace;
    if (!ws) return;
    const all = ws.getAllBlocks(false);
    const linkField = ['ID', 'NAME'].find((f) => useBlock.getField?.(f));
    const linkValue = linkField ? useBlock.getFieldValue(linkField) : null;
    const hasInit = all.some(
      (b: any) =>
        initTypes.includes(b.type) &&
        b.isEnabled() &&
        (!linkField || !b.getField(linkField) || b.getFieldValue(linkField) === linkValue)
    );
    if (hasInit) return;
    const initType = initTypes[0];
    const gen = (cppGenerator as any).forBlock[initType];
    if (!Blockly.Blocks[initType] || !gen) return;
    const temp = new Blockly.Workspace();
    try {
      const initBlock = temp.newBlock(initType);
      if (linkField && initBlock.getField(linkField) && linkValue) initBlock.setFieldValue(linkValue, linkField);
      const code = gen.call(initBlock, initBlock, cppGenerator);
      const text = typeof code === 'string' ? code : '';
      const statements = text
        .split('\n')
        .filter((l: string) => l.trim() && !l.trim().startsWith('//'))
        .join('\n  ');
      if (statements) cppGenerator.addSetup(`auto_init_${initType}_${linkValue || ''}`, statements);
    } finally {
      temp.dispose();
    }
  };

  for (const type of Object.keys((cppGenerator as any).forBlock)) {
    const rule = AUTO_INIT.find(([re]) => re.test(type));
    if (!rule) continue;
    const original = (cppGenerator as any).forBlock[type];
    (cppGenerator as any).forBlock[type] = function (this: any, block: any, generator: any) {
      ensureInitBlock(block, rule[1]);
      return original.call(this, block, generator);
    };
  }
}
