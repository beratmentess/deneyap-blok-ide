// Ortaokul: Adafruit IO'ya MQTT ile veri gönderme ve LED kontrolü (PubSubClient)
#include <WiFi.h>
#include <PubSubClient.h>
const char* WIFI_AD = "AgAdi";
const char* WIFI_SIFRE = "Sifre";
const char* AIO_KULLANICI = "kullanici_adi";
const char* AIO_ANAHTAR = "aio_anahtar";
WiFiClient wifiIstemci;
PubSubClient mqtt(wifiIstemci);
#define LED_PIN LED_BUILTIN
void mesajGeldi(char* konu, byte* veri, unsigned int uzunluk) {
  String mesaj; for (unsigned int i = 0; i < uzunluk; i++) mesaj += (char)veri[i];
  digitalWrite(LED_PIN, mesaj == "ON" || mesaj == "1" ? HIGH : LOW);
}
void baglan() {
  while (!mqtt.connected()) {
    if (mqtt.connect("deneyap-kart", AIO_KULLANICI, AIO_ANAHTAR)) {
      mqtt.subscribe((String(AIO_KULLANICI) + "/feeds/led").c_str());
    } else delay(2000);
  }
}
void setup() {
  pinMode(LED_PIN, OUTPUT); Serial.begin(115200);
  WiFi.begin(WIFI_AD, WIFI_SIFRE);
  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }
  mqtt.setServer("io.adafruit.com", 1883);
  mqtt.setCallback(mesajGeldi);
}
unsigned long sonGonderim = 0;
void loop() {
  baglan(); mqtt.loop();
  if (millis() - sonGonderim > 10000) {
    sonGonderim = millis();
    mqtt.publish((String(AIO_KULLANICI) + "/feeds/isik").c_str(), String(analogRead(A0)).c_str());
  }
}
