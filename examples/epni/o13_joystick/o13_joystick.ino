// Ortaokul / Lise: Analog joystick okuma
#define JX A0
#define JY A1
#define JSW D6
void setup() { pinMode(JSW, INPUT_PULLUP); Serial.begin(115200); }
void loop() {
  int x = analogRead(JX), y = analogRead(JY);
  String yon = "ORTA";
  if (x < 1000) yon = "SOL"; else if (x > 3000) yon = "SAG";
  else if (y < 1000) yon = "YUKARI"; else if (y > 3000) yon = "ASAGI";
  Serial.printf("X=%d Y=%d Buton=%d Yon=%s\n", x, y, digitalRead(JSW) == LOW, yon.c_str());
  delay(100);
}
