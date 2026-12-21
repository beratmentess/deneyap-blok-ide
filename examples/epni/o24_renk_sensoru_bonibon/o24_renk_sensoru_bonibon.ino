// Ortaokul: TCS34725 renk sensörü + TP223 dokunmatik + Bluetooth ile bonibon ayırma
// DeneyapBluetooth: Kart/1A klasik Bluetooth, Kart v2/1A v2/Kart G BLE (Mini kartlarda Bluetooth yok)
#include <Wire.h>
#include <Adafruit_TCS34725.h>
#include <DeneyapBluetooth.h>
#define DOKUNMATIK A0
Adafruit_TCS34725 renkSensoru(TCS34725_INTEGRATIONTIME_50MS, TCS34725_GAIN_4X);
DeneyapBluetooth SerialBT;
String renkAdi(float r, float g, float b) {
  if (r > g && r > b) return "KIRMIZI";
  if (g > r && g > b) return "YESIL";
  if (b > r && b > g) return "MAVI";
  return "BILINMIYOR";
}
void setup() {
  pinMode(DOKUNMATIK, INPUT); Serial.begin(115200);
  SerialBT.begin("DeneyapBonibon");
  if (!renkSensoru.begin()) Serial.println("TCS34725 bulunamadi");
}
void loop() {
  if (digitalRead(DOKUNMATIK) == HIGH) {
    float r, g, b; renkSensoru.getRGB(&r, &g, &b);
    String renk = renkAdi(r, g, b);
    Serial.println(renk); SerialBT.println(renk);
    delay(500);
  }
}
