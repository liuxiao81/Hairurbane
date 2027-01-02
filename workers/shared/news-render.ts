// HTML rendering helpers for the public news worker. Posts are plain markdown
// (headings, paragraphs, bold/italic, links, images, lists, blockquote, hr,
// code) — enough to render the existing 21 posts without a heavy MDX pipeline.

export const LANGS = ["en","fr","de","es","pt","ar","it","ru","pl","nl","sv","no","el","fi","da","th","tr","id","cs","hr","hu","ro","sk","sl","bg","sr","lv","lt","et","ms","tl","he","uz","kk","uk","fa","az"];

// Hero heading + subtitle per locale (mirrors src/i18n/generated/pages/news.ts).
export const NEWS_UI: Record<string, { title: string; subtitle: string }> = {
  "en": {
    title: "News",
    subtitle: "The latest from HAIR URBANE — product launches, company updates, and men's hair system guides",
  },
  "de": {
    title: "Nachrichten",
    subtitle: "Das Neueste von HAIR URBANE – Produkteinführungen, Unternehmensaktualisierungen und Ratgeber zum Haarsystem für Männer",
  },
  "es": {
    title: "Noticias",
    subtitle: "Lo último de HAIR URBANE: lanzamientos de productos, actualizaciones de la empresa y guías de sistemas capilares para hombres.",
  },
  "fr": {
    title: "Actualités",
    subtitle: "Dernières nouveautés de HAIR URBANE — lancements de produits, mises à jour de l'entreprise et guides sur le système capillaire pour hommes",
  },
  "it": {
    title: "Novità",
    subtitle: "Le ultime novità da HAIR URBANE: lanci di prodotti, aggiornamenti aziendali e guide sui sistemi capillari per uomo",
  },
  "pt": {
    title: "Notícias",
    subtitle: "As últimas novidades de HAIR URBANE — lançamentos de produtos, atualizações de empresas e guias de sistemas capilares masculinos",
  },
  "ru": {
    title: "Новости",
    subtitle: "Последние новости от HAIR URBANE — анонсы продуктов, новости компании и руководства по системам мужских волос.",
  },
  "pl": {
    title: "Wiadomości",
    subtitle: "Najnowsze od HAIR URBANE — premiery produktów, aktualizacje firmy i przewodniki po systemach pielęgnacji włosów dla mężczyzn",
  },
  "ar": {
    title: "أخبار",
    subtitle: "الأحدث من HAIR URBANE — إطلاق المنتجات وتحديثات الشركة وأدلة نظام شعر الرجال",
  },
  "nl": {
    title: "Nieuws",
    subtitle: "Het laatste nieuws van HAIR URBANE — productlanceringen, bedrijfsupdates en handleidingen voor haarsystemen voor mannen",
  },
  "no": {
    title: "Nyheter",
    subtitle: "Det siste fra HAIR URBANE – produktlanseringer, firmaoppdateringer og systemveiledninger for herrehår",
  },
  "sv": {
    title: "Nyheter",
    subtitle: "Det senaste från HAIR URBANE — produktlanseringar, företagsuppdateringar och guider för mäns hårsystem",
  },
  "el": {
    title: "Νέα",
    subtitle: "Το πιο πρόσφατο από HAIR URBANE — κυκλοφορίες προϊόντων, ενημερώσεις εταιρείας και οδηγοί συστήματος ανδρικών μαλλιών",
  },
  "fi": {
    title: "Uutiset",
    subtitle: "Uusimmat HAIR URBANE: tuotelanseeraukset, yrityspäivitykset ja miesten hiusjärjestelmäoppaat",
  },
  "da": {
    title: "Nyheder",
    subtitle: "Det seneste fra HAIR URBANE — produktlanceringer, virksomhedsopdateringer og vejledninger til mænds hårsystem",
  },
  "th": {
    title: "ข่าว",
    subtitle: "ข้อมูลล่าสุดจาก HAIR URBANE — การเปิดตัวผลิตภัณฑ์ ข้อมูลอัปเดตของบริษัท และคำแนะนำเกี่ยวกับระบบเส้นผมของผู้ชาย",
  },
  "tr": {
    title: "Haberler",
    subtitle: "HAIR URBANE ile ilgili en son gelişmeler — ürün lansmanları, şirket güncellemeleri ve erkek saç sistemi kılavuzları",
  },
  "id": {
    title: "Berita",
    subtitle: "Yang terbaru dari HAIR URBANE — peluncuran produk, pembaruan perusahaan, dan panduan sistem rambut pria",
  },
  "cs": {
    title: "Novinky",
    subtitle: "Nejnovější z HAIR URBANE – uvedení produktů na trh, aktualizace společnosti a příručky pro pánské vlasové systémy",
  },
  "hr": {
    title: "Vijesti",
    subtitle: "Najnovije iz HAIR URBANE — lansiranje proizvoda, ažuriranja tvrtke i vodiči za muški sustav kose",
  },
  "hu": {
    title: "Hírek",
    subtitle: "A HAIR URBANE legfrissebb hírei – termékbemutatók, vállalati frissítések és férfi hajrendszeri útmutatók",
  },
  "ro": {
    title: "Știri",
    subtitle: "Cele mai recente de la HAIR URBANE — lansări de produse, actualizări ale companiei și ghiduri pentru sistemul de păr pentru bărbați",
  },
  "sk": {
    title: "Správy",
    subtitle: "Najnovšie z HAIR URBANE – uvedenie produktov na trh, aktualizácie spoločnosti a sprievodcovia systémom na úpravu vlasov pre mužov",
  },
  "sl": {
    title: "Novice",
    subtitle: "Najnovejše iz HAIR URBANE — predstavitve izdelkov, posodobitve podjetja in vodniki za moške pričeske",
  },
  "bg": {
    title: "Новини",
    subtitle: "Най-новото от HAIR URBANE — представяне на продукти, фирмени актуализации и ръководства за мъжка система за коса",
  },
  "sr": {
    title: "Вести",
    subtitle: "Најновије од HAIR URBANE — представљања производа, ажурирања компаније и водичи за мушке системе косе",
  },
  "lv": {
    title: "Jaunumi",
    subtitle: "Jaunākais no HAIR URBANE — produktu izlaišana, uzņēmuma atjauninājumi un vīriešu matu sistēmu ceļveži",
  },
  "lt": {
    title: "Naujienos",
    subtitle: "Naujausia informacija iš HAIR URBANE – produktų pristatymai, įmonės atnaujinimai ir vyrų plaukų sistemos vadovai",
  },
  "et": {
    title: "Uudised",
    subtitle: "Värskeim HAIR URBANE – tooteesitlused, ettevõtte värskendused ja meeste juuksesüsteemi juhendid",
  },
  "ms": {
    title: "Berita",
    subtitle: "Terbaru daripada HAIR URBANE — pelancaran produk, kemas kini syarikat dan panduan sistem rambut lelaki",
  },
  "tl": {
    title: "Balita",
    subtitle: "Ang pinakabago mula sa HAIR URBANE — mga paglulunsad ng produkto, mga update ng kumpanya, at mga gabay sa sistema ng buhok ng lalaki",
  },
  "he": {
    title: "חדשות",
    subtitle: "האחרון מ-HAIR URBANE - השקות מוצרים, עדכוני חברה ומדריכים למערכות שיער לגברים",
  },
  "uz": {
    title: "Yangiliklar",
    subtitle: "Eng soʻnggi HAIR URBANE — mahsulot taqdimoti, kompaniya yangilanishlari va erkaklar soch tizimi qoʻllanmalari",
  },
  "kk": {
    title: "Жаңалықтар",
    subtitle: "Ең соңғы HAIR URBANE — өнім шығарылымдары, компания жаңартулары және ерлерге арналған шаш жүйесі бойынша нұсқаулықтар",
  },
  "uk": {
    title: "Новини",
    subtitle: "Останнє від HAIR URBANE — випуски продуктів, оновлення компанії та посібники з систем чоловічого волосся",
  },
  "fa": {
    title: "اخبار",
    subtitle: "جدیدترین موارد از HAIR URBANE — راه‌اندازی محصول، به‌روزرسانی‌های شرکت، و راهنمای سیستم موهای مردانه",
  },
  "az": {
    title: "Xəbərlər",
    subtitle: "Ən son HAIR URBANE — məhsul təqdimatları, şirkət yeniləmələri və kişi saç sistemi bələdçiləri",
  },
};

