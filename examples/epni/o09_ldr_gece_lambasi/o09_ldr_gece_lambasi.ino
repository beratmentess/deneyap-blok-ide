// Ortaokul / Lise: LDR ile otomatik gece lambası
#define LDR A0
#define LED_PIN D0
int esik = 1500;
void setup() { pinMode(LED_PIN, OUTPUT); Serial.begin(115200); }
void loop() {
  int isik = analogRead(LDR);
  Serial.println(isik);
  digitalWrite(LED_PIN, isik < esik ? HIGH : LOW);
  delay(100);
}
