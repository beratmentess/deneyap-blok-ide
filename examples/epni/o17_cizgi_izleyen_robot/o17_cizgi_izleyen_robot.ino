// Ortaokul / Lise: İki IR sensörlü çizgi izleyen robot (L298N)
#define SOL_SENSOR A0
#define SAG_SENSOR A1
#define ENA D0
#define IN1 D1
#define IN2 D4
#define ENB D5
#define IN3 D6
#define IN4 A4
void motorlar(int sol, int sag) {
  digitalWrite(IN1, sol > 0); digitalWrite(IN2, sol < 0); analogWrite(ENA, abs(sol));
  digitalWrite(IN3, sag > 0); digitalWrite(IN4, sag < 0); analogWrite(ENB, abs(sag));
}
void setup() {
  pinMode(SOL_SENSOR, INPUT); pinMode(SAG_SENSOR, INPUT);
  int p[] = {ENA, IN1, IN2, ENB, IN3, IN4}; for (int i : p) pinMode(i, OUTPUT);
}
void loop() {
  bool sol = digitalRead(SOL_SENSOR), sag = digitalRead(SAG_SENSOR); // 1 = siyah çizgi
  if (!sol && !sag) motorlar(180, 180);
  else if (sol && !sag) motorlar(0, 180);
  else if (!sol && sag) motorlar(180, 0);
  else motorlar(0, 0);
}
