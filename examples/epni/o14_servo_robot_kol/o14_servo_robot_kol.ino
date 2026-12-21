// Ortaokul / Lise: Servo motor ve potansiyometre ile robot kol (ServoESP32 kütüphanesi)
#include <Servo.h>
Servo taban, kol;
void setup() { taban.attach(D0); kol.attach(D1); }
void loop() {
  taban.write(map(analogRead(A0), 0, 4095, 0, 180));
  kol.write(map(analogRead(A1), 0, 4095, 0, 180));
  delay(15);
}
