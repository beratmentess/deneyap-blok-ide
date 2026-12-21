// Ortaokul / Lise: I2C LCD ekran, özel karakter ve kayan yazı
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);   // bazı modüllerde 0x3F
byte kalp[8] = {0b00000, 0b01010, 0b11111, 0b11111, 0b11111, 0b01110, 0b00100, 0b00000};
void setup() {
  lcd.init(); lcd.backlight();
  lcd.createChar(0, kalp);
  lcd.setCursor(0, 0); lcd.print("Merhaba DENEYAP");
  lcd.setCursor(0, 1); lcd.write(0); lcd.print(" EPNI");
  delay(2000);
}
void loop() { lcd.scrollDisplayLeft(); delay(400); }
