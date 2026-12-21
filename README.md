<p align="center">
  <img src="docs/logo.png" alt="Deneyap Blok IDE" width="260" />
</p>

<h1 align="center">Deneyap Blok IDE</h1>

<p align="center">
  <b>Windows üzerinde tamamen çevrimdışı çalışan, Deneyap kartları için blok tabanlı programlama ortamı</b><br>
  <i>Blockly bloklar &bull; Canlı C++ kodu &bull; Gömülü derleyici &bull; USB ile tek tıkla yükleme &bull; Seri monitör</i>
</p>

<p align="center">
  <a href="https://github.com/beratmentess/deneyap-blok-ide/releases/latest"><img src="https://img.shields.io/github/v/release/beratmentess/deneyap-blok-ide?color=orange&label=S%C3%BCr%C3%BCm" alt="Sürüm" /></a>
  <img src="https://img.shields.io/badge/Platform-Windows%2010%20%2F%2011%20(64--bit)-0078D6?logo=windows&logoColor=white" alt="Windows" />
  <img src="https://img.shields.io/badge/%C4%B0nternet-gerekmez-success" alt="Çevrimdışı" />
  <img src="https://img.shields.io/badge/Kart-8%20Deneyap%20modeli-red" alt="8 kart" />
  <img src="https://img.shields.io/badge/Lisans-MIT-green" alt="MIT" />
</p>

---

## 📥 İndir ve Çalıştır (GitHub bilmeyenler için)

> Bilgisayarınızda **Python, C++, Arduino IDE, Node.js veya internet gerekmez.** Derleyici, karta yükleme aracı ve tüm kütüphaneler tek dosyanın içindedir.

