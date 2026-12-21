// Ortaokul / Lise: DHT11 sıcaklık ve nem (DHT11 kütüphanesi) + LCD
#include <DHT11.h>
#include <LiquidCrystal_I2C.h>
DHT11 dht11(D0);
LiquidCrystal_I2C lcd(0x27, 16, 2);
void setup() { Serial.begin(115200); lcd.init(); lcd.backlight(); }
void loop() {
  int sicaklik = 0, nem = 0;
  int sonuc = dht11.readTemperatureHumidity(sicaklik, nem);
  if (sonuc == 0) {
    lcd.clear();
    lcd.setCursor(0, 0); lcd.print("Sicaklik: "); lcd.print(sicaklik); lcd.print("C");
    lcd.setCursor(0, 1); lcd.print("Nem: %"); lcd.print(nem);
    Serial.printf("%d C, %%%d\n", sicaklik, nem);
  } else {
    Serial.println(DHT11::getErrorString(sonuc));
  }
  delay(2000);
}
