// Lise: Bluetooth ile kontrol edilen robot (telefon uygulamasından F/B/L/R/S)
// DeneyapBluetooth: Kart/1A klasik Bluetooth, Kart v2/1A v2/Kart G BLE (Mini kartlarda Bluetooth yok)
#include <DeneyapBluetooth.h>
DeneyapBluetooth SerialBT;
#define ENA D0
#define IN1 D1
#define IN2 D4
#define ENB D5
#define IN3 D6
#define IN4 A4
void motorlar(int sol, int sag) {
  digitalWrite(IN1, sol > 0); digitalWrite(IN2, sol < 0); analogWrite(ENA, abs(sol));
  digitalWrite(IN3, sag > 0); digitalWrite(IN4, sag < 0); analogWrite(ENB, abs(sag));
}
void setup() { int p[] = {ENA, IN1, IN2, ENB, IN3, IN4}; for (int i : p) pinMode(i, OUTPUT); SerialBT.begin("DeneyapRobot"); }
void loop() {
  if (SerialBT.available()) {
    char k = SerialBT.read();
    switch (k) {
      case 'F': motorlar(220, 220); break;
      case 'B': motorlar(-220, -220); break;
      case 'L': motorlar(-180, 180); break;
      case 'R': motorlar(180, -180); break;
      default:  motorlar(0, 0);
    }
  }
}
