// Ortaokul: Seri haberleşme ve rastgele sayı (zar)
void setup() { Serial.begin(115200); randomSeed(analogRead(A0)); }
void loop() {
  if (Serial.available()) {
    String komut = Serial.readStringUntil('\n');
    komut.trim();
    if (komut == "zar") { Serial.print("Zar: "); Serial.println(random(1, 7)); }
    else { Serial.print("Bilinmeyen komut: "); Serial.println(komut); }
  }
}
