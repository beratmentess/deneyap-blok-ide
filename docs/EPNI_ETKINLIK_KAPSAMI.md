# EPNİ Etkinlik Kapsamı (Deneyap Blok IDE)

Bu belge TÜBİTAK Deneyap **Elektronik Programlama ve Nesnelerin İnterneti** Ortaokul ve Lise
kitaplarındaki etkinliklerin IDE'de nasıl yapılacağını gösterir.

- **Blok** sütunu: etkinliğin hangi araç kutusu kategorisinin bloklarıyla kurulduğunu söyler.
- **Örnek sketch** sütunu: `examples/epni/` altındaki, **Kod Yaz** modunda açılıp derlenebilen hazır karşılığıdır.
- Tüm bloklar ve tüm örnekler offline toolchain (arduino-cli 1.6 + deneyap:esp32 2.1.1) ile derlenerek doğrulanmıştır:
  - Bloklar: `node scripts/block-smoke-test/generate.mjs` ve `node scripts/block-smoke-test/compile.mjs cat_`
  - Örnekler: `node scripts/block-smoke-test/compile-examples.mjs`
  - 8 kartın hepsi: `node scripts/block-smoke-test/compile-boards.mjs` (kaldığı yerden devam eder; sıfırdan: `--fresh`)

Örnekler yalnızca **tüm kartlarda bulunan** pinleri kullanır (çıkış: D0, D1, D4, D5, D6, A4, A5; giriş: A0–A3).
Pinler kitaptaki devre şemalarına göre değiştirilebilir; bloklardaki pin listeleri seçili kartın pinlerini gösterir.

## Kart uyumluluğu

35 kitap örneği + 24 blok kategorisi, 8 kartın her birinde derlendi (toplam 472 derleme):

| Kart | İşlemci | Bluetooth | Kitap örnekleri | Blok kategorileri |
|---|---|---|---|---|
| Deneyap Kart | ESP32 | Klasik | 35/35 | 24/24 |
| Deneyap Kart 1A | ESP32 | Klasik | 35/35 | 23/24 (dahili mikrofon yok) |
| Deneyap Kart 1A v2 | ESP32-S3 | BLE | 35/35 | 23/24 (dahili mikrofon yok) |
| Deneyap Kart 1A v3 | ESP32-S3 | BLE | 35/35 | 23/24 (dahili mikrofon yok) |
| Deneyap Kart v2 | ESP32-S3 | BLE | 35/35 | 23/24 (dahili mikrofon yok) |
| Deneyap Kart G | ESP32-C3 | BLE | 35/35 | 23/24 (dahili mikrofon yok) |
| Deneyap Mini | ESP32-S2 | Yok | 33/35 (2 Bluetooth örneği) | 22/24 (Bluetooth, dahili mikrofon) |
| Deneyap Mini v2 | ESP32-S2 | Yok | 33/35 (2 Bluetooth örneği) | 22/24 (Bluetooth, dahili mikrofon) |

Hata veren derlemelerin tamamı donanım sınırıdır ve IDE bunları Türkçe bir mesajla bildirir.
"Deneyap Algılayıcılar" kategorisi, mikrofon bloğu çıkarıldığında 1A, Mini v2, Kart G ve Kart v2'de de derlenir.

- **Bluetooth**: `libraries/DeneyapBluetooth` aynı blok/kodla ESP32'de klasik Bluetooth, S3/C3'te BLE (Nordic UART) kullanır.
  BLE kartlarda telefonla eşleştirme yapılmaz; Serial Bluetooth Terminal (BLE), nRF Connect gibi BLE uygulamalarıyla bağlanılır.
  Mini ve Mini v2'nin işlemcisinde (ESP32-S2) Bluetooth donanımı yoktur.
- **Dahili mikrofon** yalnızca ilk Deneyap Kart'ta vardır; diğer kartlarda harici analog ses sensörü (KY-038) kullanılır.
- **Dahili RGB LED** tüm kartlarda aynı bloklarla çalışır (Kart/Mini: ayrı R-G-B pinleri, diğerleri: adreslenebilir LED).

