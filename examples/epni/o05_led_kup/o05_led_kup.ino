// Ortaokul / Lise: 2x2x2 LED küp (4 sütun anot, 2 kat katot)
int sutun[4] = {D0, D1, D4, D5};
int kat[2] = {D6, A4};
void setup() {
  for (int i = 0; i < 4; i++) pinMode(sutun[i], OUTPUT);
  for (int i = 0; i < 2; i++) { pinMode(kat[i], OUTPUT); digitalWrite(kat[i], HIGH); }
}
void loop() {
  for (int k = 0; k < 2; k++) {
    digitalWrite(kat[k], LOW);
    for (int s = 0; s < 4; s++) { digitalWrite(sutun[s], HIGH); delay(200); digitalWrite(sutun[s], LOW); }
    digitalWrite(kat[k], HIGH);
  }
}
