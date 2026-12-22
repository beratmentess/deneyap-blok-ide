# Üçüncü Taraf Lisansları

Deneyap Blok IDE'nin kendi kodu [MIT Lisansı](LICENSE) ile dağıtılır. Kurulum paketi, aşağıda listelenen ve **kendi lisansları geçerli olan** başka yazılımları da içerir. MIT Lisansı bu yazılımları kapsamaz.

- İncelenen paket: Deneyap Blok IDE 1.1.0, Windows x64 (22 Aralık 2026)
- Lisans metinleri: [`lisanslar/`](lisanslar/) klasörü ve her bileşenin kendi klasörü
- `toolchain/` ile başlayan yollar, kurulu uygulamada `resources/toolchain/` altındadır.

Bu belge hukuki danışmanlık değildir.

## 1. GPL ve LGPL bileşenlerinin kaynak kodu

Aşağıdaki programlar değiştirilmeden, geliştiricilerinin yayımladığı hâliyle dağıtılır. Kaynak kodları ücretsiz olarak şu adreslerdedir:

| Bileşen | Sürüm | Lisans | Kaynak kod |
|---|---|---|---|
| arduino-cli | 1.6.0 | GPL-3.0 | https://github.com/arduino/arduino-cli/tree/v1.6.0 |
| dfu-discovery | 0.1.2 | GPL-3.0 | https://github.com/arduino/dfu-discovery/tree/v0.1.2 |
| mdns-discovery | 1.1.0 | GPL-3.0 | https://github.com/arduino/mdns-discovery/tree/v1.1.0 |
| serial-discovery | 1.5.2 | GPL-3.0 | https://github.com/arduino/serial-discovery/tree/v1.5.2 |
| serial-monitor | 0.15.0 | GPL-3.0 | https://github.com/arduino/serial-monitor/tree/v0.15.0 |
| ctags (Arduino) | 5.8-arduino12 | GPL (sürüm belirtilmemiş, GPL-2.0 metniyle) | https://github.com/arduino/ctags/tree/v5.8-arduino12 |
| dfu-util (Arduino) | 0.11.0-arduino5 | GPL-2.0 veya sonrası | https://dfu-util.sourceforge.net/ ve https://github.com/arduino/dfu-util (bkz. bölüm 7) |
| esptool, espefuse, espsecure, esp_rfc2217_server | 5.3.1 | GPL-2.0 veya sonrası | https://github.com/espressif/esptool/tree/v5.3.1 |
| GCC (Xtensa ve RISC-V) | 14.2.0, esp-14.2.0_20260121 | GPL-3.0 veya sonrası; çalışma zamanı kitaplıkları GCC Runtime Library Exception ile | https://github.com/espressif/gcc/tree/esp-14.2.0_20260121 |
| GNU Binutils | 2.43.1 | GPL-3.0 veya sonrası | https://github.com/espressif/binutils-gdb/tree/esp-2.43.1_20260121 |
| Derleyicinin derleme betikleri (crosstool-NG) | esp-14.2.0_20260121 | GPL-2.0 veya sonrası | https://github.com/espressif/crosstool-NG/tree/esp-14.2.0_20260121 |
| Deneyap Arduino çekirdeği | 2.1.1 | LGPL-2.1 (bazı dosyalar Apache-2.0) | https://github.com/deneyapkart/deneyapkart-arduino-core/tree/2.1.1 (kaynak pakette de var) |
| 7-Zip SFX modülü (kurulum dosyasının açıcısı) | 7-Zip | LGPL-2.1 veya sonrası | https://github.com/ip7z/7zip ve https://www.7-zip.org |

Derleyicinin içindeki yardımcı kitaplıklar GMP 6.3.0, MPFR 4.2.1, MPC 1.3.1 (LGPL), ISL 0.26 (MIT), zlib 1.3.1 ve Zstandard 1.5.6'dır. Lisansları `toolchain/data/packages/deneyap/tools/esp-x32/2601/share/licenses/` ve `.../esp-rv32/2601/share/licenses/` klasörlerindedir.

## 2. Uygulama (Electron ve JavaScript)

