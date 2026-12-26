# Proje notları — Sinyor Selim sosyal medya

Bu dosya, uzun sohbetin özetidir. Yeni bir oturum ya da temizlenmiş bir sohbet buradan devam eder.
Günlük paylaşımın teknik kuralları `content/README.md` içindedir; bu dosya kararları ve tercihleri tutar.

## Kanal
- Ad: **Sinyor Selim**. Kartların altında yalnızca `youtube.com/sinyorselim` yazar (kullanıcı adı yok, her platformda aynı kart).
- Instagram: `sinyorselim` (işletme hesabı). X: `yselimatalay`. İkisi de Buffer'a bağlı ("My organization").
- Sağ altta Football Manager logosu (`public/brand/football-manager-logo.png`, beyaz; yalnız koyu temalarda görünür).
- Sürüm numarası yok: FM27 yazılmaz, içerikler sürümden bağımsız. Etiketler genel: `#footballmanager #fm #fmtürkiye`.

## Ne kuruldu
- `/studio`: 23 şablonlu paylaşım stüdyosu (Instagram dikey/kare/hikâye + X yatay). PR #1, `master`'a birleştirilmeyi bekliyor.
- `scripts/render-posts.mjs`: `content/posts/*.json` dosyalarını PNG'ye çevirir (`/render` sayfası üzerinden).
- Buffer bağlantısı + `clonetemp` bulut ortamı (görsel yükleme için `uploads.buffer.com` izni).
- Günlük zamanlanmış görev "Sinyor Selim günlük paylaşım": her gün 09:10 (İstanbul), bu oturumda çalışır; bugün + 3 gün dolu tutar.

## Sahibin kararları
- Paylaşımlar Buffer üzerinden **otomatik** planlanır ve yayınlanır; onay beklenmez.
- **Söz verilmez**: "en çok oy alanla başlıyoruz", "videoda cevaplıyorum" gibi ifadeler yok. Sorulara sahibi kendisi cevap verir.
- Geç saat istemiyor: 22:00 kaldırıldı. Denenen saatler 12:30, 17:00, 18:00, 20:00.
- **Saat testi bitti (24 Aralık):** Kazanan 17:00. Bütün gönderiler artık 17:00'de; ayda bir (sonraki 24 Ocak) metrikler yeniden kontrol edilir. Ayrıntı `schedule.json` → `experiment`.
- **Oyuncu günü çarşamba**: sahibi haftalık oyuncuların FM profil ekranlarını + yüz paketinden yüzleri gönderir. Sayılar ekrandan okunur, hiçbir şey uydurulmaz; puan/yıldız verilmediyse boş kalır (şablon gizler). Oyuncu yoksa o gün normal içerik.
- Test kartları (Mbappé, Xabi Alonso) planlanmadı; beğenildi. Değer kutularındaki kesilme düzeltildi.

## İçerik tonu
- Türkçe, "sen" dili, bir iki emoji, sonunda yorum isteyen bir soru. X metni 280 karakter altı.
- Uygun türler: ipucu, anket, ülke/tema ilk 11'leri, listeler, duyuru. Gerçek futbolcu kullanılabilir (örn. dünya karması); kesin olmayan bilgi yazılmaz, sıralamalar görüş olarak sunulur.
- **Görünüm (22 Aralık'ta sahibi onayladı):** Kanal teması `sinyor` (koyu kahve + kehribar), logo sahibinin fotoğrafı (`public/brand/sinyor-avatar.png`). İkisi `content/brand.json` içinde; neon yeşil eski temaya dönülmez. Kartlar 2x çözünürlükte üretilir (Instagram 2160×2700, X 3200×1800).
- **Video önce (25 Aralık, sahibinin kararı):** Instagram'a artık Reels gider, YouTube bağlanınca aynı video Shorts olur; X'te görsel kart devam eder. Arka plan müziği bizim ürettiğimiz telifsiz parça (`scripts/short-music.py`; listelerde `drive`, ipucu/ankette `lofi`). Instagram müzik kütüphanesi Buffer'dan kullanılamıyor: hesap Facebook girişiyle bağlı değil. Higgsfield müzik üretimi kredi istiyor (bakiye 0).
- **Liste uzunluğu:** Listeler en fazla 10 kişi/madde olur (sahibinin kararı, 23 Aralık).
- **Oyuncu verisi:** `content/data/fm27-wonderkids.json` theFMU FM27 Wonderkids sayfasından alındı (isim, kulüp, yaş, mevki, rol, potansiyel yıldızı, PY). Oyuncu içeriklerinde yalnız bu veriyi kullan, kaynağı "Veri: theFMU" diye yaz. Negatif PY değerleri her kariyerde değişen aralıktır; sayı olarak yazma, yıldızı göster.
- **Kullanılmayacak isimler:** Hakan Şükür hiçbir içerikte (kart, metin, alt yazı, video) yer almaz. Sahibinin kararı.

## Yayınlananlar / planlananlar
Güncel liste `content/schedule.json` içinde (Buffer gönderi kimlikleriyle).
