// Ortaokul / Lise: Dahili RGB LED renkleri (tüm Deneyap kartlarında çalışır)
// Deneyap Kart / Mini: ayrı LEDR-LEDG-LEDB pinleri (ters mantık), diğer kartlar: adreslenebilir RGBLED
void renk(int r, int g, int b) {
#if defined(LEDR) && defined(LEDG) && defined(LEDB)
  analogWrite(LEDR, 255 - r); analogWrite(LEDG, 255 - g); analogWrite(LEDB, 255 - b);
#else
  rgbLedWrite(RGBLED, r, g, b);
#endif
}
void setup() {}
void loop() {
  renk(255, 0, 0); delay(700);
  renk(0, 255, 0); delay(700);
  renk(0, 0, 255); delay(700);
  renk(255, 255, 0); delay(700);
  renk(0, 255, 255); delay(700);
  renk(255, 0, 255); delay(700);
}