export interface NewsChrome {
  contact: string;
  next: string;
  noPosts: string;
  related: string;
  minRead: string;
  footerTagline: string;
  visitSite: string;
  rssDesc: string;
  categoryNotFound: string;
  postNotFound: string;
  notFound: string;
}

export const NEWS_CHROME: Record<string, NewsChrome> = {
  "en": {"contact":"Contact","next":"Next →","noPosts":"No posts yet","related":"Related","minRead":"{n} min read","footerTagline":"Men's Human Hair Systems & Hairpieces","visitSite":"Visit hairurbane.com","rssDesc":"Latest news from HAIR URBANE","categoryNotFound":"404 — Category not found","postNotFound":"404 — Post not found","notFound":"Not found"},
  "de": {"contact":"Kontakt","next":"Weiter →","noPosts":"Noch keine Beiträge","related":"Verwandte","minRead":"{n} Min. gelesen","footerTagline":"Echthaarsysteme und Haarteile für Herren","visitSite":"Besuchen Sie hairurbane.com","rssDesc":"Aktuelle Nachrichten von HAIR URBANE","categoryNotFound":"404 – Kategorie nicht gefunden","postNotFound":"404 – Beitrag nicht gefunden","notFound":"Nicht gefunden"},
  "es": {"contact":"Contacto","next":"Siguiente →","noPosts":"Aún no hay publicaciones","related":"Relacionado","minRead":"{n} lectura mínima","footerTagline":"Sistemas y postizos de cabello humano para hombres","visitSite":"Visitar hairurbane.com","rssDesc":"Últimas noticias de HAIR URBANE","categoryNotFound":"404 — Categoría no encontrada","postNotFound":"404 — Publicación no encontrada","notFound":"No encontrado"},
  "fr": {"contact":"Contacter","next":"Suivant →","noPosts":"Pas encore de messages","related":"Connexes","minRead":"{n} min de lecture","footerTagline":"Systèmes capillaires et postiches pour hommes","visitSite":"Visitez hairurbane.com","rssDesc":"Dernières nouvelles de HAIR URBANE","categoryNotFound":"404 — Catégorie introuvable","postNotFound":"404 — Message introuvable","notFound":"Pas trouvé"},
  "it": {"contact":"Contatto","next":"Avanti →","noPosts":"Nessun post ancora","related":"Relativo","minRead":"{n} min letto","footerTagline":"Sistemi di capelli umani e posticci per uomo","visitSite":"Visita hairurbane.com","rssDesc":"Ultime notizie da HAIR URBANE","categoryNotFound":"404 — Categoria non trovata","postNotFound":"404 — Messaggio non trovato","notFound":"Non trovato"},
  "pt": {"contact":"Contato","next":"Próximo →","noPosts":"Nenhuma postagem ainda","related":"Relacionado","minRead":"{n} min de leitura","footerTagline":"Sistemas e postiços para cabelo humano masculino","visitSite":"Visite hairhome.com","rssDesc":"Últimas notícias de HAIR URBANE","categoryNotFound":"404 — Categoria não encontrada","postNotFound":"404 – Postagem não encontrada","notFound":"Não encontrado"},
  "ru": {"contact":"Контакт","next":"Далее →","noPosts":"Пока нет сообщений","related":"Похожие","minRead":"{n} минута чтения","footerTagline":"Мужские системы и накладки из натуральных волос","visitSite":"Посетите сайт hairurbane.com.","rssDesc":"Последние новости от HAIR URBANE","categoryNotFound":"404 — Категория не найдена","postNotFound":"404 — Сообщение не найдено","notFound":"Не найден"},
  "pl": {"contact":"Kontakt","next":"Dalej →","noPosts":"Nie ma jeszcze żadnych postów","related":"Powiązane","minRead":"{n} min odczytu","footerTagline":"Męskie systemy i treski z ludzkich włosów","visitSite":"Odwiedź hairurbane.com","rssDesc":"Najnowsze wiadomości z HAIR URBANE","categoryNotFound":"404 — Nie znaleziono kategorii","postNotFound":"404 — Nie znaleziono wpisu","notFound":"Nie znaleziono"},
  "ar": {"contact":"الاتصال","next":"التالي →","noPosts":"لا توجد مشاركات حتى الآن","related":"ذات صلة","minRead":"{n} دقيقة للقراءة","footerTagline":"أنظمة وبوسطيجات الشعر البشري للرجال","visitSite":"قم بزيارة موقع hairurbane.com","rssDesc":"آخر الأخبار من HAIR URBANE","categoryNotFound":"404 - لم يتم العثور على الفئة","postNotFound":"404 - لم يتم العثور على المشاركة","notFound":"لم يتم العثور عليه"},
  "nl": {"contact":"Contacteer","next":"Volgende →","noPosts":"Nog geen berichten","related":"Gerelateerd","minRead":"{n} min gelezen","footerTagline":"Menselijk haarsystemen en haarstukjes voor heren","visitSite":"Bezoek hairurbane.com","rssDesc":"Laatste nieuws van HAIR URBANE","categoryNotFound":"404 — Categorie niet gevonden","postNotFound":"404 — Bericht niet gevonden","notFound":"Niet gevonden"},
  "no": {"contact":"Kontakt","next":"Neste →","noPosts":"Ingen innlegg ennå","related":"Beslektet","minRead":"{n} min lest","footerTagline":"Menneskehårsystemer og hårpynt for menn","visitSite":"Besøk hairurbane.com","rssDesc":"Siste nytt fra HAIR URBANE","categoryNotFound":"404 — Kategori ikke funnet","postNotFound":"404 — Post ikke funnet","notFound":"Ikke funnet"},
  "sv": {"contact":"Kontakta","next":"Nästa →","noPosts":"Inga inlägg ännu","related":"Relaterat","minRead":"{n} min läst","footerTagline":"Mänskligt hårsystem och hårstycken för män","visitSite":"Besök hairurbane.com","rssDesc":"Senaste nytt från HAIR URBANE","categoryNotFound":"404 — Kategori hittades inte","postNotFound":"404 — Post ej funnen","notFound":"Hittade inte"},
  "el": {"contact":"Επικοινωνία","next":"Επόμενο →","noPosts":"Δεν υπάρχουν ακόμη δημοσιεύσεις","related":"Σχετικά","minRead":"{n} λεπτά ανάγνωσης","footerTagline":"Ανδρικά Συστήματα Ανθρώπινων Μαλλιών & Κομμώσεις","visitSite":"Επισκεφθείτε το hairurbane.com","rssDesc":"Τελευταία νέα από HAIR URBANE","categoryNotFound":"404 — Η κατηγορία δεν βρέθηκε","postNotFound":"404 — Η ανάρτηση δεν βρέθηκε","notFound":"Δεν βρέθηκε"},
  "fi": {"contact":"Ota yhteyttä","next":"Seuraava →","noPosts":"Ei viestejä vielä","related":"Liittyvät","minRead":"{n} minuuttia luettua","footerTagline":"Miesten hiusjärjestelmät ja hiuslisäkkeet","visitSite":"Käy osoitteessa hairurbane.com","rssDesc":"Viimeisimmät uutiset käyttäjältä HAIR URBANE","categoryNotFound":"404 — Luokkaa ei löydy","postNotFound":"404 - Viestiä ei löydy","notFound":"Ei löytynyt"},
  "da": {"contact":"Kontakt","next":"Næste →","noPosts":"Ingen indlæg endnu","related":"Relateret","minRead":"{n} min læst","footerTagline":"Menneskehårsystemer og hårstykker til mænd","visitSite":"Besøg hairurbane.com","rssDesc":"Seneste nyt fra HAIR URBANE","categoryNotFound":"404 — Kategori ikke fundet","postNotFound":"404 — Post ikke fundet","notFound":"Ikke fundet"},
  "th": {"contact":"ติดต่อ","next":"ถัดไป →","noPosts":"ยังไม่มีการโพสต์","related":"ที่เกี่ยวข้อง","minRead":"{n} นาทีที่อ่าน","footerTagline":"ระบบผมมนุษย์และแฮร์พีซของบุรุษ","visitSite":"เยือน hairurbane.com","rssDesc":"ข่าวล่าสุดจาก HAIR URBANE","categoryNotFound":"404 — ไม่พบหมวดหมู่","postNotFound":"404 — ไม่พบโพสต์","notFound":"ไม่พบ"},
  "tr": {"contact":"İletişim","next":"Sonraki →","noPosts":"Henüz gönderi yok","related":"İlgili","minRead":"{n} dakika okuma","footerTagline":"Erkek Gerçek Saç Sistemleri ve Saç Parçaları","visitSite":"hairurbane.com'u ziyaret edin","rssDesc":"HAIR URBANE'dan son haberler","categoryNotFound":"404 — Kategori bulunamadı","postNotFound":"404 — Gönderi bulunamadı","notFound":"Bulunamadı"},
  "id": {"contact":"Kontak","next":"Selanjutnya →","noPosts":"Belum ada postingan","related":"Terkait","minRead":"{n} mnt dibaca","footerTagline":"Sistem & Potongan Rambut Manusia Pria","visitSite":"Kunjungi hairurbane.com","rssDesc":"Berita terbaru dari HAIR URBANE","categoryNotFound":"404 — Kategori tidak ditemukan","postNotFound":"404 — Pos tidak ditemukan","notFound":"Tidak ditemukan"},
  "cs": {"contact":"Kontakt","next":"Další →","noPosts":"Zatím žádné příspěvky","related":"Související","minRead":"{n} min čtení","footerTagline":"Pánské vlasové systémy a příčesky","visitSite":"Navštivte hairurbane.com","rssDesc":"Nejnovější zprávy z HAIR URBANE","categoryNotFound":"404 — Kategorie nenalezena","postNotFound":"404 — Příspěvek nenalezen","notFound":"Nenalezeno"},
  "hr": {"contact":"kontakt","next":"Dalje →","noPosts":"Još nema postova","related":"Povezano","minRead":"{n} min čitanja","footerTagline":"Muški sustavi za kosu i ulošci za kosu","visitSite":"Posjetite hairurbane.com","rssDesc":"Najnovije vijesti iz HAIR URBANE","categoryNotFound":"404 — Kategorija nije pronađena","postNotFound":"404 — Post nije pronađen","notFound":"Nije pronađeno"},
  "hu": {"contact":"Kapcsolatfelvétel","next":"Következő →","noPosts":"Még nincsenek bejegyzések","related":"Kapcsolódó","minRead":"{n} perc olvasás","footerTagline":"Férfi emberi hajrendszerek és hajszálak","visitSite":"Látogassa meg a hairurbane.com webhelyet","rssDesc":"Legfrissebb hírek innen: HAIR URBANE","categoryNotFound":"404 – A kategória nem található","postNotFound":"404 – A bejegyzés nem található","notFound":"Nem található"},
  "ro": {"contact":"Contact","next":"Următorul →","noPosts":"Nicio postare încă","related":"Înrudit","minRead":"{n} minut de citit","footerTagline":"Sisteme de păr uman și posturi pentru bărbați","visitSite":"Vizitați hairurbane.com","rssDesc":"Cele mai recente știri de la HAIR URBANE","categoryNotFound":"404 — Categoria nu a fost găsită","postNotFound":"404 — Postare nu a fost găsită","notFound":"Nu a fost găsit"},
  "sk": {"contact":"Kontaktovať","next":"Ďalej →","noPosts":"Zatiaľ žiadne príspevky","related":"Súvisiace","minRead":"{n} min","footerTagline":"Pánske ľudské vlasové systémy a príčesky","visitSite":"Navštívte hairurbane.com","rssDesc":"Najnovšie správy z HAIR URBANE","categoryNotFound":"404 — Kategória sa nenašla","postNotFound":"404 — Príspevok sa nenašiel","notFound":"Nenájdené"},
  "sl": {"contact":"Kontakt","next":"Naprej →","noPosts":"Ni še nobene objave","related":"Povezano","minRead":"{n} min branja","footerTagline":"Moški lasni sistemi in lasni vložki","visitSite":"Obiščite hairurbane.com","rssDesc":"Zadnje novice iz HAIR URBANE","categoryNotFound":"404 — Kategorija ni najdena","postNotFound":"404 — Objave ni bilo mogoče najti","notFound":"Ni najden"},
  "bg": {"contact":"Контакт","next":"Следваща →","noPosts":"Все още няма публикации","related":"Свързани","minRead":"{n} мин. четене","footerTagline":"Мъжки системи за човешка коса и прически","visitSite":"Посетете hairurbane.com","rssDesc":"Последни новини от HAIR URBANE","categoryNotFound":"404 — Категорията не е намерена","postNotFound":"404 — Постът не е намерен","notFound":"Не е намерено"},
  "sr": {"contact":"Контакт","next":"Следеће →","noPosts":"Још нема постова","related":"Релатед","minRead":"{n} мин читања","footerTagline":"Мушки системи и делови за косу","visitSite":"Посетите хаирурбане.цом","rssDesc":"Најновије вести од HAIR URBANE","categoryNotFound":"404 — Категорија није пронађена","postNotFound":"404 — Порука није пронађена","notFound":"Није пронађено"},
  "lv": {"contact":"Sazināties","next":"Nākamais →","noPosts":"Vēl nav nevienas ziņas","related":"Saistīts","minRead":"{n} min lasīts","footerTagline":"Vīriešu matu sistēmas un šinjoni","visitSite":"Apmeklējiet vietni hairurbane.com","rssDesc":"Jaunākās ziņas no HAIR URBANE","categoryNotFound":"404 — kategorija nav atrasta","postNotFound":"404 — ziņa nav atrasta","notFound":"Nav atrasts"},
  "lt": {"contact":"Susisiekite","next":"Kitas →","noPosts":"Dar nėra pranešimų","related":"Susiję","minRead":"{n} min. skaitymo","footerTagline":"Vyrų plaukų sistemos ir plaukų papuošalai","visitSite":"Apsilankykite adresu hairurbane.com","rssDesc":"Paskutinės naujienos iš HAIR URBANE","categoryNotFound":"404 – Kategorija nerasta","postNotFound":"404 — Įrašas nerastas","notFound":"Nerasta"},
  "et": {"contact":"Võtke ühendust","next":"Järgmine →","noPosts":"Pole veel postitusi","related":"Seotud","minRead":"{n} min lugemist","footerTagline":"Meeste juuksesüsteemid ja -juuksed","visitSite":"Külastage saiti hairurbane.com","rssDesc":"Viimased uudised saidilt HAIR URBANE","categoryNotFound":"404 — kategooriat ei leitud","postNotFound":"404 – postitust ei leitud","notFound":"Ei leitud"},
  "ms": {"contact":"Kenalan","next":"Seterusnya →","noPosts":"Tiada siaran lagi","related":"Berkaitan","minRead":"{n} bacaan min","footerTagline":"Sistem Rambut Manusia & Potongan Rambut Lelaki","visitSite":"Lawati hairurbane.com","rssDesc":"Berita terkini daripada HAIR URBANE","categoryNotFound":"404 — Kategori tidak ditemui","postNotFound":"404 — Catatan tidak ditemui","notFound":"Tidak dijumpai"},
  "tl": {"contact":"Makipag-ugnayan","next":"Susunod →","noPosts":"Wala pang post","related":"Kaugnay","minRead":"{n} min na nabasa","footerTagline":"Mga Sistema at Piraso ng Buhok ng Lalaki","visitSite":"Bisitahin ang hairurbane.com","rssDesc":"Pinakabagong balita mula sa HAIR URBANE","categoryNotFound":"404 — Hindi natagpuan ang kategorya","postNotFound":"404 — Hindi nahanap ang post","notFound":"Hindi nahanap"},
  "he": {"contact":"צור קשר","next":"הבא →","noPosts":"אין עדיין פוסטים","related":"קשורים","minRead":"{n} דקות קריאה","footerTagline":"מערכות שיער אדם ותסרוקות שיער לגברים","visitSite":"בקר בכתובת hairurbane.com","rssDesc":"החדשות האחרונות מ-HAIR URBANE","categoryNotFound":"404 - הקטגוריה לא נמצאה","postNotFound":"404 - פוסט לא נמצא","notFound":"לא נמצא"},
  "uz": {"contact":"Aloqa","next":"Keyingi →","noPosts":"Hozircha postlar yo‘q","related":"Aloqador","minRead":"{n} daqiqa oʻqish","footerTagline":"Erkaklar soch tizimlari va soch turmagi","visitSite":"hairurbane.com saytiga tashrif buyuring","rssDesc":"HAIR URBANE dan soʻnggi yangiliklar","categoryNotFound":"404 - Turkum topilmadi","postNotFound":"404 - Xabar topilmadi","notFound":"Topilmadi"},
  "kk": {"contact":"Байланыс","next":"Келесі →","noPosts":"Әлі жазбалар жоқ","related":"Қатысты","minRead":"{n} мин оқу","footerTagline":"Ерлерге арналған шаш жүйелері және шаштары","visitSite":"hairurbane.com сайтына кіріңіз","rssDesc":"HAIR URBANE соңғы жаңалықтары","categoryNotFound":"404 — Санат табылмады","postNotFound":"404 — Хабарлама табылмады","notFound":"Табылмады"},
  "uk": {"contact":"контакт","next":"Далі →","noPosts":"Дописів ще немає","related":"Пов'язані","minRead":"{n} хв читання","footerTagline":"Чоловічі системи людського волосся та шиньони","visitSite":"Відвідайте hairurbane.com","rssDesc":"Останні новини від HAIR URBANE","categoryNotFound":"404 — Категорія не знайдена","postNotFound":"404 — Повідомлення не знайдено","notFound":"Не знайдено"},
  "fa": {"contact":"تماس بگیرید","next":"بعدی →","noPosts":"هنوز هیچ پستی وجود ندارد","related":"مرتبط","minRead":"{n} دقیقه خواندن","footerTagline":"سیستم های موی انسان و مدل موی مردانه","visitSite":"از hairurbane.com دیدن کنید","rssDesc":"آخرین اخبار از HAIR URBANE","categoryNotFound":"404 — رده یافت نشد","postNotFound":"404 - پست یافت نشد","notFound":"یافت نشد"},
  "az": {"contact":"Əlaqə","next":"Sonrakı →","noPosts":"Hələ post yoxdur","related":"Əlaqədar","minRead":"{n} dəq oxu","footerTagline":"Kişi İnsan Saç Sistemləri və Saç Parçaları","visitSite":"hairurbane.com saytına daxil olun","rssDesc":"HAIR URBANE-dan ən son xəbərlər","categoryNotFound":"404 — Kateqoriya tapılmadı","postNotFound":"404 — Yazı tapılmadı","notFound":"Tapılmadı"},
};

