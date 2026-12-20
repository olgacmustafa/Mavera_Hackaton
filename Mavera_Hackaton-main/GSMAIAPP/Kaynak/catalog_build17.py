from pathlib import Path
import json
root=Path(__file__).parent
raw=json.loads((root/'meb-catalog-source17.json').read_text())
# These are broad previous-program topic summaries, not TYMM future grade plans.
legacy={
4:{
'Matematik':'Doğal sayılar;Toplama ve çıkarma;Çarpma ve bölme;Kesirler;Kesirlerle işlemler;Zaman ölçme;Veri toplama ve değerlendirme;Geometrik cisimler ve şekiller;Geometride temel kavramlar;Uzamsal ilişkiler;Uzunluk ölçme;Çevre;Alan;Tartma;Sıvı ölçme',
'Fen Bilimleri':'Yer kabuğu ve Dünya’nın hareketleri;Besinlerimiz;Kuvvetin etkileri;Maddenin özellikleri;Aydınlatma ve ses teknolojileri;İnsan ve çevre;Basit elektrik devreleri',
'Türkçe':'Okuma ve anlama;Dinleme ve izleme;Konuşma;Yazma;Söz varlığı;Dil bilgisi ve yazım',
'Sosyal Bilgiler':'Birey ve toplum;Kültür ve miras;İnsanlar, yerler ve çevreler;Bilim, teknoloji ve toplum;Üretim, dağıtım ve tüketim;Etkin vatandaşlık;Küresel bağlantılar',
'İngilizce':'Classroom Rules;Nationality;Cartoon Characters;Free Time;My Day;Fun With Science;Jobs;My Clothes;My Friends;Food and Drinks',
'Din Kültürü ve Ahlak Bilgisi':'Günlük hayattaki dinî ifadeler;İslam’ı tanıyalım;Güzel ahlak;Hz. Muhammed’i tanıyalım;Din ve temizlik',
'İnsan Hakları, Yurttaşlık ve Demokrasi':'İnsan olmak;Hak, özgürlük ve sorumluluk;Adalet ve eşitlik;Uzlaşı;Kurallar;Birlikte yaşama',
'Trafik Güvenliği':'Trafikte güvenlik;Yaya ve yolcu;Trafik işaretleri;İlk yardım',
'Görsel Sanatlar':'Görsel iletişim ve biçimlendirme;Kültürel miras;Sanat eleştirisi ve estetik',
'Müzik':'Dinleme, söyleme ve çalma;Müziksel algı ve bilgilenme;Müziksel yaratıcılık;Müzik kültürü',
'Beden Eğitimi ve Oyun':'Hareket yetkinliği;Aktif ve sağlıklı hayat'},
8:{
'Matematik':'Çarpanlar ve katlar;Üslü ifadeler;Kareköklü ifadeler;Veri analizi;Basit olayların olasılığı;Cebirsel ifadeler ve özdeşlikler;Doğrusal denklemler;Eşitsizlikler;Üçgenler;Eşlik ve benzerlik;Dönüşüm geometrisi;Geometrik cisimler',
'Fen Bilimleri':'Mevsimler ve iklim;DNA ve genetik kod;Basınç;Madde ve endüstri;Basit makineler;Enerji dönüşümleri ve çevre bilimi;Elektrik yükleri ve elektrik enerjisi',
'Türkçe':'Sözcükte anlam;Cümlede anlam;Paragrafta anlam;Fiilimsiler;Cümlenin ögeleri;Fiilde çatı;Cümle türleri;Anlatım bozukluğu;Yazım kuralları;Noktalama;Görsel okuma ve metin türleri',
'T.C. İnkılap Tarihi ve Atatürkçülük':'Bir kahraman doğuyor;Millî uyanış;Millî bir destan;Atatürkçülük ve çağdaşlaşan Türkiye;Demokratikleşme;Atatürk dönemi Türk dış politikası;Atatürk’ün ölümü ve sonrası',
'İngilizce':'Friendship;Teen Life;In the Kitchen;On the Phone;The Internet;Adventures;Tourism;Chores;Science;Natural Forces',
'Din Kültürü ve Ahlak Bilgisi':'Kader inancı;Zekât ve sadaka;Din ve hayat;Hz. Muhammed’in örnekliği;Kur’an-ı Kerim ve özellikleri',
'Teknoloji ve Tasarım':'Tasarım süreci;Ürün geliştirme;İnovasyon;Enerji ve çevre;Mimari tasarım;Görsel iletişim',
'Görsel Sanatlar':'Görsel iletişim ve biçimlendirme;Kültürel miras;Sanat eleştirisi ve estetik',
'Müzik':'Dinleme, söyleme ve çalma;Müziksel algı ve bilgilenme;Müziksel yaratıcılık;Müzik kültürü',
'Beden Eğitimi ve Spor':'Hareket yetkinliği;Aktif ve sağlıklı hayat'},
12:{
'Matematik':'Üstel ve logaritmik fonksiyonlar;Diziler;Trigonometri;Dönüşümler;Limit ve süreklilik;Türev;İntegral;Analitik geometri',
'Fizik':'Çembersel hareket;Basit harmonik hareket;Dalga mekaniği;Atom fiziğine giriş ve radyoaktivite;Modern fizik;Modern fiziğin teknolojideki uygulamaları',
'Kimya':'Kimya ve elektrik;Karbon kimyasına giriş;Organik bileşikler;Enerji kaynakları ve bilimsel gelişmeler',
'Biyoloji':'Genden proteine;Canlılarda enerji dönüşümleri;Bitki biyolojisi;Canlılar ve çevre',
'Türk Dili ve Edebiyatı':'Giriş;Hikâye;Şiir;Roman;Tiyatro;Deneme;Söylev',
'T.C. İnkılap Tarihi ve Atatürkçülük':'20. yüzyıl başlarında Osmanlı Devleti ve dünya;Millî Mücadele;Atatürkçülük ve Türk inkılabı;İki savaş arası dönem;II. Dünya Savaşı;Savaş sonrası Türkiye;Toplumsal devrim ve dünya;21. yüzyılın eşiğinde Türkiye ve dünya',
'Coğrafya':'Doğal sistemler;Beşerî sistemler;Küresel ortam ve bölgeler;Çevre ve toplum',
'İngilizce':'Music;Friendship;Human Rights;Coming Soon;Psychology;Favors;News Stories;Alternative Energy;Technology;Manners',
'Din Kültürü ve Ahlak Bilgisi':'İslam ve bilim;Anadolu’da İslam;İslam düşüncesinde tasavvufi yorumlar;Güncel dinî meseleler;Hint ve Çin dinleri',
'Felsefe / seçmeli Mantık':'Mantığa giriş;Klasik mantık;Mantık ve dil;Sembolik mantık',
'Görsel Sanatlar':'Görsel iletişim;Kültürel miras;Sanat eleştirisi ve estetik',
'Müzik':'Dinleme ve söyleme;Müziksel algı;Müziksel yaratıcılık;Müzik kültürü',
'Beden Eğitimi ve Spor':'Hareket yetkinliği;Aktif ve sağlıklı hayat'}
}
def canonical(s):
 for a,b in [('İlkokul ','') ,('Ortaokul ',''),(' Dersi',''),(' Ve ',' ve '),('Bilişim Teknolojileri ve Yazılım','Bilişim Teknolojileri'),('T.C. İnkılap Tarihi ve Atatürkçülük','T.C. İnkılap Tarihi')]:
  s=s.replace(a,b)
 if s in ('İngilizce (9-12)','İngilizce (9-12. Sınıflar)'):s='İngilizce'
 return s
catalog={}
for g in range(1,13):
 if g in legacy:
  catalog[str(g)]=[dict(name=canonical(s),official=False,units=[dict(title=u,url='https://mufredat.meb.gov.tr/Programlar.aspx') for u in us.split(';')]) for s,us in legacy[g].items()]
 else:
  catalog[str(g)]=[dict(name=canonical(s['name']),official=True,units=s['units']) for s in raw[str(g)] if s['units']]
  if g>=4 and not any('Din Kültürü' in s['name'] for s in catalog[str(g)]):
   catalog[str(g)].append(dict(name='Din Kültürü ve Ahlak Bilgisi',official=False,units=[dict(title='İnanç, ibadet ve ahlak: sınıf düzeyine göre program kaynağı',url='https://mufredat.meb.gov.tr/Programlar.aspx')]))
# source dates and labels show that this is curriculum index not verified text.
(root/'ui/catalog17.js').write_text('const curriculumCatalog17='+json.dumps(catalog,ensure_ascii=False,separators=(',',':'))+';\n')
print('catalog',sum(len(s['units']) for ss in catalog.values() for s in ss),'units',sum(len(ss) for ss in catalog.values()),'grade-subject groups')
