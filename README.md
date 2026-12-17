# Almanca Rotam

[Öğrenmeye başla](https://tdirsehan.github.io/almanca/)

Türkçe anlatımlı, İngilizce karşılaştırmalı Almanca çalışma programı. Dersler günlük yaşam, üniversite ve iş hayatına odaklanır. A1, A2, B1 ve B2 hedeflerinin her biri 20 seviyeden oluşur.

Her seviyede iki ders, bir sesli üretim görevi ve bir sınav bulunur. Derslerde en az %60, normal sınavlarda 8/10, bölüm finallerinde 19/23 doğru gerekir. Bölüm finalleri ilgili 20 seviyeyi tarar. Yanlışlar hemen, doğru yanıtlar 1, 3, 7, 14 ve 30 gün arayla tekrar edilir. Yazma ve dikte denetimi örnek yanıta dayanır. Başka doğru ifadeleri tanımayabilir. Konuşma öz değerlendirmedir. Tamamlama herhangi bir dil belgesi veya yeterlik garantisi sağlamaz.

Veriler tarayıcının yerel depolama alanında tutulur. Site verilerini silmeden veya cihaz değiştirmeden önce İlerlemem bölümünden JSON yedeği alın. Kayıt özelliği mikrofon izni ister, ses sunucuya yüklenmez.

## Çalıştırma ve test

Klasörde `python3 -m http.server 8000` ile sunun. Mikrofon HTTPS veya localhost gerektirir. İçerik, soru üretimi ve eşikler için `node test.cjs` çalıştırın. Kurulum veya API anahtarı gerekmez.

## Kaynaklar ve varlıklar

- [Avrupa Konseyi, CEFR genel düzey tanımları](https://www.coe.int/en/web/common-european-framework-reference-languages/table-1-cefr-3.3-common-reference-levels-global-scale) hedef beceriler için kullanıldı.
- [Begi Begi, A1 konu akışı](https://almanca-begibegi.com/a1-almanca-dersleri/) başlangıçtaki konuların sıralamasına rehberlik etti. Ders ve soru metinleri özgündür.
- [Goethe-Institut, Deutsch am Arbeitsplatz](https://www.goethe.de/de/spr/ueb/daa.html) ek iş Almancası çalışmaları.
- [Nunito](https://fontsource.org/fonts/nunito) yazı tipi SIL OFL kapsamında, lisans dosyası depodadır.
- [Piper Almanca Thorsten](https://huggingface.co/rhasspy/piper-voices/tree/main/de/de_DE/thorsten/medium) ile sentezlenen sesler. Kaynak veri kümesi [Thorsten Voice](https://github.com/thorstenMueller/Thorsten-Voice) CC0. Zaman bilgileri times.json içindedir.
- Berlin illüstrasyonu bu uygulama için yapay zekâ ile üretildi.

## Ara verme

Ders, konuşma, alıştırma, tekrar veya sınav ekranının üstündeki “Ara ver” düğmesine basın. Aynı cihaz ve tarayıcıda ana ekrandaki “Kaldığın yerden devam et” düğmesi son çalışmayı açar. Yarım kalan diğer derslere listeden erişebilirsiniz. Yazılı taslaklar, seçenek sırası, eşleştirmeler, işaretlenen ölçütler ve son geri bildirim de kaydedilir. Tarayıcı kaydının açık olması gerekir. Yedek, yarım kalan metinleri de içerir. Mikrofon kayıtları saklanmaz.
