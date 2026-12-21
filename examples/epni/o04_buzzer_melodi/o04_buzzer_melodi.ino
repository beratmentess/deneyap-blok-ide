// Ortaokul / Lise: Buzzer ile nota ve melodi
#define BUZZER D0
int notalar[] = {262, 294, 330, 349, 392, 440, 494, 523};
void setup() {}
void loop() {
  for (int i = 0; i < 8; i++) { tone(BUZZER, notalar[i], 300); delay(350); }
  noTone(BUZZER);
  delay(1000);
}
