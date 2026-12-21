# Deneyap Blok IDE - Toolchain Setup Script
# Bu betik, Deneyap Kart yerel derleyicisi için arduino-cli ve Deneyap ESP32 Core paketlerini indirir.

$ErrorActionPreference = "Stop"
$rootDir = Split-Path -Parent $PSScriptRoot
$toolchainDir = Join-Path $rootDir "toolchain"
$binDir = Join-Path $toolchainDir "bin"
$dataDir = Join-Path $toolchainDir "data"
$cliExe = Join-Path $binDir "arduino-cli.exe"
$yamlConfig = Join-Path $toolchainDir "arduino-cli.yaml"

Write-Host "=== Deneyap Blok IDE Toolchain Kurulumu ===" -ForegroundColor Cyan

# 1. Klasörleri oluştur
New-Item -ItemType Directory -Path $binDir -Force | Out-Null
New-Item -ItemType Directory -Path $dataDir -Force | Out-Null

# 2. arduino-cli indir (eğer yoksa)
if (-not (Test-Path $cliExe)) {
    Write-Host "[1/5] arduino-cli indiriliyor..." -ForegroundColor Yellow
    $zipUrl = "https://github.com/arduino/arduino-cli/releases/download/v1.1.1/arduino-cli_1.1.1_Windows_64bit.zip"
    $zipPath = Join-Path $toolchainDir "arduino-cli.zip"
    Invoke-WebRequest -Uri $zipUrl -OutFile $zipPath
    Expand-Archive -Path $zipPath -DestinationPath $binDir -Force
    Remove-Item $zipPath -Force
    Write-Host "[1/5] arduino-cli başarıyla kuruldu." -ForegroundColor Green
} else {
    Write-Host "[1/5] arduino-cli zaten mevcut." -ForegroundColor Green
}

# 3. Config dosyasını oluştur
$dataDirEscaped = $dataDir.Replace("\", "/")
# Kütüphaneler (user) ve indirme önbelleği (staging) de toolchain içinde tutulur; aksi halde
# arduino-cli kütüphaneleri kullanıcının Belgeler\Arduino klasörüne kurar ve paketlenmiş
# uygulama bunları bulamaz.
$userDirEscaped = (Join-Path $toolchainDir "user").Replace("\", "/")
$stagingDirEscaped = (Join-Path $toolchainDir "staging").Replace("\", "/")
$configContent = @"
board_manager:
  additional_urls:
    - https://raw.githubusercontent.com/deneyapkart/deneyapkart-arduino-core/master/package_deneyapkart_index.json
directories:
  data: "$dataDirEscaped"
  downloads: "$stagingDirEscaped"
  user: "$userDirEscaped"
library:
  enable_unsafe_install: true
"@
Set-Content -Path $yamlConfig -Value $configContent -Encoding UTF8

# 4. Deneyap Core indeksini güncelle
Write-Host "[2/5] Kart indeksleri güncelleniyor..." -ForegroundColor Yellow
& $cliExe core update-index --config-file $yamlConfig

# 5. deneyap:esp32 paketini kur
Write-Host "[3/5] Deneyap ESP32 Arduino Core kuruluyor (bu işlem birkaç dakika sürebilir)..." -ForegroundColor Yellow
& $cliExe core install deneyap:esp32 --config-file $yamlConfig

# 6. Blokların ve EPNİ (Ortaokul/Lise) etkinliklerinin ihtiyaç duyduğu Arduino kütüphaneleri
Write-Host "[4/5] Arduino kütüphaneleri kuruluyor..." -ForegroundColor Yellow
& $cliExe lib update-index --config-file $yamlConfig
$libraries = @(
    # Deneyap modül kütüphaneleri (Deneyap Algılayıcılar / LED Matris kategorileri)
    "Deneyap 5x7 LED Matris", "Deneyap 6 Eksen Alaletsel Olcum Birimi", "Deneyap 9-Eksen Ataletsel Olcum Birimi",
    "Deneyap Basinc Olcer", "Deneyap Cift Kanalli Cizgi Algilayici", "Deneyap Cift Kanalli Motor Surucu",
    "Deneyap Derinlik Olcer", "Deneyap Dokunmatik Tus Takimi", "Deneyap Duman Dedektoru",
    "Deneyap GPS ve GLONASS Konum Belirleyici", "Deneyap Gercek Zamanli Saat", "Deneyap Hareket Algilama",
    "Deneyap Hareket Isik Renk Algilayici Mesafe Olcer", "Deneyap Hoparlor", "Deneyap Kizilotesi Alici Verici",
    "Deneyap Kumanda Kolu", "Deneyap Mesafe Olcer Isik Algilayici", "Deneyap OLED Ekran", "Deneyap Renk Donusturme",
    "Deneyap Role", "Deneyap Servo", "Deneyap Sicaklik Nem Basinc Olcer", "Deneyap Sicaklik Nem Olcer",
    "Deneyap Toprak Nemi Olcer", "Deneyap Ultraviyole Isik Algilayici", "Deneyap Yagmur Algilayici",
    # Genel modüller (Servo, LCD, DHT11, Step Motor, RFID, Tuş Takımı, MQTT, Kızılötesi, OLED, Renk, RTC)
    "ESP32Servo", "ServoESP32Fix", "LiquidCrystal I2C", "DHT sensor library", "Adafruit Unified Sensor", "DHT11",
    "Stepper", "Keypad", "MFRC522", "PubSubClient", "IRremoteESP8266", "Adafruit GFX Library",
    "Adafruit SSD1306", "Adafruit BusIO", "Adafruit TCS34725", "RTClib", "HCSR04", "ThingSpeak"
)
foreach ($lib in $libraries) {
    Write-Host "  - $lib"
    & $cliExe lib install "$lib" --config-file $yamlConfig
}

Write-Host "[5/5] Kurulum tamamlandı! Offline derleyici hazır." -ForegroundColor Green