export function escapeHtml(s: string): string {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function escapeAttr(s: string): string {
  return escapeHtml(s).replace(/'/g, '&#39;');
}

function inline(text: string): string {
  return text
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, '<a href="$2">$1</a>')
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '');
}

export interface MarkdownResult {
  html: string;
  safeLinks: { href: string; text: string }[];
}

// NOTE: links are intentionally returned for the llms/`markdown`-flavored
// endpoints; `renderMarkdown` itself just produces HTML.
export function renderMarkdown(md: string): MarkdownResult {
  const safeLinks: { href: string; text: string }[] = [];
  const lines = String(md ?? '').split(/\r?\n/);
  const out: string[] = [];
  let para: string[] = [];
  let list: string[] = [];
  let listTag = 'ul';
  let code: string[] | null = null;

  const flushPara = () => {
    if (para.length) {
      out.push(`<p>${inline(para.join(' '))}</p>`);
      para = [];
    }
  };
  const flushList = () => {
    if (list.length) {
      out.push(`<${listTag}>${list.map((li) => `<li>${li}</li>`).join('')}</${listTag}>`);
      list = [];
    }
  };

  for (const raw of lines) {
    if (code !== null) {
      if (raw.trim().startsWith('```')) {
        out.push(`<pre><code>${escapeHtml(code.join('\n'))}</code></pre>`);
        code = null;
      } else code.push(raw);
      continue;
    }
    const line = raw.trim();

    if (line.startsWith('```')) {
      flushPara();
      flushList();
      code = [];
      continue;
    }
    if (/^#{1,6}\s/.test(line)) {
      flushPara();
      flushList();
      const level = line.match(/^#+/)![0].length;
      out.push(`<h${level}>${inline(line.replace(/^#+\s*/, ''))}</h${level}>`);
      continue;
    }
    if (/^(>+\s?)/.test(line)) {
      flushPara();
      flushList();
      out.push(`<blockquote>${inline(line.replace(/^>\s?/, ''))}</blockquote>`);
      continue;
    }
    if (line === '---' || line === '***' || line === '___') {
      flushPara();
      flushList();
      out.push('<hr />');
      continue;
    }
    if (/^[-*+]\s+/.test(line)) {
      flushPara();
      if (listTag !== 'ul') {
        flushList();
        listTag = 'ul';
      }
      list.push(inline(line.replace(/^[-*+]\s+/, '')));
      continue;
    }
    if (/^\d+\.\s+/.test(line)) {
      flushPara();
      if (listTag !== 'ol') {
        flushList();
        listTag = 'ol';
      }
      list.push(inline(line.replace(/^\d+\.\s+/, '')));
      continue;
    }
    if (line === '') {
      flushPara();
      flushList();
      continue;
    }
    para.push(raw.trim());
  }
  flushPara();
  flushList();
  if (code !== null) out.push(`<pre><code>${escapeHtml(code.join('\n'))}</code></pre>`);

  return { html: out.join('\n'), safeLinks };
}

export function sanitizeUrl(u: string): string {
  const s = String(u ?? '').trim();
  if (/^(https?:|mailto:|tel:)/.test(s) || s.startsWith('/')) return s;
  return '';
}

export function toSlug(s: string): string {
  return s
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export const categorySlug = toSlug;
export const tagSlug = toSlug;

export function readingTime(body: string): number {
  // 泰文无词间空格：空白分词低估 ~4-5 倍；泰文字符按 5 字符/词折算（与 generate-sitemaps 同口径）
  const thaiChars = ((body || '').match(/[\u0E00-\u0E7F]/g) || []).length;
  const words = thaiChars
    ? Math.floor(thaiChars / 5) + (body || '').replace(/[\u0E00-\u0E7F]/g, ' ').trim().split(/\s+/).filter(Boolean).length
    : (body || '').trim().split(/\s+/).filter(Boolean).length;
  if (words === 0) return 1;
  return Math.max(1, Math.round(words / 200));
}

export function excerptFromBody(body: string, len = 200): string {
  const text = (body || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#*`_>[\]()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > len ? text.slice(0, len).trimEnd() + '…' : text;
}

export function formatDate(d: Date, lang = 'en'): string {
  if (Number.isNaN(d.getTime())) return '';
  try {
    return new Intl.DateTimeFormat(lang === 'ar' ? 'ar' : lang, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(d);
  } catch {
    return d.toISOString().slice(0, 10);
  }
}

export function isoDate(d: Date): string {
  return Number.isNaN(d.getTime()) ? '' : d.toISOString();
}
