// Lise: 4x4 tuş takımı ile şifreli kilit (Keypad kütüphanesi)
#include <Keypad.h>
const byte SATIR = 4, SUTUN = 4;
char tuslar[SATIR][SUTUN] = {{'1','2','3','A'},{'4','5','6','B'},{'7','8','9','C'},{'*','0','#','D'}};
byte satirPin[SATIR] = {D0, D1, D4, D5};
#if defined(ARDUINO_DYG)   // Deneyap Kart G: D0-D6 ve A0-A5 pinleri var
byte sutunPin[SUTUN] = {D6, A4, A5, A3};
#else
byte sutunPin[SUTUN] = {D6, A4, A5, D7};
#endif
Keypad tusTakimi = Keypad(makeKeymap(tuslar), satirPin, sutunPin, SATIR, SUTUN);
String sifre = "1234", girilen = "";
#define LED_PIN LED_BUILTIN
void setup() { pinMode(LED_PIN, OUTPUT); Serial.begin(115200); }
void loop() {
  char t = tusTakimi.getKey();
  if (!t) return;
  if (t == '#') {
    bool dogru = girilen == sifre;
    Serial.println(dogru ? "Sifre dogru" : "Sifre yanlis");
    digitalWrite(LED_PIN, dogru); girilen = "";
  } else if (t == '*') girilen = "";
  else { girilen += t; Serial.print('*'); }
}
