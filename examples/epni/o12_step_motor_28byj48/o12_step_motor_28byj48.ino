// Ortaokul / Lise: 28BYJ-48 step motor (ULN2003) - Stepper.h
#include <Stepper.h>
const int ADIM_SAYISI = 2048;
Stepper motor(ADIM_SAYISI, D0, D4, D1, D5); // IN1, IN3, IN2, IN4
void setup() { motor.setSpeed(10); }
void loop() {
  motor.step(ADIM_SAYISI);  delay(500);
  motor.step(-ADIM_SAYISI); delay(500);
}
