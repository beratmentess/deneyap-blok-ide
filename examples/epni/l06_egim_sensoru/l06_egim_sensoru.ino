// Lise: Eğim (tilt) sensörü
#define EGIM D6
#define LED_PIN D0
void setup() { pinMode(EGIM, INPUT_PULLUP); pinMode(LED_PIN, OUTPUT); Serial.begin(115200); }
void loop() {
  bool egik = digitalRead(EGIM) == LOW;
  digitalWrite(LED_PIN, egik);
  Serial.println(egik ? "Egik" : "Duz");
  delay(100);
}
