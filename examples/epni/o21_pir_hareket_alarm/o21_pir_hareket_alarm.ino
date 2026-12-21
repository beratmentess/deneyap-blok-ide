// Ortaokul / Lise: PIR hareket sensörü ile alarm
#define PIR A0
#define BUZZER D0
#define LED_PIN D1
void setup() { pinMode(PIR, INPUT); pinMode(LED_PIN, OUTPUT); Serial.begin(115200); }
void loop() {
  if (digitalRead(PIR) == HIGH) {
    Serial.println("Hareket algilandi!");
    digitalWrite(LED_PIN, HIGH); tone(BUZZER, 1500, 500); delay(500);
  } else {
    digitalWrite(LED_PIN, LOW);
  }
  delay(100);
}
