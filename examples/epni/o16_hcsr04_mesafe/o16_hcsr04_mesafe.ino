// Ortaokul / Lise: HC-SR04 ultrasonik mesafe (HCSR04 kütüphanesi) + park sensörü buzzer
#include <HCSR04.h>
#define BUZZER D5
UltraSonicDistanceSensor mesafeSensoru(D0, D1); // TRIG, ECHO
void setup() { Serial.begin(115200); }
void loop() {
  double cm = mesafeSensoru.measureDistanceCm();
  Serial.print("Mesafe: "); Serial.print(cm); Serial.println(" cm");
  if (cm > 0 && cm < 20) tone(BUZZER, 1000, 100);
  delay(cm > 0 && cm < 20 ? (int)(cm * 10) : 300);
}
