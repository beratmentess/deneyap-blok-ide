# EPNİ Etkinlik Örnekleri (Deneyap Blok IDE)

Bu klasör, TÜBİTAK Deneyap **Elektronik Programlama ve Nesnelerin İnterneti (EPNİ)**
Ortaokul ve Lise modüllerindeki etkinliklerin Deneyap Blok IDE'nin **Kod Yaz** modunda
doğrudan açılıp derlenebilen C++ karşılıklarını içerir. Her klasör tek bir Arduino
sketch'idir (`klasor/klasor.ino`).

Kitaptaki örnek kodlar görsel olarak verildiği için bu sketch'ler etkinlik açıklamalarından
yeniden yazılmıştır; pin numaraları kitaptaki devre şemalarına göre değiştirilebilir.

Tümünün offline toolchain ile derlendiğini doğrulamak için:

```powershell
node scripts/block-smoke-test/compile-examples.mjs
```

Blok modundaki karşılıklar için her bloğun derlenebilirliği
`scripts/block-smoke-test/` altındaki duman testleriyle doğrulanır
(bkz. `docs/EPNI_ETKINLIK_KAPSAMI.md`).
