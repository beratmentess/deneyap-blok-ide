// Lise: KY-038 ses sensörü ile alkışla LED yakma
#define SES_DIJITAL A1
#define SES_ANALOG A0
#define LED_PIN D0
bool durum = false;
void setup() { pinMode(SES_DIJITAL, INPUT); pinMode(LED_PIN, OUTPUT); Serial.begin(115200); }
void loop() {
  Serial.println(analogRead(SES_ANALOG));
  if (digitalRead(SES_DIJITAL) == HIGH) { durum = !durum; digitalWrite(LED_PIN, durum); delay(300); }
}
