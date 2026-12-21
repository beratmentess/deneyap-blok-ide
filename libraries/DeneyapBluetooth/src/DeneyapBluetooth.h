// DeneyapBluetooth - Tüm Deneyap kartlarında aynı kodla çalışan Bluetooth seri haberleşme
//
//   DeneyapBluetooth SerialBT;
//   SerialBT.begin("DeneyapKart");
//   if (SerialBT.available()) { char c = SerialBT.read(); }
//   SerialBT.println("Merhaba");
//
// - ESP32 (Deneyap Kart, Kart 1A): klasik Bluetooth SPP (BluetoothSerial). Telefon ile eşleştirilir,
//   "Serial Bluetooth Terminal" gibi klasik Bluetooth uygulamalarıyla bağlanılır.
// - ESP32-S3 / ESP32-C3 (Kart 1A v2, Kart v2, Kart G): Bluetooth Low Energy, Nordic UART Servisi (NUS).
//   Eşleştirme gerekmez; "Serial Bluetooth Terminal" (BLE sekmesi), nRF Connect, Bluefruit Connect
//   gibi BLE uygulamalarıyla bağlanılır.
// - ESP32-S2 (Deneyap Mini, Mini v2): Bluetooth donanımı yoktur, derleme anlaşılır bir hatayla durur.
#pragma once

#include <Arduino.h>
#include "sdkconfig.h"
#include "soc/soc_caps.h"

#if defined(CONFIG_BT_CLASSIC_ENABLED) && defined(CONFIG_BLUEDROID_ENABLED)

#include <BluetoothSerial.h>
#define DENEYAP_BT_MODE_CLASSIC 1

class DeneyapBluetooth : public BluetoothSerial {
public:
  bool begin(const String &name = "Deneyap") { return BluetoothSerial::begin(name); }
  bool hasClient() { return BluetoothSerial::hasClient(); }
};

#elif SOC_BLE_SUPPORTED && defined(CONFIG_BT_ENABLED)

#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>
#include <BLE2902.h>
#define DENEYAP_BT_MODE_BLE 1

#define DENEYAP_NUS_SERVICE "6E400001-B5A3-F393-E0A9-E50E24DCCA9E"
#define DENEYAP_NUS_RX      "6E400002-B5A3-F393-E0A9-E50E24DCCA9E"
#define DENEYAP_NUS_TX      "6E400003-B5A3-F393-E0A9-E50E24DCCA9E"

class DeneyapBluetooth : public Stream {
public:
  bool begin(const String &name = "Deneyap") {
    if (_server) return true;
    BLEDevice::init(name.c_str());
    _server = BLEDevice::createServer();
    _server->setCallbacks(new ServerCallbacks(this));
    BLEService *service = _server->createService(DENEYAP_NUS_SERVICE);
    _tx = service->createCharacteristic(DENEYAP_NUS_TX, BLECharacteristic::PROPERTY_NOTIFY);
    _tx->addDescriptor(new BLE2902());
    BLECharacteristic *rx = service->createCharacteristic(
      DENEYAP_NUS_RX, BLECharacteristic::PROPERTY_WRITE | BLECharacteristic::PROPERTY_WRITE_NR);
    rx->setCallbacks(new RxCallbacks(this));
    service->start();
    BLEAdvertising *adv = BLEDevice::getAdvertising();
    adv->addServiceUUID(DENEYAP_NUS_SERVICE);
    adv->setScanResponse(true);
    BLEDevice::startAdvertising();
    return true;
  }

  bool hasClient() { return _connected; }

  int available() override { return (int)((RX_SIZE + _head - _tail) % RX_SIZE); }

  int read() override {
    if (_head == _tail) return -1;
    uint8_t c = _rx[_tail];
    _tail = (_tail + 1) % RX_SIZE;
    return c;
  }

  int peek() override { return _head == _tail ? -1 : _rx[_tail]; }

  void flush() override {}

  size_t write(uint8_t c) override { return write(&c, 1); }

  size_t write(const uint8_t *buffer, size_t size) override {
    if (!_connected || !_tx) return 0;
    size_t sent = 0;
    while (sent < size) {
      size_t chunk = size - sent > 20 ? 20 : size - sent;  // varsayılan BLE MTU yükü
      _tx->setValue((uint8_t *)buffer + sent, chunk);
      _tx->notify();
      sent += chunk;
      if (sent < size) delay(5);
    }
    return sent;
  }

  using Print::write;

private:
  static const size_t RX_SIZE = 512;
  volatile size_t _head = 0, _tail = 0;
  uint8_t _rx[RX_SIZE];
  BLEServer *_server = nullptr;
  BLECharacteristic *_tx = nullptr;
  volatile bool _connected = false;

  void push(const uint8_t *data, size_t len) {
    for (size_t i = 0; i < len; i++) {
      size_t next = (_head + 1) % RX_SIZE;
      if (next == _tail) return;  // tampon dolu: fazlası atılır
      _rx[_head] = data[i];
      _head = next;
    }
  }

  class ServerCallbacks : public BLEServerCallbacks {
  public:
    explicit ServerCallbacks(DeneyapBluetooth *owner) : _owner(owner) {}
    void onConnect(BLEServer *) override { _owner->_connected = true; }
    void onDisconnect(BLEServer *) override {
      _owner->_connected = false;
      BLEDevice::startAdvertising();  // yeniden bağlanılabilsin
    }
  private:
    DeneyapBluetooth *_owner;
  };

  class RxCallbacks : public BLECharacteristicCallbacks {
  public:
    explicit RxCallbacks(DeneyapBluetooth *owner) : _owner(owner) {}
    void onWrite(BLECharacteristic *c) override { _owner->push(c->getData(), c->getLength()); }
  private:
    DeneyapBluetooth *_owner;
  };
};

#else
#error "Bu Deneyap kartında Bluetooth donanımı yok (Deneyap Mini ve Mini v2 ESP32-S2 kullanır). Bluetooth bloklarını kaldırın veya Bluetooth'lu bir kart seçin."
#endif
