// Lise: WiFi + ThingSpeak'e HTTP ile veri gönderme (WiFi.h + HTTPClient.h)
#include <WiFi.h>
#include <HTTPClient.h>
const char* WIFI_AD = "AgAdi";
const char* WIFI_SIFRE = "Sifre";
String apiKey = "THINGSPEAK_YAZMA_ANAHTARI";
void setup() {
  Serial.begin(115200);
  WiFi.begin(WIFI_AD, WIFI_SIFRE);
  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }
  Serial.println(WiFi.localIP());
}
void loop() {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    String url = "http://api.thingspeak.com/update?api_key=" + apiKey + "&field1=" + String(analogRead(A0));
    http.begin(url);
    int kod = http.GET();
    Serial.printf("HTTP kodu: %d\n", kod);
    http.end();
  }
  delay(20000); // ThingSpeak ücretsiz hesapta en az 15 sn
}