## Ortaokul

| Etkinlik | Blok kategorileri | Kütüphane | Örnek sketch |
|---|---|---|---|
| LED yakıp söndürme | Deneyap, Giriş/Çıkış, Zaman | – | `o01_led_yakip_sondurme` |
| Flip-flop | Giriş/Çıkış, Zaman | – | `o02_flip_flop` |
| Trafik lambası | Giriş/Çıkış, Zaman, Fonksiyon | – | `o03_trafik_lambasi` |
| Buzzer ile nota / melodi | Ses, Dizi, Döngü | – | `o04_buzzer_melodi` |
| LED küp | Giriş/Çıkış, Dizi, Döngü | – | `o05_led_kup` |
| Buton ile LED | Giriş/Çıkış (pull-up oku), Mantık | – | `o06_buton_led` |
| RGB LED | RGB Led, Giriş/Çıkış (PWM) | – | `o07_rgb_led` |
| Potansiyometre / PWM | Giriş/Çıkış (analog oku/yaz), Matematik (map) | – | `o08_potansiyometre_pwm` |
| LDR gece lambası | Giriş/Çıkış, Mantık | – | `o09_ldr_gece_lambasi` |
| Transistör + DC motor | Giriş/Çıkış (PWM) | – | `o10_transistor_dc_motor` |
| Seri haberleşme, rastgele sayı | Seri İletişim, Matematik (rastgele) | – | `o11_seri_haberlesme_rastgele` |
| Step motor (28BYJ-48) | Step Motor | Stepper | `o12_step_motor_28byj48` |
| Joystick | Giriş/Çıkış (analog oku) | – | `o13_joystick` |
| Servo, robot kol | Servo | ESP32Servo (bloklar) / ServoESP32Fix (Servo.h) | `o14_servo_robot_kol` |
| L298N motor sürücü / robot | Step Motor (L298N blokları) | – | `o15_l298n_robot` |
| HC-SR04 mesafe / park sensörü | Algılayıcılar (ultrasonik), Ses | (yerleşik) / HCSR04 | `o16_hcsr04_mesafe` |
| IR sensörlü çizgi izleyen robot | Giriş/Çıkış, L298N | – | `o17_cizgi_izleyen_robot` |
| I2C LCD, özel karakter, kayan yazı | LCD I2C | LiquidCrystal I2C | `o18_lcd_i2c` |
| DHT11 sıcaklık/nem | Algılayıcılar (DHT11), LCD I2C | DHT sensor library / DHT11 | `o19_dht11_sicaklik_nem` |
| DS3231 saat | Saat (RTC), LCD I2C | RTClib | `o20_rtc_ds3231_saat` |
| PIR hareket alarmı | Giriş/Çıkış, Ses | – | `o21_pir_hareket_alarm` |
| Gaz / alev sensörü | Giriş/Çıkış, Ses | – | `o22_gaz_alev_sensoru` |
| Adafruit IO (MQTT) | Nesnelerin İnterneti (WiFi, MQTT bağlan kullanıcı/anahtar) | PubSubClient | `o23_adafruit_io_mqtt` |
| Renk sensörü + dokunmatik + Bluetooth (bonibon) | Algılayıcılar (TCS34725), Bluetooth | Adafruit TCS34725 | `o24_renk_sensoru_bonibon` |
| 10–11. bölüm: LCD + joystick oyunu (metin kod) | Kod Yaz modu | LiquidCrystal I2C | `o25_lcd_joystick_oyun` |

## Lise

Lise kitabı etkinlikleri Arduino IDE metin kodu ile anlatılır; hepsi **Kod Yaz** modunda yazılıp
derlenebilir. Çoğunun blok karşılığı da vardır.

