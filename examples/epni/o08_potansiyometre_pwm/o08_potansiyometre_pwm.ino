// Ortaokul / Lise: Potansiyometre ile LED parlaklığı (ADC + PWM)
#define POT A0
#define LED_PIN D0
void setup() { Serial.begin(115200); }
void loop() {
  int deger = analogRead(POT);              // 0-4095
  int parlaklik = map(deger, 0, 4095, 0, 255);
  analogWrite(LED_PIN, parlaklik);
  Serial.println(deger);
  delay(20);
}
