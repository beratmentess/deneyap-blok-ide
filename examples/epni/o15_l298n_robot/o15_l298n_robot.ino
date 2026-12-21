// Ortaokul / Lise: L298N ile iki DC motorlu robot
#define ENA D0
#define IN1 D1
#define IN2 D4
#define ENB D5
#define IN3 D6
#define IN4 A4
void motorlar(int sol, int sag) {   // -255..255
  digitalWrite(IN1, sol > 0); digitalWrite(IN2, sol < 0); analogWrite(ENA, abs(sol));
  digitalWrite(IN3, sag > 0); digitalWrite(IN4, sag < 0); analogWrite(ENB, abs(sag));
}
void setup() { int p[] = {ENA, IN1, IN2, ENB, IN3, IN4}; for (int i : p) pinMode(i, OUTPUT); }
void loop() {
  motorlar(200, 200);  delay(2000);   // ileri
  motorlar(-200, 200); delay(600);    // sola dön
  motorlar(-200, -200); delay(1500);  // geri
  motorlar(0, 0);      delay(1000);   // dur
}
