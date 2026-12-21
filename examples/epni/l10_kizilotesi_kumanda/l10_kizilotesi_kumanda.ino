// Lise / Ortaokul: IR kumanda ile LED kontrolü (IRremoteESP8266)
#include <IRrecv.h>
#include <IRutils.h>
IRrecv irAlici(A0);
decode_results sonuc;
#define LED_PIN D0
void setup() { Serial.begin(115200); irAlici.enableIRIn(); pinMode(LED_PIN, OUTPUT); }
void loop() {
  if (irAlici.decode(&sonuc)) {
    Serial.println(resultToHexidecimal(&sonuc));
    digitalWrite(LED_PIN, !digitalRead(LED_PIN));
    irAlici.resume();
  }
}
