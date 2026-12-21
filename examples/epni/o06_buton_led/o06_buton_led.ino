// Ortaokul / Lise: Buton ile LED kontrolü (dahili GPKEY veya harici buton)
#define BUTON GPKEY   // kart üzerindeki buton (tüm Deneyap kartlarında var)
#define LED_PIN D0
void setup() { pinMode(BUTON, INPUT_PULLUP); pinMode(LED_PIN, OUTPUT); Serial.begin(115200); }
void loop() {
  bool basili = digitalRead(BUTON) == LOW;
  digitalWrite(LED_PIN, basili ? HIGH : LOW);
  Serial.println(basili ? "Basildi" : "Birakildi");
  delay(50);
}
