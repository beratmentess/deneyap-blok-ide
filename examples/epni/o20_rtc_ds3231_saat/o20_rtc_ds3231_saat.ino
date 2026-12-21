// Ortaokul: DS3231 gerçek zamanlı saat + LCD (RTClib)
#include <RTClib.h>
#include <LiquidCrystal_I2C.h>
RTC_DS3231 rtc;
LiquidCrystal_I2C lcd(0x27, 16, 2);
void setup() {
  Serial.begin(115200); lcd.init(); lcd.backlight();
  if (!rtc.begin()) Serial.println("RTC bulunamadi");
  if (rtc.lostPower()) rtc.adjust(DateTime(F(__DATE__), F(__TIME__)));
}
void loop() {
  DateTime t = rtc.now();
  char satir1[17], satir2[17];
  snprintf(satir1, sizeof(satir1), "%02d.%02d.%04d", t.day(), t.month(), t.year());
  snprintf(satir2, sizeof(satir2), "%02d:%02d:%02d", t.hour(), t.minute(), t.second());
  lcd.setCursor(0, 0); lcd.print(satir1);
  lcd.setCursor(0, 1); lcd.print(satir2);
  delay(1000);
}
