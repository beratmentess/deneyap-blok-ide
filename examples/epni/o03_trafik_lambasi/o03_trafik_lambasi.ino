// Ortaokul: Trafik lambası
#define KIRMIZI D0
#define SARI    D1
#define YESIL   D4
void setup() { pinMode(KIRMIZI, OUTPUT); pinMode(SARI, OUTPUT); pinMode(YESIL, OUTPUT); }
void yak(int k, int s, int y, int ms) { digitalWrite(KIRMIZI, k); digitalWrite(SARI, s); digitalWrite(YESIL, y); delay(ms); }
void loop() {
  yak(HIGH, LOW, LOW, 5000);
  yak(HIGH, HIGH, LOW, 1500);
  yak(LOW, LOW, HIGH, 5000);
  yak(LOW, HIGH, LOW, 1500);
}