1. **[Releases (Sürümler) sayfasını açın](https://github.com/beratmentess/deneyap-blok-ide/releases/latest)** ve **Assets** başlığının altındaki **`Deneyap-Blok-IDE-Kurulum.exe`** dosyasını indirin (yaklaşık 450 MB).
2. İndirilen dosyayı kalıcı olarak durmasını istediğiniz bir klasöre taşıyın (ör. `Belgeler`) ve **çift tıklayın**. Dosyalar, kurulum dosyasının bulunduğu klasörün içine **`Deneyap Blok IDE`** adlı klasöre çıkarılır.
   - Çıkarma işlemi diske ~3,2 GB yer kaplar ve birkaç dakika sürebilir; bitene kadar pencereyi kapatmayın.
   - ⚠️ `C:\Program Files` içinde çalıştırmayın; yazma izni olan bir klasör seçin.
3. **`Deneyap Blok IDE`** klasörünü açıp **`Deneyap Blok IDE.exe`** dosyasına çift tıklayın. İlk açılışta **masaüstüne kısayol** kendiliğinden eklenir; sonraki açılışlarda bu kısayolu kullanabilirsiniz. İndirdiğiniz kurulum dosyasını artık silebilirsiniz.
4. Deneyap kartınızı USB ile takın. Kart **otomatik algılanır**; üst bardan kart modelini ve portu kontrol edin, blokları birleştirip **Derle** ve **Yükle**'ye basın.

### Güncellemeler

Uygulama internete bağlıyken yeni sürüm olup olmadığına arka planda kendisi bakar. Yeni sürüm varsa sessizce indirir, doğrular ve **uygulamayı kapattığınızda** uygular; bir sonraki açılışta yeni sürüm çalışır. Karta kod yüklerken ya da çalışırken hiçbir şey kesilmez, projelerinize dokunulmaz. İnternet yoksa hiçbir uyarı çıkmaz, uygulama normal şekilde çevrimdışı çalışır.

### "Windows bilgisayarınızı korudu" uyarısı çıkarsa

Uygulama ücretli bir kod imzalama sertifikasıyla imzalanmadığı için Windows SmartScreen ilk açılışta uyarı gösterebilir. Dosya güvenlidir; şu şekilde açabilirsiniz:

1. Uyarı penceresinde **"Ek bilgi"** yazısına tıklayın.
2. Görünen **"Yine de çalıştır"** düğmesine basın.

Tarayıcı indirirken *"bu dosya sık indirilmiyor"* derse **"Sakla"** seçeneğini seçin. Antivirüs programınız yanlışlıkla uyarı verirse dosyayı izin verilenlere ekleyebilirsiniz.

### Kart takınca port görünmüyorsa (USB sürücüsü)

| Kart | Sürücü |
|---|---|
| Deneyap Mini, Mini v2, Kart 1A v2, Kart 1A v3, Kart G, Kart v2 | **Gerekmez** (Windows 10/11 kendi tanır) |
| Deneyap Kart, Deneyap Kart 1A | Genelde Windows Update ile kendiliğinden kurulur. Kurulmazsa kartın USB çipine göre: [CP210x sürücüsü (Silicon Labs)](https://www.silabs.com/developer-tools/usb-to-uart-bridge-vcp-drivers) veya [CH340 sürücüsü (WCH)](https://www.wch-ic.com/downloads/CH341SER_EXE.html) |

Ayrıca kablonun yalnızca şarj kablosu değil **veri kablosu** olduğundan emin olun.

---

## ✨ Özellikler

| Özellik | Açıklama |
|---|---|
| **Tamamen çevrimdışı** | Blockly, `arduino-cli`, Xtensa ve RISC-V derleyicileri, `esptool` ve tüm kütüphaneler uygulamanın içinde gelir. |
| **Resmi Deneyap Blok görünümü** | Kategoriler ve bloklar resmi Deneyap Blok sitesindekiyle aynı düzende: renk kutusuyla renk seçimi, tıklanarak çizilen LED matris deseni, OLED, RTC, Bluetooth, algılayıcılar. |
| **230+ blok, 26 kategori** | Giriş/Çıkış, Saat, Dizi, Step Motor, Servo, LCD, Ses, Seri, Algılayıcılar, RGB LED, Bluetooth, Kızılötesi, RFID, Tuş Takımı, SD Kart, Nesnelerin İnterneti, Deneyap LED Matris / OLED / Algılayıcı modülleri. |
| **8 Deneyap kartı** | Kart seçilince pin menüleri o kartın pinlerine göre değişir; kartta olmayan pin veya özellik kullanılırsa derlemeden önce uyarı verilir. |
| **Otomatik kart ve port algılama** | Kart takıldığında USB kimliğinden model tanınır; fare, klavye gibi diğer USB cihazlarıyla karışmaz. |
| **Canlı C++ kodu** | Bloklar değiştikçe sağ panelde Arduino C++ kodu güncellenir. İstenirse **Kod Yaz** moduyla doğrudan C++ yazılabilir. |
| **EPNİ etkinlikleri** | EPNİ Ortaokul ve Lise kitaplarındaki 35 etkinliğin hazır örnekleri `examples/epni` klasöründedir (bkz. [kapsam belgesi](docs/EPNI_ETKINLIK_KAPSAMI.md)). |
| **Seri monitör** | Baud hızı, veri gönderme/okuma ve otomatik kaydırma uygulama içinde. |
| **Proje dosyası (`.dblock`)** | Bloklar, seçili kart ve proje adı tek dosyada saklanır. |

---

## 🎯 Desteklenen Kartlar

| Kart | Mikrodenetleyici | FQBN | Not |
|---|---|---|---|
| **Deneyap Kart** | ESP32 | `deneyap:esp32:deneyapkart` | Dahili IMU, mikrofon, RGB LED, klasik Bluetooth |
| **Deneyap Kart 1A** | ESP32 | `deneyap:esp32:deneyapkart1A` | Adreslenebilir RGB LED, klasik Bluetooth |
| **Deneyap Kart 1A v2** | ESP32-S3 | `deneyap:esp32:deneyapkart1Av2` | Yerel USB, BLE |
| **Deneyap Kart 1A v3** | ESP32-S3 | `deneyap:esp32:deneyapkart1Av3` | Yerel USB, BLE |
| **Deneyap Mini** | ESP32-S2 | `deneyap:esp32:deneyapmini` | Yerel USB, Bluetooth yok |
| **Deneyap Mini v2** | ESP32-S2 | `deneyap:esp32:deneyapminiv2` | Yerel USB, Bluetooth yok |
| **Deneyap Kart G** | ESP32-C3 (RISC-V) | `deneyap:esp32:deneyapkartg` | Yerel USB, BLE |
| **Deneyap Kart v2** | ESP32-S3 | `deneyap:esp32:deneyapkartv2` | Yerel USB, BLE |

Bluetooth blokları klasik Bluetooth'lu kartlarda klasik, S3/C3 kartlarda BLE (Nordic UART) olarak çalışır; aynı blok her iki tür kartta da kullanılabilir.

---

## 🛠️ Kaynak Koddan Çalıştırma (geliştiriciler için)

Gereken: **Node.js 20+** ve **Git**.

```powershell
git clone https://github.com/beratmentess/deneyap-blok-ide.git
cd deneyap-blok-ide
npm install
npm run setup-toolchain   # arduino-cli, Deneyap ESP32 çekirdeği ve kütüphaneleri toolchain/ klasörüne kurar (tek sefer, internet gerekir)
npm run dev               # geliştirme modunda başlatır
npm run package           # release/win-unpacked/Deneyap Blok IDE.exe üretir
```

Blok testleri (`scripts/block-smoke-test`): her bloğu ve kategoriyi gerçek derleyiciyle derler.

```powershell
node scripts/block-smoke-test/generate.mjs        # her blok ve kategori için sketch üretir
node scripts/block-smoke-test/compile.mjs          # Deneyap Kart için derler
node scripts/block-smoke-test/compile-boards.mjs   # 8 kartın hepsinde kategori + EPNİ örneklerini derler
```

### Yeni sürüm yayınlama (otomatik güncelleme için)

0. **Yalnızca ilk sefer:** `node scripts/imza-anahtari-olustur.mjs` çalıştırın. Güncellemeleri imzalayan gizli anahtarı proje klasörünün dışına (`%USERPROFILE%\.deneyap-blok-ide\guncelleme-imza-ozel.pem`) yazar, açık anahtarı da uygulamaya ekler. Gizli anahtarı mutlaka yedekleyin ve kimseyle paylaşmayın: kaybolursa dağıtılmış sürümler yeni güncellemeleri kabul etmez.
1. `package.json` içindeki `version` değerini artırın (ör. `1.1.0` → `1.1.1`).
2. `npm run package` ile uygulamayı paketleyin ve deneyin.
3. `node scripts/make-update.mjs` çalıştırın. Derleyici paketi de değiştiyse `--toolchain` ekleyin.
4. GitHub'da **Releases > Draft a new release** ile `v1.1.1` etiketli yeni bir sürüm açın ve `release/update/` klasöründeki **tüm dosyaları** (`guncelleme.json`, `app.asar`, `libraries.zip` …) Assets kısmına yükleyin. Yeni kullanıcılar için tek dosyalık kurulum `.exe`'sini de ekleyebilirsiniz.

`make-update.mjs`, `guncelleme.json`'u imzalar ve `guncelleme.json.sig` dosyasını da üretir; onu da yükleyin. Uygulama imzası doğrulanmayan güncellemeyi indirmez. Kullanıcıların uygulaması bu dosyaları kendiliğinden bulur. Normal bir düzeltmede indirilen miktar yalnızca birkaç MB'tır.

### Klasör yapısı

```
deneyap-blok-ide/
├── src/
│   ├── core/            # Kart tanımları (pinler, özellikler), ortak tipler
│   ├── main/            # Electron ana süreç: derleyici, yükleyici, seri port, otomatik güncelleme
│   └── renderer/
│       ├── blockly/     # Bloklar, C++ kod üreticileri, kategori menüsü
│       └── components/  # Üst bar, kod paneli, terminal, seri monitör
├── libraries/           # Uygulamayla gelen ek kütüphaneler (DeneyapBluetooth)
├── examples/epni/       # EPNİ kitap etkinliklerinin örnek kodları
├── docs/                # EPNİ etkinlik kapsamı ve kart uyumluluğu
├── scripts/             # Toolchain kurulumu, blok testleri, güncelleme paketi (make-update.mjs)
└── toolchain/           # Gömülü derleyici (git'e dahil değil, setup-toolchain kurar)
```

---

## ❓ Sık Sorulan Sorular

<details>
<summary><b>Yüklerken "port açılamadı" / "port meşgul" hatası alıyorum</b></summary>
Uygulama yüklemeden önce kendi seri monitörünü kapatır. Arduino IDE, PuTTY gibi başka bir program aynı portu kullanıyorsa kapatın. Kartı çıkarıp tekrar takmak ve üst bardaki yenile düğmesine basmak da işe yarar.
</details>

<details>
<summary><b>Gerçekten internet olmadan çalışıyor mu?</b></summary>
Evet. Uygulama hiçbir sunucuya bağlanmaz; derleme ve yükleme tamamen bilgisayarınızdaki dosyalarla yapılır. (Nesnelerin İnterneti blokları elbette kartın Wi-Fi'ye bağlanmasını gerektirir.)
</details>

<details>
<summary><b>Seçtiğim kartta olmayan bir blok kullanırsam ne olur?</b></summary>
Derlemeden önce terminalde uyarı çıkar (ör. Deneyap Mini'de Bluetooth yoktur, dahili mikrofon yalnızca ilk Deneyap Kart'ta vardır). Pin menüleri de yalnızca seçili kartın pinlerini gösterir.
</details>

---

## 📄 Lisans

Bu proje **MIT Lisansı** ile lisanslanmıştır. Deneyap adı T3 Vakfı'na aittir; bu proje resmi Deneyap Blok uygulaması değildir.