| Bileşen | Sürüm | Lisans |
|---|---|---|
| Electron | 45.4.1 | MIT (`LICENSE.electron.txt`) |
| Chromium, FFmpeg ve Electron'un diğer parçaları | Electron ile gelen | Çeşitli (`LICENSES.chromium.html`) |
| blockly | 13.5.1 | Apache-2.0 |
| @blockly/field-colour, @blockly/field-grid-dropdown | 13.5.1 | Apache-2.0 |
| react, react-dom | 19.3.1 | MIT |
| scheduler | 0.28.0 | MIT |
| lucide-react | 1.76.0 | ISC (bazı simgeler MIT, Feather) |
| serialport ve @serialport/* | 13.0.0 (ana paket ve bindings-cpp) | MIT |
| debug | 4.4.0 | MIT |
| ms | 2.1.3 | MIT |
| node-addon-api | 8.3.0 | MIT |
| node-gyp-build | 4.8.4 | MIT |

serialport, debug, ms, node-addon-api ve node-gyp-build paketlerinin lisans metinleri `app.asar` içinde kendi klasörlerindedir.

## 3. ESP32 yazılım kitaplıkları (derlenmiş)

`esp32-libs`, `esp32s2-libs`, `esp32s3-libs`, `esp32c3-libs` 3.3.11; ESP-IDF 5.5.5 temellidir. Bileşenlerin tam listesi her klasördeki `versions.txt` dosyasındadır.

| Bileşen | Lisans |
|---|---|
| ESP-IDF | Apache-2.0; içindeki parçalar için [`ESP-IDF-COPYRIGHT.rst`](lisanslar/ESP-IDF-COPYRIGHT.rst) |
| Newlib | BSD türü ve benzeri ([metin](lisanslar/newlib.txt)) |
| Espressif bileşenlerinin çoğu (esp-dsp, esp-nn, esp-tflite-micro, esp_matter, esp_rainmaker, mdns, esp32-camera vb.) | Apache-2.0 |
| chmorgan/esp-libhelix-mp3 1.0.3 | Bileşen kaydında Apache-2.0 |
| cbor, jsmn, cjson, dl_fft, littlefs | MIT |
| libsodium | ISC |
| **esp-zboss-lib 1.6.4** (Zigbee) | Özel lisans: kaynak kapalıdır; tersine mühendislik ve değiştirme yasaktır ([metin](lisanslar/espressif-esp-zboss-lib.txt)) |
| **esp-sr 2.4.6, esp_video 2.3.0** (yalnızca ESP32-S3) | "ESPRESSIF MIT": yalnızca Espressif ürünlerinde kullanım izni ([esp-sr](lisanslar/espressif-esp-sr.txt), [esp_video](lisanslar/espressif-esp_video.txt)) |

## 4. Yardımcı araçlar

| Bileşen | Sürüm | Lisans |
|---|---|---|
| mklittlefs | 4.0.2 | MIT |
| mkspiffs | 0.2.3 | MIT |

## 5. Arduino kütüphaneleri

`toolchain/user/libraries/` altında kaynak kod olarak dağıtılır.

| Kütüphane | Sürüm | Lisans |
|---|---|---|
| Adafruit BusIO | 1.17.4 | MIT |
| Adafruit GFX Library | 2.0.1 | BSD |
| Adafruit NeoPixel | 1.16.0 | LGPL-3.0 veya sonrası |
| Adafruit SSD1306 | 2.5.18 | BSD |
| Adafruit TCS34725 | 1.4.4 | BSD |
| Adafruit Unified Sensor | 1.2.0 | Apache-2.0 |
| DHT sensor library | 1.4.7 | MIT |
| DHT11 | 2.1.0 | MIT |
| ESP32Servo | 6.0.0 | LGPL-2.1 veya sonrası (dosya başlıklarında) |
| HCSR04 | 2.0.0 | MIT |
| IRremoteESP8266 | 2.9.0 | LGPL-2.1 |
| Keypad | 3.1.1 | LICENSE dosyası GPL-3.0, kaynak dosya başlıkları LGPL-2.1 |
| **LiquidCrystal I2C** | 1.1.2 | **Pakette lisans bilgisi yok** (bkz. bölüm 7) |
| MFRC522 | 1.4.12 | Unlicense (kamu malı) |
| PubSubClient | 2.8 | MIT |
| RTClib | 2.1.4 | MIT |
| ServoESP32Fix | 1.1.3 | MIT |
| Stepper | 1.1.3 | LGPL-2.1 veya sonrası (README ve dosya başlıklarında) |
| **ThingSpeak** | 2.1.1 | MathWorks lisansı: yalnızca MathWorks ürün ve hizmetleriyle kullanım |
| Deneyap Gercek Zamanli Saat | 1.0.2 | GPL-3.0 |
| Deneyap Hoparlor | 1.0.3 | GPL-3.0 |
| Deneyap OLED Ekran | 1.0.6 | GPL-2.0 |
| Deneyap GPS ve GLONASS Konum Belirleyici | 1.0.4 | LGPL-2.1 |
| Deneyap Renk Donusturme | 1.0.1 | Apache-2.0 |
| Deneyap Hareket Isik Renk Algilayici Mesafe Olcer | 1.0.2 | BSD |
| Deneyap Ultraviyole Isik Algilayici | 1.0.3 | BSD |
| Deneyap 5x7 LED Matris | 1.1.0 | MIT |
| Deneyap 6 Eksen Alaletsel Olcum Birimi | 1.0.2 | MIT |
| Deneyap 9-Eksen Ataletsel Olcum Birimi | 1.1.0 | MIT |
| Deneyap Basinc Olcer | 1.0.3 | MIT |
| Deneyap Cift Kanalli Cizgi Algilayici | 1.1.1 | MIT |
| Deneyap Cift Kanalli Motor Surucu | 1.1.2 | MIT |
| Deneyap Derinlik Olcer | 1.0.4 | MIT |
| Deneyap Dokunmatik Tus Takimi | 1.0.4 | MIT |
| Deneyap Duman Dedektoru | 1.0.2 | MIT |
| Deneyap Hareket Algilama | 1.0.2 | MIT |
| Deneyap Kizilotesi Alici Verici | 1.0.4 | MIT |
| Deneyap Kumanda Kolu | 1.0.2 | MIT |
| Deneyap Mesafe Olcer Isik Algilayici | 1.0.2 | MIT |
| Deneyap Role | 1.0.3 | MIT |
| Deneyap Servo | 1.1.1 | MIT |
| Deneyap Sicaklik Nem Basinc Olcer | 1.0.3 | MIT |
| Deneyap Sicaklik Nem Olcer | 2.0.1 | MIT |
| Deneyap Toprak Nemi Olcer | 1.0.4 | MIT |
| Deneyap Yagmur Algilayici | 1.0.4 | MIT |

## 6. Karta yüklenen programlar

Uygulamayla derlenen programlar yukarıdaki kütüphaneleri içerebilir. Programı yalnızca kendi kartınızda kullanmanız ek bir yükümlülük getirmez. Derlenmiş programı (`.bin`) başkalarına dağıtırsanız kullandığınız kütüphanelerin lisansları geçerli olur. Özellikle Deneyap OLED Ekran, Deneyap Gercek Zamanli Saat, Deneyap Hoparlor ve Keypad GPL metniyle dağıtıldığından, bunları içeren programların kaynak kodunu da paylaşmanız gerekebilir.

## 7. Netleşmemiş noktalar

- **LiquidCrystal I2C 1.1.2:** Paketteki dosyalarda lisans bildirimi bulunamadı. Projenin taşındığı https://gitlab.com/tandembyte/LCD_I2C deposu GPL-3.0 veya sonrası olarak işaretlidir; bunun 1.1.2 sürümünü kapsadığı doğrulanamadı.
- **Keypad 3.1.1:** LICENSE dosyası ile kaynak başlıkları farklı lisans belirtir. Güvenli yorum olarak GPL-3.0 varsayılmalıdır.
- **dfu-util 0.11.0-arduino5:** Arduino deposunda bu derlemeye ait etiket bulunamadı (en yakını `v0.11-arduino6`). Birebir kaynak eşleşmesi doğrulanamadı.
- **esptool ve çekirdekteki `gen_esp32part.exe` gibi `.exe` araçlar:** İçlerinde Python ve başka Python paketleri gömülüdür; bunlar tek tek listelenemedi.
- **dl_fft 0.6.0:** Bileşen kaydında MIT yazar, ancak kayıttaki lisans metni açılmıyor. Eklenen metin Espressif'in esp-dl deposundan alınmıştır.
- **ESP-IDF alt bileşenleri:** Lisans özeti Espressif'in belgesinden alınmıştır; her alt bileşenin tam metni bu pakete eklenmemiştir.

## 8. Ad ve logolar

Deneyap adı ve logosu T3 Vakfı'na aittir ve yukarıdaki lisansların kapsamında değildir. Bu proje resmî Deneyap Blok uygulaması değildir.
