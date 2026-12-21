// Lise: ThingSpeak kütüphanesi ile DHT11 verisi gönderme
#include <WiFi.h>
#include <ThingSpeak.h>
#include <DHT11.h>
WiFiClient istemci;
DHT11 dht11(D0);
unsigned long kanalNo = 0000000;
const char* yazmaAnahtari = "THINGSPEAK_YAZMA_ANAHTARI";
void setup() {
  Serial.begin(115200);
  WiFi.begin("AgAdi", "Sifre");
  while (WiFi.status() != WL_CONNECTED) delay(500);
  ThingSpeak.begin(istemci);
}
void loop() {
  int t = 0, h = 0;
  if (dht11.readTemperatureHumidity(t, h) == 0) {
    ThingSpeak.setField(1, t);
    ThingSpeak.setField(2, h);
    Serial.println(ThingSpeak.writeFields(kanalNo, yazmaAnahtari));
  }
  delay(20000);
}
