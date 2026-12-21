// Ortaokul: Flip-flop (iki LED sırayla)
#define LED1 D0
#define LED2 D1
void setup() { pinMode(LED1, OUTPUT); pinMode(LED2, OUTPUT); }
void loop() {
  digitalWrite(LED1, HIGH); digitalWrite(LED2, LOW);  delay(500);
  digitalWrite(LED1, LOW);  digitalWrite(LED2, HIGH); delay(500);
}
