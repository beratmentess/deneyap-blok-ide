import * as Blockly from 'blockly/core';
import { FieldColour, registerFieldColour } from '@blockly/field-colour';
import { PinDropdown } from '../boardContext';

/**
 * Resmi Deneyap Blok (web) arayüzündeki blok görünümleri.
 *
 * deneyapBlocks.ts'deki tanımlardan sonra çağrılır: aynı tip adlarını (ve aynı alan
 * adlarını) kullanarak yazıları/düzeni resmi bloklarla eşler, böylece eski projeler ve
 * kod üreticileri çalışmaya devam eder. Resmi sette olup bizde olmayan bloklar da burada
 * yeni tip olarak tanımlanır (üreticileri deneyapGenerators.ts'de).
 */

const C = {
  io: '#00838f',
  rtc: '#2196f3',
  serial: '#f5a623',
  i2cRed: '#e53935',
  i2cPurple: '#5b0e91',
  sensor: '#e02020',
  rgb: '#5b0e91',
  bt: '#0d5c91',
  matrix: '#5b0e91',
  oled: '#e02020'
};

// ---------- Simgeler (çevrimdışı, gömülü SVG) ----------
const svg = (body: string, w: number, h: number) =>
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`);

const ICON_TERMINAL = svg(
  '<rect x="1" y="1" width="20" height="18" rx="3" fill="#2b2b2b" stroke="#fff" stroke-width="1"/>' +
    '<path d="M5 6l4 4-4 4" stroke="#fff" stroke-width="2" fill="none"/><rect x="11" y="13" width="6" height="2" fill="#fff"/>',
  22,
  20
);
const ICON_RTC = svg(
  '<rect x="1" y="1" width="36" height="32" rx="3" fill="#1a2340"/>' +
    '<circle cx="19" cy="16" r="12" fill="#fff" stroke="#9aa" stroke-width="1"/>' +
    '<rect x="15" y="33" width="2" height="7" fill="#ccc"/><rect x="19" y="33" width="2" height="7" fill="#ccc"/><rect x="23" y="33" width="2" height="7" fill="#ccc"/>',
  38,
  40
);
const ICON_HCSR04 = svg(
  '<rect x="1" y="4" width="44" height="20" rx="3" fill="#1f4e8c"/>' +
    '<circle cx="12" cy="14" r="8" fill="#ccc" stroke="#555" stroke-width="2"/><circle cx="34" cy="14" r="8" fill="#ccc" stroke="#555" stroke-width="2"/>' +
    '<circle cx="12" cy="14" r="3" fill="#444"/><circle cx="34" cy="14" r="3" fill="#444"/>',
  46,
  28
);
const ICON_DHT11 = svg(
  '<rect x="3" y="1" width="24" height="28" rx="2" fill="#29b6d8"/>' +
    Array.from({ length: 5 }, (_, r) =>
      Array.from({ length: 4 }, (_, c) => `<rect x="${7 + c * 5}" y="${4 + r * 5}" width="3" height="3" fill="#0b5f75"/>`).join('')
    ).join('') +
    '<rect x="9" y="29" width="2" height="7" fill="#999"/><rect x="14" y="29" width="2" height="7" fill="#999"/><rect x="19" y="29" width="2" height="7" fill="#999"/>',
  30,
  36
);
const ICON_TCS = svg(
  '<rect x="1" y="1" width="30" height="30" rx="2" fill="#1a2340"/>' +
    '<rect x="11" y="5" width="10" height="9" rx="1" fill="#ffe08a"/><rect x="14" y="8" width="4" height="3" fill="#c79a00"/>' +
    '<rect x="5" y="20" width="3" height="8" fill="#ccc"/><rect x="11" y="20" width="3" height="8" fill="#ccc"/><rect x="18" y="20" width="3" height="8" fill="#ccc"/><rect x="24" y="20" width="3" height="8" fill="#ccc"/>',
  32,
  32
);

const img = (src: string, w: number, h: number) => new Blockly.FieldImage(src, w, h, '*');

// ---------- LED matris için yak/söndür kutusu ----------
/** İşaretliyken siyah, değilken açık mor kare görünen onay kutusu (LED matris). */
class LedToggle extends Blockly.FieldCheckbox {
  constructor(value: string = 'FALSE') {
    super(value as any);
  }
  override render_() {
    super.render_();
    const self = this as any;
    self.size_.width = 18;
    self.size_.height = 18;
    this.applyLedStyle();
  }
  protected override doValueUpdate_(newValue: any) {
    super.doValueUpdate_(newValue);
    this.applyLedStyle();
  }
  override applyColour() {
    super.applyColour();
    this.applyLedStyle();
  }
  private applyLedStyle() {
    const self = this as any;
    const on = String(self.value_).toUpperCase() === 'TRUE';
    if (self.textElement_) self.textElement_.style.display = 'none';
    const rect: SVGRectElement | null = self.borderRect_ || null;
    if (rect) {
      rect.style.fill = on ? '#000000' : '#c9b6ec';
      rect.style.fillOpacity = '1';
      rect.style.stroke = on ? '#ffffff' : '#c9b6ec';
      rect.setAttribute('rx', '3');
      rect.setAttribute('ry', '3');
      rect.setAttribute('width', '16');
      rect.setAttribute('height', '16');
    }
  }
}

const idDropdown = () =>
  new Blockly.FieldDropdown([
    ['1', '1'],
    ['2', '2'],
    ['3', '3'],
    ['4', '4']
  ]);

const katotAnot = () =>
  new Blockly.FieldDropdown([
    ['Katot', 'CATHODE'],
    ['Anot', 'ANODE']
  ]);

function stmt(b: Blockly.Block, colour: string, tooltip: string) {
  b.setPreviousStatement(true, null);
  b.setNextStatement(true, null);
  b.setColour(colour);
  b.setTooltip(tooltip);
}
function out(b: Blockly.Block, check: string | null, colour: string, tooltip: string) {
  b.setOutput(true, check);
  b.setColour(colour);
  b.setTooltip(tooltip);
}

export function registerReferenceBlocks() {
  registerFieldColour();
  applyDeneyapSensorTitles();

  // ==========================================
  // Giriş / Çıkış
  // ==========================================
  Blockly.Blocks['deneyap_digital_read'] = {
    init: function () {
      this.appendDummyInput().appendField('Dijital pin oku').appendField(new PinDropdown('digital'), 'PIN');
      out(this, 'Boolean', C.io, 'Dijital pinin durumunu (1 veya 0) okur.');
    }
  };
  Blockly.Blocks['deneyap_digital_write'] = {
    init: function () {
      this.appendDummyInput()
        .appendField('Dijital pine yaz')
        .appendField(new PinDropdown('digital'), 'PIN')
        .appendField(new Blockly.FieldDropdown([['Aç', 'HIGH'], ['Kapat', 'LOW']]), 'STATE');
      stmt(this, C.io, 'Dijital pini açar (1) veya kapatır (0).');
    }
  };
  Blockly.Blocks['deneyap_analog_read'] = {
    init: function () {
      this.appendDummyInput().appendField('Analog pin oku').appendField(new PinDropdown('analog'), 'PIN');
      out(this, 'Number', C.io, 'Analog pinden değer okur (0 - 4095).');
    }
  };
  Blockly.Blocks['deneyap_analog_write'] = {
    init: function () {
      this.appendDummyInput().appendField('Analog pine yaz').appendField(new PinDropdown('pwm'), 'PIN');
      this.appendValueInput('VALUE').setCheck('Number').appendField("'de");
      this.setInputsInline(true);
      stmt(this, C.io, 'Pine analog (PWM) değer yazar (0-255).');
    }
  };
  Blockly.Blocks['deneyap_digital_read_pullup'] = {
    init: function () {
      this.appendDummyInput().appendField('Dijital pin oku').appendField(new PinDropdown('digital'), 'PIN');
      this.appendDummyInput().appendField(new Blockly.FieldCheckbox('TRUE'), 'PULLUP').appendField('Yukarı çekme');
      out(this, 'Boolean', C.io, 'Pini okur; "Yukarı çekme" işaretliyse dahili direnç (INPUT_PULLUP) kullanılır.');
    }
  };
  Blockly.Blocks['deneyap_attach_interrupt'] = {
    init: function () {
      this.appendDummyInput()
        .appendField('Kesme: bir')
        .appendField(
          new Blockly.FieldDropdown([
            ['yükselen kenar', 'RISING'],
            ['düşen kenar', 'FALLING'],
            ['durum değişimi', 'CHANGE']
          ]),
          'MODE'
        );
      this.appendDummyInput().appendField('Pin üzerinde tespit edildi').appendField(new PinDropdown('digital'), 'PIN');
      this.appendStatementInput('DO').appendField('yap');
      stmt(this, C.io, 'Pinde seçilen değişim olduğunda içindeki blokları çalıştırır (kesme).');
    }
  };
  Blockly.Blocks['deneyap_detach_interrupt'] = {
    init: function () {
      this.appendDummyInput().appendField('Pinde kesmeyi devre dışı bırak').appendField(new PinDropdown('digital'), 'PIN');
      stmt(this, C.io, 'Pindeki kesmeyi kapatır.');
    }
  };
  Blockly.Blocks['deneyap_pin_mode'] = {
    init: function () {
      this.appendDummyInput()
        .appendField('Dijital pinini kullan')
        .appendField(new PinDropdown('digital'), 'PIN')
        .appendField("'de")
        .appendField(
          new Blockly.FieldDropdown([
            ['çıkış', 'OUTPUT'],
            ['giriş', 'INPUT'],
            ['giriş (yukarı çekme)', 'INPUT_PULLUP']
          ]),
          'MODE'
        );
      stmt(this, C.io, 'Pinin giriş mi çıkış mı olacağını belirler.');
    }
  };
  Blockly.Blocks['deneyap_pwm_pin_write'] = {
    init: function () {
      this.appendDummyInput().appendField('PWM pinini kullan').appendField(new PinDropdown('pwm'), 'PIN');
      this.appendValueInput('VAL').setCheck('Number').setAlign(Blockly.inputs.Align.RIGHT).appendField("'de");
      stmt(this, C.io, 'Seçilen pine PWM (0-255) değeri yazar.');
    }
  };
  Blockly.Blocks['deneyap_pwm_pin_write_value'] = {
    init: function () {
      this.appendValueInput('PIN').appendField('PWM pinini kullan');
      this.appendValueInput('VAL').setCheck('Number').setAlign(Blockly.inputs.Align.RIGHT).appendField("'de");
      stmt(this, C.io, 'Pin adını (D0 gibi) ya da pin numarasını bloktan alarak PWM değeri yazar.');
    }
  };
  Blockly.Blocks['deneyap_pin_toggle'] = {
    init: function () {
      this.appendDummyInput().appendField('Pinin durumunu değiştir').appendField(new PinDropdown('digital'), 'PIN');
      stmt(this, C.io, 'Pin açıksa kapatır, kapalıysa açar.');
    }
  };

  // ==========================================
  // Saat (RTC)
  // ==========================================
  Blockly.Blocks['deneyap_rtc_set_time'] = {
    init: function () {
      this.appendDummyInput()
        .appendField(img(ICON_RTC, 38, 40))
        .appendField('Zamanı ayarla  Yıl')
        .appendField(new Blockly.FieldNumber(2024, 2000, 2099), 'YEAR')
        .appendField('Ay')
        .appendField(new Blockly.FieldNumber(1, 1, 12), 'MONTH')
        .appendField('Gün')
        .appendField(new Blockly.FieldNumber(1, 1, 31), 'DAY')
        .appendField('Saat')
        .appendField(new Blockly.FieldNumber(12, 0, 23), 'HOUR')
        .appendField('Dakika')
        .appendField(new Blockly.FieldNumber(0, 0, 59), 'MINUTE')
        .appendField('Saniye')
        .appendField(new Blockly.FieldNumber(0, 0, 59), 'SECOND');
      stmt(this, C.rtc, 'Gerçek zamanlı saatin tarih ve saatini ayarlar.');
    }
  };
  Blockly.Blocks['deneyap_rtc_refresh'] = {
    init: function () {
      this.appendDummyInput().appendField(img(ICON_RTC, 38, 40)).appendField('Zamanı Yenile');
      stmt(this, C.rtc, 'Saat modülünden güncel zamanı okur.');
    }
  };
  Blockly.Blocks['deneyap_rtc_get_part'] = {
    init: function () {
      this.appendDummyInput()
        .appendField(img(ICON_RTC, 38, 40))
        .appendField('Zamanı göster')
        .appendField(
          new Blockly.FieldDropdown([
            ['Yıl', 'YEAR'],
            ['Ay', 'MONTH'],
            ['Gün', 'DAY'],
            ['Saat', 'HOUR'],
            ['Dakika', 'MINUTE'],
            ['Saniye', 'SECOND'],
            ['Haftanın Günü', 'DOW']
          ]),
          'PART'
        );
      out(this, 'Number', C.rtc, 'Zamanın seçilen bölümünü verir.');
    }
  };
  Blockly.Blocks['deneyap_rtc_get_date'] = {
    init: function () {
      this.appendDummyInput().appendField(img(ICON_RTC, 38, 40)).appendField('Tarihi göster');
      out(this, 'String', C.rtc, 'Tarihi GG/AA/YYYY biçiminde verir.');
    }
  };
  Blockly.Blocks['deneyap_rtc_get_time'] = {
    init: function () {
      this.appendDummyInput().appendField(img(ICON_RTC, 38, 40)).appendField('Zamanı göster');
      out(this, 'String', C.rtc, 'Saati SS:DD:ss biçiminde verir.');
    }
  };

  // ==========================================
  // Seri İletişim
  // ==========================================
  Blockly.Blocks['deneyap_serial_begin'] = {
    init: function () {
      const baud = new Blockly.FieldDropdown(
        ['1200', '2400', '4800', '9600', '19200', '38400', '57600', '115200'].map((b) => [b, b] as [string, string])
      );
      baud.setValue('115200');
      this.appendDummyInput()
        .appendField(img(ICON_TERMINAL, 22, 20))
        .appendField('Seri bağlantı başlat  Baud Hızı')
        .appendField(baud, 'BAUD');
      stmt(this, C.serial, 'Seri haberleşmeyi seçilen hızda başlatır.');
    }
  };
  Blockly.Blocks['deneyap_serial_available'] = {
    init: function () {
      this.appendDummyInput().appendField(img(ICON_TERMINAL, 22, 20)).appendField('Seri bağlantı hazır mı?');
      out(this, 'Boolean', C.serial, 'Seri bağlantıdan okunacak veri varsa doğru verir.');
    }
  };
  Blockly.Blocks['deneyap_serial_print_ext'] = {
    init: function () {
      this.appendValueInput('TEXT').appendField(img(ICON_TERMINAL, 22, 20)).appendField('Seri monitörde göster');
      this.appendDummyInput().appendField('yeni satır').appendField(new Blockly.FieldCheckbox('TRUE'), 'NEWLINE');
      this.setInputsInline(true);
      stmt(this, C.serial, 'Veriyi seri monitörde gösterir. "yeni satır" işaretliyse alt satıra geçer.');
    }
  };
  Blockly.Blocks['deneyap_serial_read_type'] = {
    init: function () {
      this.appendDummyInput().appendField(img(ICON_TERMINAL, 22, 20)).appendField('Seri bağlantı oku');
      out(this, null, C.serial, 'Seri bağlantıdan gelen metni okur.');
    }
  };
  Blockly.Blocks['deneyap_serial_write_byte'] = {
    init: function () {
      this.appendValueInput('BYTE').appendField(img(ICON_TERMINAL, 22, 20)).appendField('Seri bağlantıya yaz');
      stmt(this, C.serial, 'Seri bağlantıya bir bayt yazar.');
    }
  };
  Blockly.Blocks['deneyap_i2c_init'] = {
    init: function () {
      this.appendDummyInput().appendField('I2C Haberleşmesi Tanımla');
      stmt(this, C.i2cRed, 'I2C (Wire) haberleşmesini kartın varsayılan SDA/SCL pinleriyle başlatır.');
    }
  };
  Blockly.Blocks['deneyap_i2c_begin_transmission'] = {
    init: function () {
      this.appendDummyInput()
        .appendField('I2C Haberleşmesi Başlat  Adres')
        .appendField(new Blockly.FieldTextInput('0x27'), 'ADDR');
      stmt(this, C.i2cPurple, 'Belirtilen adresteki cihaza veri gönderimini başlatır.');
    }
  };
  Blockly.Blocks['deneyap_i2c_end_transmission'] = {
    init: function () {
      this.appendDummyInput().appendField('I2C Haberleşmesi Bitir');
      stmt(this, C.i2cPurple, 'I2C veri gönderimini bitirir.');
    }
  };
  Blockly.Blocks['deneyap_i2c_stop'] = {
    init: function () {
      this.appendDummyInput().appendField('I2C Haberleşmesi Durdur');
      out(this, 'Number', C.i2cRed, 'I2C gönderimini durdurur ve sonucu verir (0 = başarılı).');
    }
  };
  Blockly.Blocks['deneyap_i2c_read'] = {
    init: function () {
      this.appendDummyInput()
        .appendField('I2C Veri Oku  Adres')
        .appendField(new Blockly.FieldTextInput('0x27'), 'ADDR')
        .appendField('Bayt Sayısı')
        .appendField(new Blockly.FieldNumber(1, 1), 'COUNT');
      out(this, 'Number', C.i2cPurple, 'Belirtilen adresteki cihazdan veri okur.');
    }
  };

  // ==========================================
  // Algılayıcılar
  // ==========================================
  Blockly.Blocks['deneyap_imu_read'] = {
    init: function () {
      this.appendDummyInput()
        .appendField('Ataletsel ölçüm birimi oku')
        .appendField(new Blockly.FieldDropdown([['Dönüölçer', 'GYRO'], ['İvmeölçer', 'ACCEL']]), 'SENSOR')
        .appendField('eksen seç')
        .appendField(new Blockly.FieldDropdown([['X', 'X'], ['Y', 'Y'], ['Z', 'Z']]), 'AXIS');
      out(this, 'Number', C.sensor, 'Kart üzerindeki ataletsel ölçüm biriminden (IMU) değer okur.');
    }
  };
  Blockly.Blocks['deneyap_ultrasonic_read'] = {
    init: function () {
      this.appendDummyInput()
        .appendField(img(ICON_HCSR04, 46, 28))
        .appendField('HC-SR04 ile mesafe ölç   Tetikleyici pin')
        .appendField(new PinDropdown('digital'), 'TRIG')
        .appendField('Eko pin')
        .appendField(new PinDropdown('digital'), 'ECHO');
      out(this, 'Number', C.sensor, 'HC-SR04 ultrasonik algılayıcı ile mesafeyi santimetre olarak ölçer.');
    }
  };
  Blockly.Blocks['deneyap_dht11_read'] = {
    init: function () {
      this.appendDummyInput()
        .appendField(img(ICON_DHT11, 30, 36))
        .appendField('DHT11 ile ölç   pin')
        .appendField(new PinDropdown('digital'), 'PIN')
        .appendField('seç')
        .appendField(new Blockly.FieldDropdown([['Sıcaklık °C', 'TEMP'], ['Nem %', 'HUM']]), 'TYPE');
      out(this, 'Number', C.sensor, 'DHT11 ile sıcaklık veya nem ölçer.');
    }
  };
  Blockly.Blocks['deneyap_mic_read'] = {
    init: function () {
      this.appendDummyInput().appendField('Mikrofonu Aç');
      out(this, 'Number', C.sensor, 'Deneyap Kart üzerindeki dahili mikrofondan ses şiddetini okur.');
    }
  };
  Blockly.Blocks['deneyap_magnetic_read'] = {
    init: function () {
      this.appendDummyInput().appendField('Manyetik Alan Oku');
      out(this, 'Number', C.sensor, 'Manyetik alan değerini okur.');
    }
  };
  Blockly.Blocks['deneyap_tcs34725_init'] = {
    init: function () {
      this.appendDummyInput()
        .appendField(img(ICON_TCS, 32, 32))
        .appendField('TCS34725 renk algılayıcı tanımla (I2C)    kazanç')
        .appendField(new Blockly.FieldDropdown([['1', '1'], ['4', '4'], ['16', '16'], ['60', '60']]), 'GAIN');
      stmt(this, C.sensor, 'TCS34725 renk algılayıcıyı seçilen kazançla başlatır.');
    }
  };
  Blockly.Blocks['deneyap_tcs34725_read'] = {
    init: function () {
      this.appendDummyInput().appendField(img(ICON_TCS, 32, 32)).appendField('TCS34725 renk oku');
      stmt(this, C.sensor, 'Renk algılayıcıdan güncel renk değerlerini okur.');
    }
  };
  Blockly.Blocks['deneyap_tcs34725_channel'] = {
    init: function () {
      this.appendDummyInput()
        .appendField(img(ICON_TCS, 32, 32))
        .appendField('TCS34725 renk dogrula')
        .appendField(
          new Blockly.FieldDropdown([
            ['Kırmızı (RGB)', 'R'],
            ['Yeşil (RGB)', 'G'],
            ['Mavi (RGB)', 'B'],
            ['Netlik', 'C']
          ]),
          'CHANNEL'
        );
      out(this, 'Number', C.sensor, 'Okunan rengin seçilen bileşeninin değerini verir.');
    }
  };
  Blockly.Blocks['deneyap_tcs34725_is_color'] = {
    init: function () {
      this.appendDummyInput()
        .appendField(img(ICON_TCS, 32, 32))
        .appendField('TCS34725 renk dogrula    okunan renk')
        .appendField(
          new Blockly.FieldDropdown([
            ['Kırmızı', 'RED'],
            ['Yeşil', 'GREEN'],
            ['Mavi', 'BLUE'],
            ['Sarı', 'YELLOW'],
            ['Beyaz', 'WHITE'],
            ['Siyah', 'BLACK']
          ]),
          'COLOR'
        )
        .appendField('mı?');
      out(this, 'Boolean', C.sensor, 'Okunan renk seçilen renk ise doğru verir.');
    }
  };

  // ==========================================
  // RGB Led
  // ==========================================
  Blockly.Blocks['deneyap_rgb_builtin_blink'] = {
    init: function () {
      this.appendDummyInput()
        .appendField('Dahili LED yanıp söner')
        .appendField(new Blockly.FieldDropdown([['yavaşça', 'SLOW'], ['hızlıca', 'FAST']]), 'SPEED');
      stmt(this, C.rgb, 'Kart üzerindeki LED\'i yakıp söndürür.');
    }
  };
  Blockly.Blocks['deneyap_rgb_led_picker'] = {
    init: function () {
      this.appendDummyInput()
        .appendField('RGB LED   Tip')
        .appendField(katotAnot(), 'TYPE')
        .appendField('Kırmızı')
        .appendField(new PinDropdown('pwm'), 'R')
        .appendField('Yeşil')
        .appendField(new PinDropdown('pwm'), 'G')
        .appendField('Mavi')
        .appendField(new PinDropdown('pwm'), 'B')
        .appendField('seç')
        .appendField(new FieldColour('#ff0000'), 'COLOR');
      stmt(this, C.rgb, 'Harici RGB LED\'i renk kutusundan seçilen renkte yakar.');
    }
  };
  Blockly.Blocks['deneyap_rgb_show_values'] = {
    init: function () {
      this.appendValueInput('R').setCheck('Number').appendField('Dahili RGB LED    Kırmızı');
      this.appendValueInput('G').setCheck('Number').appendField('Yeşil');
      this.appendValueInput('B').setCheck('Number').appendField('Mavi');
      this.setInputsInline(true);
      stmt(this, C.rgb, 'Kart üzerindeki RGB LED\'i kırmızı, yeşil, mavi (0-255) değerleriyle yakar.');
    }
  };
  Blockly.Blocks['deneyap_rgb_addressable_values'] = {
    init: function () {
      this.appendValueInput('R').setCheck('Number').appendField('Dahili Adreslenebilir RGB LED    Kırmızı');
      this.appendValueInput('G').setCheck('Number').appendField('Yeşil');
      this.appendValueInput('B').setCheck('Number').appendField('Mavi');
      this.setInputsInline(true);
      stmt(this, C.rgb, 'Kart üzerindeki adreslenebilir RGB LED\'i kırmızı, yeşil, mavi (0-255) değerleriyle yakar.');
    }
  };
  Blockly.Blocks['deneyap_rgb_tanimla'] = {
    init: function () {
      this.appendDummyInput()
        .appendField('RGB LED Tanımla')
        .appendField(idDropdown(), 'ID')
        .appendField('Kırmızı LED Pin')
        .appendField(new PinDropdown('pwm'), 'R')
        .appendField('Yeşil LED Pin')
        .appendField(new PinDropdown('pwm'), 'G')
        .appendField('Mavi LED Pin')
        .appendField(new PinDropdown('pwm'), 'B');
      stmt(this, C.rgb, 'Numaralı bir RGB LED\'in bağlı olduğu pinleri tanımlar.');
    }
  };
  Blockly.Blocks['deneyap_rgb_yak'] = {
    init: function () {
      this.appendDummyInput().appendField('RGB LED Yak').appendField(idDropdown(), 'ID');
      this.appendValueInput('R').setCheck('Number').appendField('Değer');
      this.appendValueInput('G').setCheck('Number').appendField('Değer');
      this.appendValueInput('B').setCheck('Number').appendField('Değer');
      this.setInputsInline(true);
      stmt(this, C.rgb, 'Tanımlı RGB LED\'i kırmızı, yeşil, mavi değerleriyle yakar.');
    }
  };
  Blockly.Blocks['deneyap_rgb_renk_sec'] = {
    init: function () {
      this.appendDummyInput()
        .appendField('RGB LED Renk Seç')
        .appendField(idDropdown(), 'ID')
        .appendField('seç')
        .appendField(new FieldColour('#ff0000'), 'COLOR');
      stmt(this, C.rgb, 'Tanımlı RGB LED\'i renk kutusundan seçilen renkte yakar.');
    }
  };
  Blockly.Blocks['deneyap_rgb_tanimla2'] = {
    init: function () {
      this.appendDummyInput()
        .appendField('RGB LED tanımla')
        .appendField(idDropdown(), 'ID')
        .appendField('Kırmızı')
        .appendField(new PinDropdown('pwm'), 'R')
        .appendField('Yeşil')
        .appendField(new PinDropdown('pwm'), 'G')
        .appendField('Mavi')
        .appendField(new PinDropdown('pwm'), 'B');
      stmt(this, C.rgb, 'Numaralı bir RGB LED\'in pinlerini tanımlar ("Rengi göster" blokları için).');
    }
  };
  Blockly.Blocks['deneyap_rgb_goster_values'] = {
    init: function () {
      this.appendDummyInput().appendField('Rengi göster').appendField(idDropdown(), 'ID').appendField('Tip').appendField(katotAnot(), 'TYPE');
      this.appendValueInput('R').setCheck('Number').appendField('Kırmızı');
      this.appendValueInput('G').setCheck('Number').appendField('Yesil');
      this.appendValueInput('B').setCheck('Number').appendField('Mavi');
      this.setInputsInline(true);
      stmt(this, C.rgb, 'Tanımlı RGB LED\'i seçilen tipe göre (katot/anot) değerlerle yakar.');
    }
  };
  Blockly.Blocks['deneyap_rgb_goster_colour'] = {
    init: function () {
      this.appendDummyInput()
        .appendField('Rengi göster')
        .appendField(idDropdown(), 'ID')
        .appendField('Tip')
        .appendField(katotAnot(), 'TYPE')
        .appendField('seç')
        .appendField(new FieldColour('#ff0000'), 'COLOR');
      stmt(this, C.rgb, 'Tanımlı RGB LED\'i seçilen tipe göre renk kutusundaki renkte yakar.');
    }
  };

  // ==========================================
  // Bluetooth
  // ==========================================
  Blockly.Blocks['deneyap_bluetooth_begin'] = {
    init: function () {
      this.appendDummyInput()
        .appendField(img(ICON_TERMINAL, 22, 20))
        .appendField('Bluetooth bağlantısı başlat  ID')
        .appendField(new Blockly.FieldTextInput('DeneyapKart'), 'NAME');
      stmt(this, C.bt, 'Bluetooth\'u verilen cihaz adıyla başlatır.');
    }
  };
  Blockly.Blocks['deneyap_bluetooth_available'] = {
    init: function () {
      this.appendDummyInput().appendField(img(ICON_TERMINAL, 22, 20)).appendField('Bluetooth bağlantı hazır mı?');
      out(this, 'Boolean', C.bt, 'Bluetooth\'tan okunacak veri varsa doğru verir.');
    }
  };
  Blockly.Blocks['deneyap_bluetooth_write_byte'] = {
    init: function () {
      this.appendValueInput('BYTE').appendField(img(ICON_TERMINAL, 22, 20)).appendField('Bluetooth bağlantıya yaz');
      stmt(this, C.bt, 'Bluetooth\'a bir bayt yazar.');
    }
  };
  Blockly.Blocks['deneyap_bluetooth_read_ext'] = {
    init: function () {
      this.appendDummyInput().appendField(img(ICON_TERMINAL, 22, 20)).appendField('Bluetooth bağlantı oku');
      out(this, null, C.bt, 'Bluetooth\'tan gelen metni okur.');
    }
  };
  Blockly.Blocks['deneyap_bluetooth_print_ext'] = {
    init: function () {
      this.appendValueInput('TEXT').appendField(img(ICON_TERMINAL, 22, 20)).appendField('Bluetooth bağlantıda göster');
      this.appendDummyInput().appendField('yeni satır').appendField(new Blockly.FieldCheckbox('TRUE'), 'NEWLINE');
      this.setInputsInline(true);
      stmt(this, C.bt, 'Veriyi Bluetooth üzerinden gönderir. "yeni satır" işaretliyse alt satıra geçer.');
    }
  };

  // ==========================================
  // Deneyap LED Matris
  // ==========================================
  Blockly.Blocks['deneyap_matrix_init'] = {
    init: function () {
      this.appendDummyInput()
        .appendField('LED Matris Ayarla')
        .appendField(idDropdown(), 'ID')
        .appendField('Adresi Girin')
        .appendField(new Blockly.FieldTextInput('0x0A'), 'ADDR');
      stmt(this, C.matrix, 'Deneyap 5x7 LED Matris modülünü I2C adresiyle başlatır.');
    }
  };
  Blockly.Blocks['deneyap_matrix_grid'] = {
    init: function () {
      const head = this.appendDummyInput().appendField('   ');
      for (let c = 0; c < 5; c++) head.appendField(` ${c} `);
      for (let r = 0; r < 7; r++) {
        const row = this.appendDummyInput().appendField(String(r));
        for (let c = 0; c < 5; c++) row.appendField(new LedToggle('FALSE'), `P${r}_${c}`);
      }
      out(this, 'String', C.matrix, 'LED matris deseni: kutulara tıklayarak yanacak LED\'leri seçin. Bir değişkene atayıp "LED Matrise Çiz" ile gösterin.');
    }
  };
  Blockly.Blocks['deneyap_matrix_draw_var'] = {
    init: function () {
      this.appendDummyInput()
        .appendField('LED Matrise Çiz')
        .appendField(idDropdown(), 'ID')
        .appendField('Seç')
        .appendField(new Blockly.FieldVariable('i'), 'VAR');
      stmt(this, C.matrix, 'Değişkendeki deseni (desen bloğu) LED matriste gösterir.');
    }
  };
  Blockly.Blocks['deneyap_matrix_pixel_on'] = {
    init: function () {
      this.appendDummyInput().appendField('LED Matriste Yak').appendField(idDropdown(), 'ID');
      this.appendValueInput('ROW').setCheck('Number').appendField('Satır');
      this.appendValueInput('COL').setCheck('Number').appendField('Sütun');
      this.setInputsInline(true);
      stmt(this, C.matrix, 'Satır (0-6) ve sütun (0-4) ile seçilen LED\'i yakar.');
    }
  };
  Blockly.Blocks['deneyap_matrix_row_select'] = {
    init: function () {
      this.appendDummyInput().appendField('LED Matris').appendField(idDropdown(), 'ID');
      this.appendValueInput('ROW').setCheck('Number').appendField('Satır Seç');
      const leds = this.appendDummyInput().appendField('LED Yak');
      for (let c = 0; c < 5; c++) leds.appendField(new LedToggle(c % 2 === 0 ? 'TRUE' : 'FALSE'), `L${c}`);
      this.setInputsInline(true);
      stmt(this, C.matrix, 'Seçilen satırdaki 5 LED\'i işaretlenen kutulara göre yakar.');
    }
  };
  Blockly.Blocks['deneyap_matrix_col_select'] = {
    init: function () {
      this.appendDummyInput().appendField('LED Matris').appendField(idDropdown(), 'ID');
      this.appendValueInput('COL').setCheck('Number').appendField('Sütun Seç');
      const leds = this.appendDummyInput().appendField('LED Yak');
      for (let r = 0; r < 7; r++) leds.appendField(new LedToggle(r % 2 === 0 ? 'TRUE' : 'FALSE'), `L${r}`);
      this.setInputsInline(true);
      stmt(this, C.matrix, 'Seçilen sütundaki 7 LED\'i işaretlenen kutulara göre yakar.');
    }
  };

  // ==========================================
  // Deneyap OLED Ekran (Deneyap_OLED kütüphanesi)
  // ==========================================
  Blockly.Blocks['deneyap_oled_ayarla'] = {
    init: function () {
      this.appendDummyInput()
        .appendField('OLED Ekran Ayarla')
        .appendField(idDropdown(), 'ID')
        .appendField('Adresi Girin')
        .appendField(new Blockly.FieldTextInput('0x7A'), 'ADDR');
      stmt(this, C.oled, 'Deneyap OLED Ekranı I2C adresiyle başlatır.');
    }
  };
  Blockly.Blocks['deneyap_oled_goster_metin'] = {
    init: function () {
      this.appendDummyInput().appendField('OLED Ekranda Göster').appendField(idDropdown(), 'ID');
      this.appendValueInput('ROW').setCheck('Number').appendField('Satır');
      this.appendValueInput('COL').setCheck('Number').appendField('Sütun');
      this.appendValueInput('TEXT').appendField('Metin');
      this.setInputsInline(true);
      stmt(this, C.oled, 'Metni OLED ekranda satır (0-7) ve sütun (0-15) konumuna yazar.');
    }
  };
  Blockly.Blocks['deneyap_oled_kayan'] = {
    init: function () {
      this.appendDummyInput()
        .appendField('OLED Ekranda Kayan Yazı')
        .appendField(idDropdown(), 'ID')
        .appendField('Yön Seç')
        .appendField(new Blockly.FieldDropdown([['Soldan Saga', 'RIGHT'], ['Sagdan Sola', 'LEFT'], ['Durdur', 'STOP']]), 'DIR')
        .appendField('Hız Seç')
        .appendField(
          new Blockly.FieldDropdown([
            ['2', 'Scroll_2Frames'],
            ['3', 'Scroll_3Frames'],
            ['4', 'Scroll_4Frames'],
            ['5', 'Scroll_5Frames'],
            ['25', 'Scroll_25Frames'],
            ['64', 'Scroll_64Frames'],
            ['128', 'Scroll_128Frames'],
            ['256', 'Scroll_256Frames']
          ]),
          'SPEED'
        );
      stmt(this, C.oled, 'OLED ekrandaki yazıyı seçilen yönde kaydırır.');
    }
  };
  Blockly.Blocks['deneyap_oled_goster_veri'] = {
    init: function () {
      this.appendDummyInput().appendField('OLED Ekranda Göster').appendField(idDropdown(), 'ID');
      this.appendValueInput('ROW').setCheck('Number').appendField('Satır');
      this.appendValueInput('COL').setCheck('Number').appendField('Sütun');
      this.appendDummyInput()
        .appendField('Veri Tipi Seç')
        .appendField(new Blockly.FieldDropdown([['Tamsayı', 'INT'], ['Ondalıklı', 'FLOAT'], ['Metin', 'STRING']]), 'TYPE');
      this.appendValueInput('VAL').appendField('Değişken');
      this.setInputsInline(true);
      stmt(this, C.oled, 'Değişkenin değerini OLED ekranda satır ve sütun konumuna yazar.');
    }
  };
  Blockly.Blocks['deneyap_oled_temizle'] = {
    init: function () {
      this.appendDummyInput().appendField('OLED Ekran Temizle').appendField(idDropdown(), 'ID');
      stmt(this, C.oled, 'OLED ekrandaki her şeyi siler.');
    }
  };
}

// ==========================================
// Deneyap Algılayıcılar: blok başlıklarını resmi Deneyap Blok adlarıyla eşle
// (alanlar ve kod üreticileri aynı kalır, yalnızca ilk yazı değişir)
// ==========================================
const DENEYAP_SENSOR_TITLES: Record<string, string> = {
  deneyap_i2c_barometer_init: 'Basınç Ölçer Tanımla',
  deneyap_i2c_barometer_temp: "Basınçölçer'den Sıcaklık Oku (°C)",
  deneyap_i2c_barometer_pressure: "Basınçölçer'den Atmosferik Basınç Oku (hPa)",
  deneyap_i2c_barometer_altitude: "Basınçölçer'den Yükseklik Oku (m)",
  deneyap_i2c_bme280_init: 'Sıcaklık,Nem&Basınç Ölçer Tanımla',
  deneyap_i2c_bme280_temp: "Sıcaklık,Nem&Basınç Ölçer'den Sıcaklık Oku (°C)",
  deneyap_i2c_bme280_humidity: "Sıcaklık,Nem&Basınç Ölçer'den Bağıl Nem Oku",
  deneyap_i2c_bme280_pressure: "Sıcaklık,Nem&Basınç Ölçer'den Basınç Oku (hPa)",
  deneyap_i2c_compass_init: '3-Eksen Kumpas Tanımla',
  deneyap_i2c_compass_read: 'Kumpas  Eksen Seç',
  deneyap_i2c_compass_angle: 'Kumpas Açısı Oku (°)',
  deneyap_i2c_imu6_init: "6-Eksen Ataletsel Ölçüm Birim'i Tanımla",
  deneyap_i2c_imu6_accel: 'İvmeölçer  Eksen',
  deneyap_i2c_imu6_gyro: 'Dönüölçer  Eksen',
  deneyap_i2c_imu6_temp: "6-Eksen Ataletsel Ölçüm Birim'inden Sıcaklık Oku (°C)",
  deneyap_i2c_apds9960_init: 'Hareket, Işık, Renk ve Mesafe Algılama Tanımla',
  deneyap_i2c_apds9960_gesture: 'Hareket Tespiti (Yön)',
  deneyap_i2c_apds9960_color: 'Renk ya da Ortam Işığı Seç',
  deneyap_i2c_apds9960_proximity: 'Yakınlık Tespiti',
  deneyap_i2c_dht_init: 'Sıcaklık&Nem Ölçer Tanımla',
  deneyap_i2c_dht_temp: "Sıcaklık&Nem Ölçer'den Sıcaklık Oku (°C)",
  deneyap_i2c_dht_humidity: "Sıcaklık&Nem Ölçer'den Nem Oku (%)",
  deneyap_i2c_depth_init: 'Derinlik Ölçer Tanımla',
  deneyap_i2c_depth_read: 'Derinlik Ölç',
  deneyap_i2c_smoke_init: 'Duman Dedektörü Tanımla',
  deneyap_i2c_smoke_val: 'Duman Algıla (Analog)',
  deneyap_i2c_smoke_detected: 'Duman Algıla (Dijital) var mı?',
  deneyap_i2c_joystick_init: 'Kumanda Kolu Tanımla',
  deneyap_i2c_joystick_axis: 'Kumanda Kolu Kontrol Et',
  deneyap_i2c_joystick_button: 'Kumanda Kolu Butonu Basılı mı?',
  deneyap_i2c_line_init: 'Çift Kanallı Çizgi Algılayıcı Tanımla',
  deneyap_i2c_line_read: 'Çizgi Algıla',
  deneyap_i2c_line_status: 'Çizgi Algıla',
  deneyap_i2c_vl53l0x_init: 'Mesafe Ölçer ve Işık Algılayıcı Tanımla',
  deneyap_i2c_vl53l0x_dist: 'Yakınlık Algıla (mm)',
  deneyap_i2c_vl53l0x_ambient: 'Işık Yoğunluğu Algıla',
  deneyap_i2c_rain_init: 'Yağmur Algılayıcı Tanımla',
  deneyap_i2c_rain_val: 'Yağmur Algıla (Analog)',
  deneyap_i2c_rain_is_raining: 'Yağmur Algıla (Dijital) yağıyor mu?',
  deneyap_i2c_relay_init: 'Röle Tanımla',
  deneyap_i2c_relay_set: 'Röle Çalıştır',
  deneyap_i2c_soil_init: 'Toprak Nemi Algılayıcı Tanımla',
  deneyap_i2c_soil_read: 'Toprak Nemi Ölç (%)',
  deneyap_i2c_touch_init: 'Dokunmatik Tuş Takımı Tanımla',
  deneyap_i2c_touch_read: 'Tuşu Oku',
  deneyap_i2c_ir_init: 'Kızılötesi Alıcı Verici Tanımla',
  deneyap_i2c_ir_read: 'Kızılötesi Oku',
  deneyap_i2c_ir_send: 'Kızılötesi Gönder',
  deneyap_i2c_pir_init: 'Hareket Algılayıcı Tanımla',
  deneyap_i2c_pir_motion: 'Hareketi Algıla',
  deneyap_i2c_rtc_init: 'Şimdiki Zamanı Tanımla',
  deneyap_i2c_rtc_reset: 'Zamanı Yeniden Ayarla',
  deneyap_i2c_rtc_read: 'Zamanı Göster',
  deneyap_i2c_dcmotor_init: 'DC Motor Sürücü Tanımla',
  deneyap_i2c_dcmotor_drive: 'DC Motor Sür  Motor',
  deneyap_i2c_dcmotor_stop: 'DC Motor Durdur  Motor',
  deneyap_i2c_stepper_init: 'Step Motor Sürücü Tanımla',
  deneyap_i2c_stepper_step: 'Step Motor Sür  Adım',
  deneyap_i2c_uv_init: 'UV Algılayıcı Tanımla',
  deneyap_i2c_uv_read: 'UV/Görünür Işık Algıla (UV İndeksi)',
  deneyap_i2c_mic_init: 'Mikrofon Tanımla',
  deneyap_i2c_mic_read: 'Ses Şiddeti Ölç',
  deneyap_i2c_gps_init: 'GPS Tanımla',
  deneyap_i2c_gps_lat: 'Konum Belirle  Enlem',
  deneyap_i2c_gps_lng: 'Konum Belirle  Boylam',
  deneyap_i2c_gps_speed: 'Konum Belirle  Hız (km/h)',
  deneyap_i2c_gps_sats: 'Konum Belirle  Uydu Sayısı'
};

export function applyDeneyapSensorTitles() {
  for (const [type, title] of Object.entries(DENEYAP_SENSOR_TITLES)) {
    const def = Blockly.Blocks[type];
    if (!def || typeof def.init !== 'function' || def.__titled) continue;
    const original = def.init;
    Blockly.Blocks[type] = {
      ...def,
      __titled: true,
      init: function (this: Blockly.Block) {
        original.call(this);
        const first = this.inputList[0]?.fieldRow.find((f) => f instanceof Blockly.FieldLabel && !f.name);
        if (first) first.setValue(title);
      }
    };
  }
}
