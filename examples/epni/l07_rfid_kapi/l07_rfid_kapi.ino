// Lise: MFRC522 RFID kart okuyucu ile servo kapı kilidi
#include <SPI.h>
#include <MFRC522.h>
#include <Servo.h>
#define RST_PIN D1
MFRC522 rfid(SS, RST_PIN);
Servo kilit;
String yetkiliKart = "A1 B2 C3 D4";
void setup() { Serial.begin(115200); SPI.begin(); rfid.PCD_Init(); kilit.attach(D0); kilit.write(0); }  // RFID SPI pinleri: kartın SCK/MISO/MOSI/SS pinleri
void loop() {
  if (!rfid.PICC_IsNewCardPresent() || !rfid.PICC_ReadCardSerial()) return;
  String uid;
  for (byte i = 0; i < rfid.uid.size; i++) {
    if (i) uid += " ";
    if (rfid.uid.uidByte[i] < 0x10) uid += "0";
    uid += String(rfid.uid.uidByte[i], HEX);
  }
  uid.toUpperCase();
  Serial.println("Kart: " + uid);
  if (uid == yetkiliKart) { kilit.write(90); delay(3000); kilit.write(0); }
  rfid.PICC_HaltA();
}
