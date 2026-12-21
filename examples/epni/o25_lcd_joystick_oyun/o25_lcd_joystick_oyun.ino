// Ortaokul 10-11. bölüm: LCD + joystick ile engelden kaçma oyunu
#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);
int oyuncuSatir = 0, engelSutun = 15, engelSatir = 1, skor = 0;
void setup() { lcd.init(); lcd.backlight(); randomSeed(analogRead(A2)); }
void loop() {
  int y = analogRead(A1);
  if (y < 1000) oyuncuSatir = 0; else if (y > 3000) oyuncuSatir = 1;
  lcd.clear();
  lcd.setCursor(0, oyuncuSatir); lcd.print(">");
  lcd.setCursor(engelSutun, engelSatir); lcd.print("#");
  lcd.setCursor(12, 0); lcd.print(skor);
  if (engelSutun == 0) {
    if (engelSatir == oyuncuSatir) {
      lcd.clear(); lcd.print("OYUN BITTI"); lcd.setCursor(0, 1); lcd.print("Skor: "); lcd.print(skor);
      delay(3000); skor = 0;
    } else skor++;
    engelSutun = 15; engelSatir = random(0, 2);
  } else engelSutun--;
  delay(max(80, 300 - skor * 10));
}
