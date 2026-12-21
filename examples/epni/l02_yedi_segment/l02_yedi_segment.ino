// Lise: 7 segment gösterge ile 0-9 sayma (ortak katot)
int segmentler[7] = {D0, D1, D4, D5, D6, A4, A5}; // a b c d e f g
const byte rakamlar[10] = {0x3F, 0x06, 0x5B, 0x4F, 0x66, 0x6D, 0x7D, 0x07, 0x7F, 0x6F};
void goster(int r) { for (int i = 0; i < 7; i++) digitalWrite(segmentler[i], (rakamlar[r] >> i) & 1); }
void setup() { for (int i = 0; i < 7; i++) pinMode(segmentler[i], OUTPUT); }
void loop() { for (int r = 0; r < 10; r++) { goster(r); delay(1000); } }
