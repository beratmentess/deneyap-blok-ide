// Ortaokul / Lise: Transistör ile DC motor hız kontrolü (PWM)
#define MOTOR D0
void setup() {}
void loop() {
  for (int h = 0; h <= 255; h += 5) { analogWrite(MOTOR, h); delay(40); }
  for (int h = 255; h >= 0; h -= 5) { analogWrite(MOTOR, h); delay(40); }
  delay(1000);
}
