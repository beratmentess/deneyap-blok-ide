// Ortaokul / Lise: MQ-2 gaz sensörü ve alev sensörü
#define GAZ A0
#define ALEV A1
#define BUZZER D0
int gazEsik = 2000;
void setup() { pinMode(ALEV, INPUT); Serial.begin(115200); }
void loop() {
  int gaz = analogRead(GAZ);
  bool alev = digitalRead(ALEV) == LOW; // çoğu modülde alev algılanınca LOW
  Serial.printf("Gaz=%d Alev=%s\n", gaz, alev ? "VAR" : "yok");
  if (gaz > gazEsik || alev) tone(BUZZER, 2000, 200);
  delay(300);
}
