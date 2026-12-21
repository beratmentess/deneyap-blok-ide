// Lise: Su seviye sensörü ile seviye göstergesi
#define SU A0
#define BUZZER D0
void setup() { Serial.begin(115200); }
void loop() {
  int seviye = analogRead(SU);
  int yuzde = map(seviye, 0, 4095, 0, 100);
  Serial.printf("Su seviyesi: %%%d\n", yuzde);
  if (yuzde > 70) tone(BUZZER, 1200, 200);
  delay(500);
}