| Etkinlik | Blok kategorileri | Kütüphane | Örnek sketch |
|---|---|---|---|
| LED, flip-flop, trafik lambası, LED küp | Giriş/Çıkış, Zaman | – | `o01`–`o05` |
| Buzzer şarkıları | Ses | – | `o04_buzzer_melodi` |
| Potansiyometre, buton, RGB, LDR, transistör | Giriş/Çıkış, RGB Led | – | `o06`–`o10` |
| HC-SR04 (`UltraSonicDistanceSensor`) | Algılayıcılar | HCSR04 | `o16_hcsr04_mesafe` |
| KY-038 ses sensörü | Giriş/Çıkış | – | `l01_ky038_ses_sensoru` |
| 7 segment gösterge | Giriş/Çıkış, Dizi | – | `l02_yedi_segment` |
| LCD I2C (özel karakter, farklı adresler) | LCD I2C | LiquidCrystal I2C | `o18_lcd_i2c` |
| DC motor / L298N | L298N | – | `o15_l298n_robot` |
| Servo (`Servo.h`, ServoESP32) | Servo | ServoESP32Fix (ServoESP32 1.1.1 ESP32 çekirdek 3.x ile derlenmediği için) | `o14_servo_robot_kol` |
| Step motor 28BYJ-48 | Step Motor | Stepper | `o12_step_motor_28byj48` |
| Bluetooth robot | Bluetooth, L298N | BluetoothSerial (çekirdek) | `l03_bluetooth_robot` |
| IR çizgi izleyen robot | Giriş/Çıkış, L298N | – | `o17_cizgi_izleyen_robot` |
| DHT11 (`DHT11.h`) | Algılayıcılar | DHT11 | `o19_dht11_sicaklik_nem` |
| WiFi + ThingSpeak (HTTPClient) | Nesnelerin İnterneti (WiFi bağlan, **HTTP GET**) | HTTPClient (çekirdek) | `l04_thingspeak_wifi` |
| ThingSpeak kütüphanesi | Kod Yaz modu | ThingSpeak | `l05_thingspeak_kutuphane` |
| Eğim sensörü | Giriş/Çıkış | – | `l06_egim_sensoru` |
| PIR | Giriş/Çıkış | – | `o21_pir_hareket_alarm` |
| RFID (MFRC522) kapı kilidi | RFID, Servo | MFRC522 | `l07_rfid_kapi` |
| Tuş takımı şifreli kilit | Tuş Takımı | Keypad | `l08_keypad_sifre` |
| Su seviye sensörü | Giriş/Çıkış | – | `l09_su_seviyesi` |
| Gaz sensörü | Giriş/Çıkış | – | `o22_gaz_alev_sensoru` |
| IR kumanda | Kızılötesi | IRremoteESP8266 | `l10_kizilotesi_kumanda` |

## Bilinen sınırlamalar

- Aynı sınıf adını tanımlayan kütüphaneler aynı sketch'te birlikte kullanılamaz:
  Deneyap Dokunmatik Tuş Takımı ↔ Keypad (`Keypad`), Deneyap Servo ↔ ServoESP32Fix ↔ ESP32Servo (`Servo`),
  Deneyap Çift Kanallı Motor Sürücü ↔ Stepper (`Stepper`), Deneyap Gerçek Zamanlı Saat ↔ RTClib (`DateTime`).
  Bir projede bu çiftlerden yalnızca birinin bloklarını kullanın.
- Deneyap GPS bloğunda hız ve uydu sayısı kütüphanede olmadığı için 0 döner.
- Deneyap 5x7 LED matris parlaklık ayarını desteklemez.
- Deneyap Kart ve Kart 1A, USB kimliğinden ayırt edilemez (genel amaçlı USB yongası); bu iki kartta kart seçimi elle yapılır.
  Diğer kartlar takıldığında port ve kart seçimi otomatik yapılır.
- WiFi / MQTT / ThingSpeak etkinlikleri derlenir, ancak çalışmak için internet bağlantısı ve hesap anahtarları gerekir.
