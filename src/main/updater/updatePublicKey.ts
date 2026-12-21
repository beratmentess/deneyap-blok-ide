/**
 * Otomatik güncelleme imzasının AÇIK anahtarı (Ed25519, PEM).
 *
 * Bu dosyayı elle düzenlemeyin: `node scripts/imza-anahtari-olustur.mjs` üretir.
 * Gizli anahtar proje klasörünün DIŞINDA durur ve depoya asla girmez.
 * Bu alan boşken uygulama hiçbir güncellemeyi kabul etmez (güvenli varsayılan).
 */
export const UPDATE_PUBLIC_KEY_PEM = "-----BEGIN PUBLIC KEY-----\nMCowBQYDK2VwAyEAaLVQNu4ZyFClaa9KMqjGHSBmFENRNjFb37Wv4NB56Dw=\n-----END PUBLIC KEY-----\n";
