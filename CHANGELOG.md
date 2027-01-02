# 10base: přehled změn

Verze se označují MAJOR.MINOR.PATCH. Číslo je v `version.js`, vydání se označí tagem `vX.Y.Z`.
Postup vydání: zvýšit číslo a datum ve `version.js`, doplnit tento soubor, nasadit, `git tag -a vX.Y.Z -m "…"` a `git push --tags`.

## 5.9.0 (2. 1. 2027)
Úkoly z To-do listu akce (ryder) se objevují na Přehledu (nápad Lukáše).
- U položek „Před koncertem“ je nové pole **Termín splnění** (datum). Položky „V den koncertu“ mají termín automaticky podle data akce.
- Karta Úkoly na Přehledu, záložka Moje: úkoly z ryderu, kde je člen mezi „Kdo to zařídí“ (u více lidí je vidí všichni). Ukazují část (Před / V den koncertu), akci, termín a „po termínu“; klepnutím se otevře akce.
- Úkol jde odškrtnout přímo z Přehledu. Odškrtnout smí přidělený člen a správce; stav se ukládá vedle ryderu (`rider_done`), takže ryder dál upravuje jen správce, Owner a ART. V detailu akce a ve formuláři je odškrtnutí vidět.
- Záložka Všechny má novou sekci **Příprava akcí** se všemi otevřenými úkoly z ryderů.
- Marek zná tyto úkoly (nástroj Moje úkoly a ranní shrnutí).
- Každá položka ryderu má pevné id.

## 5.8.1 (2. 1. 2027)
Aktivita skupiny řadí členy stejně jako docházka: podle hlasů (1. tenor, 2. tenor, 1. bas, 2. bas), uvnitř hlasu v pořadí z databáze. Stejné pořadí má PDF, CSV i report od Marka.

## 5.8.0 (2. 1. 2027)
Nová záložka Aktivita skupiny ve Správě členů (jen správce a Owner).
- Aktivita každého člena v procentech za zvolené období: 3 měsíce, pololetí, rok (posledních 12 měsíců) nebo vlastní od–do; filtr Všechny / Zkoušky / Vystoupení.
- U člena po rozbalení seznam akcí se stavem Přijdu / Možná / Nepřijdu, důvodem a případně skutečnou účastí.
- Tlačítka Stáhnout PDF (přehled a podrobnosti po členech) a CSV (pro Excel).
- Aktivita = podíl proběhlých akcí, na které člen potvrdil „Přijdu“; u akcí s potvrzenou docházkou platí skutečná účast. Zrušené akce se nepočítají, „Možná“ se nepočítá jako účast. Kdo nastoupil během období, počítá se od data nástupu.
- Výpočet a PDF dělá server, stejný report pošle na požádání i Marek (PDF pod odpovědí v chatu).
- Správa členů má záložky Členové a Aktivita skupiny (seznam členů se nezměnil).

## 5.7.2 (2. 1. 2027)
Oprava: karta Nejbližší akce na Přehledu ukazovala šablonu opakované akce (se starým datem a časem) místo skutečné nejbližší akce, takže byla o den dřív a s jiným časem než v seznamu Akce. Šablony se už při hledání nejbližší akce přeskakují (karta, její obnova a výběr akce v Energii).

## 5.7.1 (16. 12. 2026)
Doprava: v detailu akce jsou i místa obsazená jinými lidmi než členy (rodina, hosté) vybarvená stejně jako ostatní obsazená místa. Dřív byla šedá, takže plné auto vypadalo napůl prázdné.

## 5.7.0 (6. 12. 2026)
Shrnutí od Marka nově obsahuje oddíl „K nejbližší akci“ s praktickými informacemi o nejbližším koncertu, soustředění, soutěži apod. (do 21 dnů): kdy a kde, tvoje odpověď, sraz, oblečení, doprava, strava a spacáky, a v posledním týdnu i harmonogram. Nejbližší zkouška zůstává v části „Pro tebe“. Kdo má u akce Nepřijdu, vidí jen základní řádek. Text shrnutí je ve větách (souvislý odstavec u každého oddílu), ne v odrážkách.

## 5.6.0 (6. 12. 2026)
Nová karta Shrnutí od Marka na Přehledu.
- Marek každé ráno (kolem 6:00) shrne, co je potřeba udělat ty („Pro tebe“: nevyplněná docházka, úkoly po termínu nebo s blížícím se termínem, nejbližší akce) a co se děje ve skupině („Ve skupině“: obsazení nejbližších akcí, slabší hlasy, nová aktualita, úkoly bez zodpovědného).
- Fakta skládá server z dat v databázi; Marek je jen přeformuluje. Když model nefunguje, zobrazí se věty složené přímo z faktů.
- Odkaz Obnovit shrnutí přepočítá (nejvýš 3× denně, nejdřív po minutě). Zeptat se Marka otevře chat s Markem.
- Kartu lze skrýt nebo přesunout v Nastavení > Přehled. Hostům se nezobrazuje. Admin přepnutý na jiného člena ji nevidí.

## 5.5.4 (5. 12. 2026)
Na kartě Úkoly se u společných úkolů už nepíše „Úkol sboru“ (úkoly s vazbou na akci mají dál řádek „Marketing · kanál · akce“). Je-li u úkolu termín, ukáže se jen on; úkol bez termínu nemá pod názvem prázdný řádek.

## 5.5.3 (4. 12. 2026)
Bezpečnost a opravy po celkové diagnostice.
- Role se po spuštění ověří v databázi (`/rolesByUid`): změna role se projeví bez odhlášení. Role Owner má v aplikaci stejné funkce jako ADMIN (v databázi je má už dřív).
- Odstraněna nepoužívaná kontrola PINu v prohlížeči (`verifyPin`).
- Opravy: položky Google Drive, Odebírat kalendář a Discord v profilovém menu končily chybou `closeProfileMenu is not defined`; okno Přepnout člena nešlo zavřít klepnutím mimo okno; obrázky v CVT měly neplatný atribut výšky (chyby v konzoli).
- Vzhled: emoji místo ikon nahrazena textem nebo ikonou (Otevřít klávesy, grilovačka, nadpisy CVT, Zavolat, dnešní koncert).

## 5.5.2 (2. 12. 2026)
U akce s hovorem naplánovaným v 10chat (v poli „Odkaz na online call“ je odkaz na hovor v 10chat) je přepínač „Poslat do Discordu“ ve formuláři ve výchozím stavu vypnutý. Jeho volba se nepřenáší do výchozího nastavení ostatních akcí.

## 5.5.1 (1. 12. 2026)
Stavový řádek iPhonu (aplikace na ploše) teď sleduje režim aplikace, ne systému, stejně jako v 10chat: stránka jde pod průhledný stavový řádek (`apple-mobile-web-app-status-bar-style` = `black-translucent`, `viewport-fit=cover`), takže světlý nebo tmavý režim přepnutý v aplikaci změní i lištu nahoře. Obsah se odsadí o bezpečnou zónu, přilepené záhlaví drží pod ní a pevný proužek zakrývá obsah, který se pod stavovým řádkem posouvá. Barva lišty se přepíná i při změně třídy `dark` na `html` (platform.js), ne jen na `body`. Přihlašovací a úvodní stránka mají stejné nastavení.

## 5.5.0 (30. 11. 2026)
- Detail akce, záložka Info: mezi řádky údajů a tlačítkem Navigovat je okno s mapou Google podle pole Místo (u akcí bez místa se nezobrazí). Odkaz „Mapy“ v rohu otevře celou mapu.

## 5.4.3 (29. 11. 2026)
- Počítač: žádost o členství (onboarding.html) má vlastní rozložení ve stylu Windows 11: okno uprostřed, pole ve dvou sloupcích, tlačítka v liště dole, Fluent barvy a písmo, světlý i tmavý režim. Telefon beze změny.

## 5.4.2 (29. 11. 2026)
- Počítač: sjednocená tlačítka (výška 32 px, písmo 13 px, zaoblení 4 px; přepínače voleb 28 px) a pole (výška 32 px, zaoblení 4 px, i telefon, adresa a soubor). Odstraněna světlá skvrna sledující myš (seká se).
- Dialogy: nadpis vlevo a plnou barvou, hlavní tlačítko Uložit v barvě aplikace, dlouhý formulář akce má Uložit / Zrušit stále dole.
- Telefon a tablet beze změny.

## 5.4.1 (29. 11. 2026)
- Počítač: opravy rozložení po kontrole na šířkách 1100 až 1920 px. Přehled: nejbližší akce se řadí podle šířky hlavní části (název už se na užším okně nelámal po písmenech), matice docházky se vejde na 1366 px bez posouvání a na velkých obrazovkách se roztáhne dělená plocha i boční panel až ke kraji okna.
- Akce: v úzkém kalendáři má přednost název před časem a schová se legenda; rozbalená akce má nadpisy zarovnané se sloupcem. Indikátor vybrané položky v panelu se neukáže, když je položka skrytá (Energie).
- Telefon a tablet beze změny.

## 5.4.0 (29. 11. 2026)
- Počítač (od šířky 1025 px): rozložení pro šířku (landscape). Základní písmo 13 px, tlačítka 28 px, přepínače voleb a příkazová lišta podle obsahu a vlevo místo natažených přes celou šířku.
- Akce: měsíční kalendář přes celou plochu (chipy akcí s odpovědí, Dnes, šipky měsíců, Nová akce) a vpravo inspektor akce. Tlačítko Rozbalit ukáže detail přes celou šířku se všemi částmi vedle sebe (Info, Program, Doprava, Docházka, Úkoly) bez záložek.
- Přehled: pracovní plocha (nejbližší akce a docházka skupiny uprostřed, vpravo panel Úkoly, Aktuality a akce v sezonách). Nastavení: dva panely (kategorie vlevo, obsah vpravo). Členové a Energie: tabulky s akcemi v řádku, u Energie zadání vlevo a historie vpravo.
- Platby: matice členové × výběry (stav v buňce, průběh a součty), administrátor klikne do buňky a zapíše platbu; vpravo údaje k platbě.

## 5.3.0 (29. 11. 2026)
- Počítač: Platby jsou seznam výběrů vlevo (s údaji „Jak zaplatit“ a proplacením výdajů pod ním) a vpravo přehled vybraného výběru: vybráno a zbývá s ukazatelem a tabulka členů (stav, částka, datum), administrátor tam zaznamenává platby. Zkušebna: klávesy a metronom jsou rovnou na stránce a CVT má vlevo nabídku sekcí a vpravo obsah ve dvou sloupcích.
- Počítač (od šířky 1025 px): obsah bez karet, rozložený pro velkou plochu. Akce jsou seznam vlevo a detail vpravo (detail se otevírá vedle seznamu, výběr se pamatuje a po otevření záložky se ukáže nejbližší akce). Přehled je pracovní plocha: nahoře nejbližší akce přes celou šířku s odpovědí, pod ní Úkoly, Aktuality a Nadcházející akce vedle sebe, dole docházka skupiny a kontakty ve sloupcích. Sekce dělí nadpisy a tenké čáry, položky jsou řádky.
- Počítač (od šířky 769 px): vzhled ve stylu Microsoft Fluent (Windows 11, WinUI 3) s modrým akcentem. Mica pozadí, obsahová vrstva se zaobleným rohem, levý panel jako NavigationView s plynule se posouvajícím indikátorem, karty, přepínače voleb, tlačítka, pole a zaškrtávátka, nabídky a dialogy s rozostřením, Nastavení jako karty nastavení. Světlý i tmavý režim.
- Písmo Segoe UI Variable, záloha Selawik (Microsoft, SIL OFL; soubory ve fonts/). Tenké posuvníky jako ve Windows 11, animace podle Fluent (náběh, zvýraznění pod kurzorem, stisk), vypnou se při omezeném pohybu.
- Telefon a tablet beze změny. Vypnutí: odebrat fluent.css a fluent.js z index.html.

## 5.2.0 (28. 11. 2026)
- To-do akce (Před koncertem, V den koncertu): pole „Kdo to zařídí“ je výběr členů místo volného textu, s přepínači jako v docházce. Ukládá se jako jména oddělená „ / “, starý volný text se rozpozná (jména, přezdívky Tonda, Zdenda, Bart, Vavra) a nepřiřaditelné osoby zůstanou beze změny.
- Úkoly: u víc osob se ukáže vlastní kolečko s fotkou nebo iniciálami pro každou, ne jedno spojené.
- Řazení členů v seznamech (výběr osob, zodpovědné osoby, garant, moderátor, řidiči, výběr člena, Kontakty, Členové): podle hlasů jako v docházce, nebo abecedně podle příjmení. Přepíná administrátor v Nastavení, Správa, Řazení členů; platí pro všechny, uložené v /config/razeni_clenu. Docházka se vždy řadí podle hlasů.

## 5.1.1 (28. 11. 2026)
- Profilová kolečka: výchozí avatar Google (písmeno na barevném pozadí u účtů bez nahrané fotky) se za fotku nepovažuje, takže se u těchto členů zobrazí iniciály. Odstraní se i dřív uložený.
- Průhledná fotka už nenechává prosvítat iniciály, má bílý podklad.

## 5.1.0 (28. 11. 2026)
- Profilová kolečka členů ukazují profilovou fotku z Google účtu místo iniciál: v úkolech na Přehledu, u To-do a docházky v detailu akce, v okně Odškrtnout docházku a v Kontaktech (seznam i detail). Bez fotky nebo při chybě načtení zůstanou iniciály.
- Adresy fotek jsou v novém uzlu databáze /memberPhotos (čtou členové, každý zapisuje jen svou, hodnota musí být https://). Aplikace při startu uloží fotku přihlášeného člena, takže se odkaz sám obnoví. Pravidla jsou v database.rules.json.

## 5.0.1 (28. 11. 2026)
- Přehled, karta Úkoly, záložka Všechny: klasické úkoly sboru mají stejný vzhled jako marketingové úkoly. Skutečný checkbox, tučný název, podřádek „Úkol sboru · termín“ s červeným „po termínu“ a zodpovědná osoba na vlastním řádku. Administrátor může úkol odškrtnout přímo checkboxem, ostatním je checkbox neaktivní. Výběr úkolu pro Upravit / Smazat zůstává.

## 4.22.0 (28. 11. 2026)
- Profilová kolečka členů s iniciálami (křestní jméno a příjmení) v barvě aplikace: u jmen v docházce detailu akce, v okně Odškrtnout docházku, u zodpovědných osob v úkolech a v Kontaktech. Profilové fotografie z Google účtu zatím nejsou.

## 4.21.0 (28. 11. 2026)
- Přehled: nová karta Nejbližší akce. Nahoře název a odpočet dnů, pod tím termín a místo, kruh docházky s počty (potvrzeno, možná, nepřijdou, čekáme) a přepínač Přijdu / Možná / Nepřijdu přímo na kartě. Tlačítka Navigovat a Připojit se zůstávají.
- Detail akce je rozdělený do záložek Info, Program, Doprava (jen když je doprava „Auta“), Docházka a Úkoly (jen administrátor a ART). Odpověď „Vaše odpověď“ je v záložkách Info a Docházka. Zůstává tlačítko Upravit akci a Smazat pod záložkami.
- Docházka: souhrn „Přijde X z N“, pruhy po hlasech, po klepnutí na hlas jména členů se stavem a důvodem; po potvrzení administrátorem „Přišlo X z N“ s označením Potvrzeno. Okno Odškrtnout docházku má u každého člena přepínač „Přišel(a)“ a jeho původní odpověď, nahoře počet „Přišlo X z N“, rychlé volby Podle odpovědí a Nikdo a tlačítko Potvrdit docházku (u potvrzené Uložit změny a Zrušit potvrzení docházky); počty se přepisují bez překreslení okna.
- Program bez odkazů na noty. Prázdný program ukáže „Sem Kája doplní program“ (administrátor a ART mají dál tlačítko Vytvořit program).
- Nové styly jsou v redesign.css (kruh docházky, pruhy po hlasech, záložky z přepínače voleb .ev-seg).

## 4.20.2 (27. 11. 2026)
- Zabezpečení: hodnoty z databáze (názvy a id akcí, texty aktualit a úkolů) se do tlačítek vkládají bezpečně, takže je nelze použít k vložení cizího kódu do stránky ostatních členů; odkazy na hovor a dokument musí začínat https://.
- Zabezpečení: Discord a push se odesílají přes server (funkce sendNotify). Webhook Discordu a klíč OneSignalu už aplikace ani členové nečtou; nastavení v databázi (/config) čtou členové jen u plateb a šablon úkolů a zapisují jen šablony.
- Pravidla databáze: platby a výběry zapisuje jen administrátor, klíče záznamů smí obsahovat jen písmena, číslice, _ a -.
- Workflowy: nejnižší oprávnění a pevná verze balíčku jsonwebtoken.

## 4.20.1 (27. 11. 2026)
- Žádost o členství: v posledním kroku je nad podmínkami odkaz na Stanovy spolku (soubor stanovy.pdf, otevře se v novém okně), aby si je nový člen mohl přečíst, než je potvrdí.

## 4.20.0 (27. 11. 2026)
- Žádost o členství pro nové členy (onboarding.html): zájemce se přihlásí Googlem (e-mail je tak ověřený a jméno předvyplněné), projde čtyřmi kroky (O tobě, Kontakt a platby, Discord s návodem na zjištění Discord ID, Zkontroluj a potvrď) a na závěr potvrdí podmínky členství a souhlas se zpracováním údajů. Rozpracovaný formulář se ukládá, odeslanou žádost lze upravit nebo zrušit a po schválení se stránka sama změní. Kdo se sem dostal omylem, může kdykoli odejít (tlačítko „Nejsem z 10men“ odhlásí a vrátí na 10men.cz). Kdo se do 10base přihlásí a ještě není členem, je místo chyby „Přístup zamítnut“ přesměrován na tento formulář.
- Správa členů (jen administrátor): nahoře sekce „Žádosti o členství“ s počtem i odznakem u tlačítka v bočním panelu. Detail žádosti ukazuje všechny údaje, před schválením lze opravit jméno, telefon, hlas, Discord ID i datum „působí od“. Schválení vytvoří člena s rolí MEMBER, osobní údaje uloží do Osobních údajů a žadatel se hned dostane do aplikace; zamítnutí může mít důvod, který žadatel uvidí.
- Server (functions/memberRequests.js, pravidla databáze): žádosti jsou v /memberRequests/{uid}, žadatel smí zapsat a číst jen svou, rozhoduje jen server; volitelné upozornění adminům do Discordu (/config/discord_webhook_admin), zamítnuté žádosti se po 30 dnech mažou.

## 4.19.0 (27. 11. 2026)
- Nastavení je rozcestník místo jedné dlouhé stránky: nahoře profil (iniciály, jméno, hlas a role, proklik na Osobní údaje), pod ním skupiny Přizpůsobit (Vzhled, Přehled), Akce a doprava (Moje auta, Šablony úkolů pro ty, kdo je smějí upravovat), Účet (Osobní údaje) a O aplikaci (verze a kontrola aktualizací). Řádky mají barevnou ikonu, aktuální hodnotu (režim, počet karet, počet aut) a šipku. Každá položka otevře vlastní podstránku s tlačítkem „Nastavení“ a nadpisem; podstránka se zapisuje do historie, takže tlačítko Zpět (i na Androidu) vrací na rozcestník. Obsah a ukládání jsou beze změny. Vzhled podle platformy: iPhone seskupené bloky s ikonami v barevných čtvercích, Android Material 3 s tonálními kolečky a hodnotou pod názvem.

## 4.18.3 (27. 11. 2026)
- Nastavení, přidání auta: popisky „Jak se auto jmenuje?“ → „Název“ a „Čím jezdí“ → „Vyber palivo“.

## 4.18.2 (27. 11. 2026)
- Oprava: na Androidu se 10base otevíralo jako záložka prohlížeče s lištou app.10men.cz. Soubor manifest.json v repu byl, ale stránky na něj neodkazovaly, takže Chrome nemohl aplikaci nainstalovat. Přidán odkaz na manifest, ikony 192 a 512 px (původní byla 2000 px), `id`, `scope`, `lang`, barvy podle vzhledu aplikace a meta značky pro režim aplikace. Po novém přidání na plochu („Nainstalovat aplikaci“) se otevře na celou obrazovku bez adresního řádku. Už dříve přidanou zkratku je potřeba odebrat a přidat znovu.

## 4.18.1 (27. 11. 2026)
- Oprava: plovoucí tlačítko + (a lišta při vkládání) u harmonogramu zůstávalo na obrazovce i po zavření formuláře akce, pokud zůstal rozbalený panel Podrobnosti pro 10space. Zavřený formulář je v aplikaci jen skrytý (visibility), takže ho dřívější kontrola nepoznala. Teď se tlačítko, panel i lišta schovají při zavření formuláře hned a při jeho znovuotevření se tlačítko vrátí.

## 4.18.0 (27. 11. 2026)
- Harmonogram koncertu na telefonu a dotykových zařízeních je bez tažení (stránka při něm sama ujížděla dolů, protože prst byl v pásmu posouvání už v okamžiku uchopení dílku z přilepené banky). Banka dílků je schovaná pod plovoucí tlačítko + (dole vpravo, nad zápatím formuláře), které zespodu vysune panel s dílky (Příchod, Odchod, Moderace, Společná skladba, Prázdný blok) a se skladbami z programu, které ještě nejsou na ose. Po výběru se panel zavře, mezi položkami se objeví pruhy „Vložit sem“ (u bloku i „Mezi skladby 1 a 2“) a dílek se vloží klepnutím na pruh; moderace, příchod nebo odchod vložené doprostřed bloku ho stejně jako dřív rozdělí. Lišta dole ukazuje, co se vkládá, a nabízí Zrušit (Esc také). Vzhled podle pravidel aplikace: Apple tónované sklo a okno 34 px, Android Material 3 (tonální FAB, okno 28 px), bez držátka, jen křížek; písmo, zaoblení a časování ze stupnic a z motion.css.
- Položky na ose mají tlačítka ↑ ↓ (dotykový cíl 44 px), skladby v bloku také. Přesun na vzdálenější místo a Odebrat jsou v rozbaleném detailu položky („Přesunout jinam“ spustí stejné vkládání pruhem), takže se položka už nesmaže omylem. Přesunutá nebo vložená položka krátce zabliká.
- Na počítači zůstává tažení myší. Oprava automatického posouvání: dolní okraj se už nepočítá podle banky dílků (ta je na počítači přilepená nahoře, takže se stránka posouvala skoro pořád), posouvá se až po 0,3 s držení u okraje, jen mírně a v užším pásmu.

## 4.17.2 (26. 11. 2026)
- Harmonogram koncertu na telefonu: banka dílků je pod osou programu a zůstává přilepená dole nad zápatím formuláře (dílky se v ní posouvají do strany), takže je při tažení pořád po ruce i u dlouhé osy. Stránka se při tažení u okraje posouvá rychleji, čím blíž je prst k okraji, a nad přilepenou bankou a zápatím se neposouvá.

## 4.17.1 (26. 11. 2026)
- Oprava: verze 4.17.0 nešla spustit (chyba „updateRiderHarmonogramField is not defined“ při načtení aplikace). V 4.17.0 zbyl odkaz na odstraněnou funkci starého editoru harmonogramu.

## 4.17.0 (26. 11. 2026)
- Podrobnosti pro 10space, Harmonogram koncertu: nový editor „banka dílků + osa programu“. V bance jsou dílky Příchod, Odchod, Moderace, Společná skladba, Prázdný blok a všechny skladby z programu akce, které ještě nejsou na ose. Dílek se na osu přidá klepnutím, nebo se přetáhne za úchyt (myší i prstem, stránka se při tažení u okraje sama posouvá). Na ose se položky řadí tažením nebo šipkami nahoru a dolů na úchytu.
- Skladby se dají přetahovat mezi bloky, z banky do bloku a z bloku zpět do banky. Moderace, příchod nebo odchod přetažené doprostřed bloku skladeb blok rozdělí na dvě části (druhá se jmenuje „… (pokračování)“). Skladba přetažená z banky na osu založí nový blok.
- Časy: zadáš začátek programu (jinak se vezme začátek akce) a stopáž u položek, osa dopočítá časy od–do. Nahoře je souhrn „18 min celkem · slot 60 min · zbývá 42 min“ (červeně, když program přetéká). Detail položky (moderátor, poznámka) se rozbalí šipkou. Data zůstávají ve stejném tvaru jako dřív (nově jen pole smer u příchodu a odchodu a harmonogram_start), takže 10space se nemění.

## 4.16.1 (26. 11. 2026)
- Formulář akce, úspora místa: pryč jsou vysvětlivky pod přepínači, nabídky data, času a míst z historie i popisky karet typu. Zbyla jen pole a volby.
- Formulář akce, přepínače místo tlačítek: všude, kde se nepíše text, je segmentový přepínač s plynulým přesunem vybrané volby (typ akce, délka, opakování, stav akce, doprava, oblečení, spacáky, strava, druh koncertního oblečení). Vždy je vybraná právě jedna volba, takže ji nejde omylem zrušit; „Nezadáno“ je samostatná volba. Doprava a oblečení mají rovnoměrně rozložené volby s ikonami (SVG). Ano / Ne jsou běžné přepínače (koncertní oblečení na soustředění).
- Formulář akce, tvary podle pravidel (změřeno proti stávajícím přepínačům a tlačítkům): segmentové přepínače mají volby 30 px, písmo 13 px (Apple 600, Android 500), pilulku vybrané volby a rodiče s paddingem 3 px a mezerou 2 px (Apple kapsle, Android zaoblení 12 px); vybraná pilulka se přesouvá podle skutečné šířky voleb. Typ akce a oblečení jsou bez ikon, aby se vešly (u typu „Jiná akce“ je na přepínači „Jiná“), ikony zůstaly u dopravy. Přepínače Ano / Ne mají rozměry podle platformy: Apple 51 × 31 px, Android (Material 3) 52 × 32 px s obrysem a malým palcem ve vypnutém stavu. Vnořené panely (sekce, souhrn) používají zaoblení ovládacích prvků platformy, víceřádková pole přebírají vzhled pole z platformy a chyby mají na Androidu červenou z Material 3.
- Formulář akce, ochrana před omyly: konec akce před začátkem a opakování končící před první akcí se zachytí u pole, souhrn upozorní na datum v minulosti, konec po půlnoci a konec před začátkem.

## 4.16.0 (26. 11. 2026)
- Formulář akce přepracovaný na průvodce. Nejdřív se vybere typ akce (Zkouška, Koncert, Soustředění, Soutěž, Jiná akce) kartami s ikonou a popiskem, zbytek formuláře se ukáže podle typu. Ikony jsou SVG, žádné emotikony.
- Kdy: rychlé volby data (Dnes, Zítra a dva nejbližší dny v týdnu, kdy se u daného typu akce obvykle koná), začátek tlačítky (17:00 až 20:00 a nejčastější čas daného typu) a délka tlačítky 1 h / 2 h / 2,5 h / 3 h / Celý den, konec se dopočítá. Živý souhrn („Středa 9. 12. · 18:00–20:30, za 13 dní · 2,5 h“). Datum konce se ukáže až po zapnutí „Trvá víc dní“. Název se při výběru typu a data předvyplní („Zkouška 9. 12.“), ruční úprava ho přestane měnit.
- Kde: místo s nabídkou nedávných míst z historie akcí, odkaz na online call se ukáže po zapnutí „Online“.
- Podrobnosti podle typu jsou rozbalovací sekce s ukazatelem vyplnění (Koncert: Sraz a oblečení, Doprava, Hospoda, Spolupráce, Harmonogram dne; Soustředění a Soutěž: Spaní a strava, Koncertní oblečení, Doprava, Harmonogram po dnech). Doprava, oblečení, spacáky a strava jsou tlačítka místo rozbalovacích seznamů. Rozepsané hodnoty přežijí přepnutí typu a změna typu se projeví hned (dřív zůstala stará pole).
- Opakování: tlačítka Jednorázově / Každý týden / Co 2 týdny, rychlé volby konce (+4 týdny, +8 týdnů, do konce měsíce) a hláška „Vytvoří se 9 akcí, vždy ve středu 18:00–20:30“.
- Dole jedno hlavní tlačítko „Vytvořit akci“ / „Uložit“ (modré) a přepínač „Poslat do Discordu“, který je ve výchozím stavu zapnutý a pamatuje si poslední volbu. Při úpravě je samostatné červené tlačítko „Smazat akci“; stav „Zrušená“ se už v seznamu nenabízí (dřív akci smazal).
- Chyby (chybí název, datum, konec opakování) se zobrazí přímo u pole místo vyskakovacího okna. Poznámka a ostatní pole mají vzhled podle pravidel, tlačítka v harmonogramu a podkladech pro 10space mají třídy tlačítek.

## 4.15.0 (26. 11. 2026)
- Nastavení, Moje auta: formulář auta podle pravidel vzhledu. Hlavní tlačítko („Uložit“ / „Přidat auto“) je `btn-primary`, „Zrušit“ `btn-secondary`, „Smazat“ `btn-danger`, vše ve skupině tlačítek (na mobilu mřížka: hlavní nahoře přes celou šířku, pod ním dvě). „Přidat auto“ pod seznamem je hlavní tlačítko.
- Moje auta, přívětivost: formulář auta je interaktivní. Nahoře je živý náhled (dlaždice míst: „Ty“ + spolucestující, název a souhrn přesně jako v seznamu aut). Počet míst se nastavuje posuvníkem 2 až 9 s velkým číslem a nové dlaždice naskakují s animací. Palivo se vybírá tlačítky místo seznamu (druhé klepnutí volbu zruší). Spotřeba má posuvník, tlačítka − / + po 0,1 a pole pro přesné číslo; jednotka se mění podle paliva (kWh/100 km u elektřiny) a posuvník je do zadání hodnoty zašedlý, takže se spotřeba nepředvyplňuje (musí být podle technického průkazu).
- Moje auta: první auto je rovnou výchozí s vysvětlením volby, chybová hláška je červená, karta auta má šipku, úvodní text vysvětluje, že auto si člen vybere sám v kartě Doprava (dřív mluvil o výběru administrátorem).

## 4.14.0 (26. 11. 2026)
- Karta Doprava, administrátor: tlačítko „Upravit (admin)“ je v zápatí karty. V režimu úprav jsou v zápatí tlačítka „Uložit“ a „Zrušit“. Změny se už neukládají po každém výběru: provádějí se v rozpracované verzi (stejné kontroly jako na serveru) a na server jdou jedním zápisem po kliknutí na „Uložit“. „Zrušit“ všechny změny zahodí.
- Karta Doprava, řidič: u svého auta má tlačítko „Upravit“ (místo „Místa pro jiné“). Režim úprav je jako u administrátora, ale jen pro jeho auto: místa pro jiné než členy, u carsharingu počet volných míst, odebrání spolucestujících a zrušení auta; Uložit / Zrušit v zápatí.
- Server (api.js): nová akce dopravy „davka“ provede všechny změny najednou, nebo žádnou; každá změna se kontroluje s oprávněními toho, kdo ukládá (řidič tedy změní jen své auto). Na Discord jde jedna zpráva o úpravě dopravy.

## 4.13.1 (26. 11. 2026)
- Karta Doprava: tlačítka podle pravidel vzhledu. Hlavní akce („Vezmu auto“, „Potvrdit“, „Pojedu tímto autem“) jsou `btn-primary` (na Androidu plná barva aplikace, na Apple kapsle), „Zrušit auto“ je `btn-danger`, všechna tlačítka mají jednotnou výšku a písmo z pravidel (dřív vlastní inline velikost 34 px / 13 px).
- Karta Doprava: řady tlačítek jsou v `.btn-group`, takže na mobilu platí mřížka (hlavní nahoře přes celou šířku, pod ním dvě vedle sebe). Tlačítka v záhlaví karty jsou pod nadpisem.

## 4.13.0 (26. 11. 2026)
- Karta Doprava, administrátor: v záhlaví je tlačítko „Upravit (admin)“. Po kliknutí se karta přepne do režimu úprav, kde u každého auta vybere jiné auto (z profilu řidiče nebo carsharing), nastaví počet míst včetně řidiče a místa pro jiné než členy, přidá nebo odebere spolucestujícího a auto zruší; dole „Přidat auto za řidiče“. Změny se ukládají hned po výběru, tlačítko „Hotovo“ režim ukončí. Mimo režim úprav vidí administrátor kartu jako ostatní členové.
- Počet míst nejde snížit pod aktuální obsazenost; člen má stále místo jen v jednom autě. Řidič dál spravuje jen své auto. Zprávy na Discord o zápisu za jiného nesou poznámku „zapsáno adminem …“.
- Server (api.js): akce `dopravazmena` rozšířená o administrátorské změny (kontrola role při zápisu).

## 4.12.0 (26. 11. 2026)
- Detail akce s dopravou „Auta“: nová samostatná karta Doprava. Tlačítko „Vezmu auto“: člen vybere jedno ze svých aut z profilu (Nastavení → Moje auta) nebo carsharing, u carsharingu zadá jen počet volných míst. Ostatní členové u aut vidí obsazenost a jedním klikem si vyberou, s kým pojedou („Pojedu tímto autem“), případně se zase uvolní („Nepojedu“). Řidič může spolucestujícího odebrat, u carsharingu změnit počet míst a auto zrušit.
- Každý člen jezdí jen v jednom autě a do plného auta se nelze přidat; dva členové, kteří si berou místo současně, se nepřepíší (zápis v transakci). Hosté dopravu měnit nemohou.
- Řidiči a posádky se přesouvají z formuláře akce do karty Doprava. Formulář už posádky neobsahuje a při ukládání je nemění; vymažou se jen tehdy, když se změní druh dopravy. Dříve zadané posádky se v kartě zobrazují dál. Řidič v kartě nastaví i místa obsazená jinými než členy („Místa pro jiné“).
- Discord: zpráva přijde, když si někdo vezme auto nebo carsharing („bere auto … , 3 volná místa“) a když se někdo přidá k někomu do auta („pojede s …“). Ostatní změny (uvolnění místa, zrušení auta) zprávu neposílají.
- Server (api.js): nová akce `dopravazmena`.

## 4.11.0 (26. 11. 2026)
- Přehled, karta Úkoly: záložka Všechny kromě společných úkolů sboru ukazuje i nevyřízené marketingové úkoly nadcházejících akcí (sekce Marketing: úkol, kanály, akce, termín, kdo ho má, „po termínu“). Odškrtnout je jde na Přehledu i v detailu akce; je to týž údaj, takže se změna na jednom místě projeví na druhém (na Přehledu hned při změně akce, jinak po obnovení). Klepnutím na úkol se otevře akce. Počet na záložce Všechny zahrnuje i marketingové úkoly. Záložka Moje zůstává beze změny.
- Server (api.js): nová akce `marketingtasks`.

## 4.10.0 (26. 11. 2026)
- Marketingové úkoly: v úkolu lze zaškrtnout víc kanálů najednou (např. Facebook i Instagram). Formulář má místo výběru jednoho kanálu zaškrtávací pole, v seznamech a kartách se kanály vypíšou čárkou. Úkol drží seznam `kanaly` a první kanál navíc ve starém poli `kanal`, které čte Marek; starší úkoly s jedním kanálem fungují beze změny. Formulář (`openFormModal`) umí nový typ pole `checkboxes` a pamatuje si zaškrtnutí i při obnovení rozepsaného formuláře.
- Server (api.js): `savemarketingtask` přijímá `kanaly` (pole, bez duplicit, nejméně jeden), úkoly v přehledu a v Mých úkolech vrací `kanaly`.

## 4.9.1 (26. 11. 2026)
- Detail akce, Další informace: posádky mají přehlednější vzhled. U každého auta je název a štítek s obsazeností (např. 6/7), pruh míst (obsazeno členy, místa pro jiné než členy, volno), stav textem (volné místo, plno, přeplněno) a pod tím řidič a posádka v oddělených řádcích.

## 4.9.0 (26. 11. 2026)
- Posádky: u auta s určeným typem je pole „Místa obsazená jinými (rodina, hosté)“. Tato místa se započítají do obsazenosti („5/7 · 2 volná místa (z toho 2 pro jiné než členy)“), takže řidič, který veze rodinu, nemá k dispozici celou kapacitu. Hodnota se ukládá do posádky jako `auto_rezervovano` a zobrazí se i v detailu akce a v Discordu. Starší posádky bez ní se počítají jako dřív (0).

## 4.8.3 (26. 11. 2026)
- Moje auta: spotřeba podle technického průkazu je povinná (ukládá se jen s hodnotou nad 0 a do 40). Auta uložená dřív bez spotřeby mají na kartě upozornění „doplň spotřebu“ a při úpravě se spotřeba musí doplnit; pravidla databáze se nemění, stará data zůstávají čitelná.

## 4.8.2 (26. 11. 2026)
- Moje auta: spotřeba se zadává podle technického průkazu (u elektřiny v kWh/100 km); údaje z auta teď předvyplní proplácení paliva v 10korun.

## 4.8.1 (25. 11. 2026)
- Nastavení, Moje auta: auta jsou přehledné karty (název, počet míst, palivo, spotřeba, značka Výchozí). Klepnutím na kartu se otevře úprava s tlačítky Uložit, Zrušit a Smazat. Tlačítko „Přidat auto“ otevře formulářovou kartu pro nové auto.

## 4.8.0 (25. 11. 2026)
- Nastavení: nová sekce „Moje auta“. Každý člen si může založit víc aut (název, počet míst včetně řidiče, palivo, spotřeba, výchozí auto). Údaje jsou v nové větvi databáze `memberAuta` (viz pravidla v `database.rules.json`).
- Editor akce, posádky: po výběru řidiče se nabídne jeho auto (výchozí se předvybere) a ukáže se obsazenost, např. „4/7 · 3 volná místa“; při přeplnění se zvýrazní červeně, přidání dalšího člověka ale zůstává možné. Do posádky se ukládá kopie názvu a počtu míst, takže pozdější změna nebo smazání auta starší akce nezmění.
- Detail akce a Discord (nová akce a změna akce): u posádky je auto a obsazenost.
- Server (api.js): nová akce `auta`.

## 4.7.0 (20. 11. 2026)
- Program akce: vedle „Z minulé akce“ je nové tlačítko „Z jiné akce…“. Otevře seznam všech akcí, které mají vyplněný program (nejblíž datu této akce nahoře, s hledáním podle názvu nebo data a s počtem skladeb). Program z vybrané akce se převezme místo současného, nebo se zaškrtnutím „Přidat k současnému programu“ doplní jen skladby, které tam ještě nejsou. Hodí se na cvičení z koncertního programu a na zkopírování programu z jiné zkoušky.
- Server (api.js): nová akce `programsummary` s počty skladeb programu podle akce.

## 4.6.0 (13. 11. 2026)
- Přehled: karty „Moje úkoly“ a „Úkoly“ jsou sloučené do jedné karty „Úkoly“ s přepínačem Moje / Všechny a počty nevyřízených. Moje = společné i marketingové úkoly přidělené přihlášenému (jako dosud, včetně odškrtnutí a otevření akce), Všechny = společné úkoly sboru s úpravami pro administrátora. Zvolená záložka se pamatuje; bez volby a bez vlastních úkolů se otevře Všechny.
- Nastavení: v seznamu karet Přehledu je jedna karta „Úkoly“. Stávající nastavení se přenese (karta stojí na dřívější z obou pozic a je skrytá jen tehdy, když byly skryté obě).
- Oprava: změna úkolů od někoho jiného už nepřepíše celou kartu jen seznamem (zmizel z ní nadpis, jména přidělených osob a tlačítko Přidat úkol); obnoví se jen obsah panelů a počty.

## 4.5.0 (13. 11. 2026)
- Detail akce: u akce se ukáže jméno garanta (pole Garant ze záložky rider v editoru akce). Kontakt na garanta (e-mail, telefon) se zobrazuje jen ve sdíleném odkazu projektu v 10space, který dostávají spolupracující skupiny.
- Editor akce: u výběru garanta je upozornění, že jeho e-mail a telefon uvidí spolupracující skupiny ve sdíleném odkazu projektu.

## 4.4.0 (9. 11. 2026)
- Marketing v 10base slouží jen jako přehled „úkol – hotovo“: seznam úkolů akce, kdo zodpovídá, termín a odškrtnutí. Texty, stavy návrhů, přidělování osob a psaní textů se dělají v Markovi (nová záložka Přehled). Členům s přístupem k Marketingu se v sekci Marketing ukáže odkaz do přehledu v Markovi. Odkazy „Napsat s Markem“ a „Beru to“ z 10base zmizely, přidělovat lze v Markovi nebo formulářem úkolu.
- Opravy: v kartě Moje úkoly se už nezobrazují úkoly zrušených akcí.

## 4.3.0 (8. 11. 2026)
- Zodpovědná osoba u úkolů. Společný úkol i marketingový úkol akce lze přiřadit členovi (formulář, pole Zodpovědný). U marketingového úkolu, který nikdo nemá, je odkaz „Beru to“; vidí ho administrátor, umělecký vedoucí a členové s přístupem k Marketingu. Přiřazení je vidět v seznamech („ty“ u vlastních úkolů).
- Nová karta Přehledu „Moje úkoly“: nevyřízené úkoly přidělené přihlášenému (společné i marketingové, podle termínu, po termínu červeně). Odškrtnout je jde přímo z karty, klepnutí na marketingový úkol otevře akci. Kartu lze skrýt nebo přesunout v Nastavení; u stávajících uživatelů se zařadí na první místo.
- Oprava: úprava společného úkolu už neodškrtne dokončený úkol zpět na nevyřízený.
- Marek zná úkoly přihlášeného člena (otázky typu „co mám udělat“).
- Společné úkoly smí měnit a mazat jen administrátor; člen, kterému je úkol přidělen, smí jen změnit jeho stav (hotovo / nehotovo). Platí od nasazení pravidel databáze.

## 4.2.0 (8. 11. 2026)
- Marketingový úkol je propojený s návrhem textu z Marka. U úkolu s kanálem Facebook, Instagram, Plakát nebo Newsletter se (členům s přístupem k Marketingu) zobrazí odkaz „Napsat s Markem“, který otevře Marka s vybranou akcí a kanálem a s předvyplněným zadáním z úkolu. Po vytvoření návrhu je u úkolu vidět jeho stav (Nový návrh, Rozpracováno, Ke schválení, Hotovo) a odkaz na návrh.
- Když se návrh v Markovi přepne na Hotovo, úkol se sám odškrtne („schválený text z Marka“). Vrátí-li se návrh z Hotovo zpět, automatické odškrtnutí se zruší; ručně odškrtnutý úkol zůstane hotový. Kdo úkol vyřídil jinak než přes Marka, odškrtne ho ručně jako dosud.
- Opakovaný převod plánu z Marka už nepřepíše úkol, který někdo upravil v 10base nebo který má návrh textu.

## 4.1.1 (8. 11. 2026)
- Oprava: po odškrtnutí, úpravě nebo smazání úkolu v detailu akce (a při jakékoli změně akce od někoho jiného) aplikace vrátila uživatele ze seznamu do přehledu akcí a sbalila sekce. Otevřený detail se teď obnoví na místě: rozbalené sekce (Marketing, To-do list…) i pozice na stránce zůstanou a detail se nezakryje načítacím kolečkem.

## 4.1.0 (8. 11. 2026)
- Vlastní šablony úkolů ke koncertům. V Nastavení (Šablony úkolů; vidí a upravují administrátor, vlastník a umělecký vedoucí) lze vytvořit libovolný počet pojmenovaných seznamů úkolů, každý úkol je samostatný řádek. V podkladech akce (To-do před koncertem i v den koncertu) se vedle tlačítka „Přidat šablonu“ objeví výběr šablony; vestavěná šablona zůstává jako výchozí volba. Úkoly se k akci přidají nezaškrtnuté a dají se dál upravovat. Pozdější úprava šablony se u akcí, kam už byla přidána, neprojeví.
- Sekce Marketing v detailu akce. Marketingový plán se vytváří v Markovi a tlačítkem „Převést do 10base“ se jeho harmonogram stane úkoly u akce (termín, čas, kanál, formát, účel, nápad). V 10base je odškrtávají všichni členové (zapíše se kdo a kdy), upravovat, přidávat a mazat je smí administrátor, umělecký vedoucí a lidé s přístupem do Marketingu. Úkol po termínu je označený. Opakovaný převod z Marka nahradí úkoly z plánu, ručně přidané nechá a hotové úkoly se stejným termínem a kanálem zůstanou hotové. Úkoly jsou uložené odděleně od akce, takže je uložení formuláře akce nepřepíše.
- Marketingové úkoly se zrcadlí v podkladech pro 10space projekt (To-do před koncertem, v detailu i v editoru) jako zašedlé řádky bez možnosti úprav. Slouží jako kontrola, ať tam nikdo nevytvoří duplicitu; odškrtávají se jen v sekci Marketing.

## 4.0.2 (4. 11. 2026)
- Oprava: v okně Odškrtnout docházku se po zaškrtnutí člena seznam vracel nahoru, takže při odškrtávání níž v seznamu bylo nutné pokaždé znovu rolovat. Seznam teď zůstane tam, kde jste; zůstane i zaměřený řádek (ovládání klávesnicí).

## 4.0.1 (3. 11. 2026)
- Aktivita člena v docházce se počítá za aktuální kalendářní rok, ne z celé historie. 1. ledna se počítá znovu od nuly. Člen, který nastoupil během roku („V 10men působí od“), se počítá od data nástupu. V okně je u aktivity uvedeno „v roce 2026“, popř. „od 15. 10. 2026“.
- Docházka skupiny: zpětně se zobrazují i proběhlé akce daného měsíce (dřív jen budoucí). Jsou zašedlé a u data je „proběhlo“, ale stav členů zůstává čitelný, aby šla docházka a aktivita zkontrolovat. Měsíc se přepíná stejným posuvným přepínačem.
- Odškrtnutí docházky (jen administrátor): u akce, která už začala, v kartě Docházka tlačítko „Odškrtnout docházku“. Otevře seznam členů podle hlasů, předvyplněný podle toho, kdo slíbil, že přijde. Administrátor označí, kdo opravdu přišel (rychlé volby „Podle slibů“ a „Nikdo“) a uloží jako finální stav. Potvrzení jde později upravit nebo zrušit.
- Skutečná účast se ukládá zvlášť, původní odpovědi členů zůstávají. U potvrzené akce se v detailu i v Docházce skupiny zobrazuje skutečná účast (Přišel / Nepřišel) a aktivita člena se počítá z ní, takže ji nezkreslí zapomenuté zadání. U dosud nepotvrzených proběhlých akcí vidí administrátor v Docházce skupiny odkaz „odškrtnout docházku“.
- Apple: všechna okna (formuláře, seznamy, volby) jsou plovoucí karta nahoře místo bottom sheetu, jako okno odškrtnutí docházky. Android zůstává u bottom sheetu.
- Oprava (Apple, 10space): primární a nebezpečná tlačítka v dialozích (modal-btn-primary, modal-btn-danger) se vykreslovala jako bílé sklo místo barvy aplikace.
- Tlačítka: jedna velikost na Apple (38 px, písmo 14 px; na počítači s myší kompaktních 34 px), na Androidu 40 px. Nebezpečné tlačítko na Androidu je tonální červené, v patičce okna červený text.
- Okna na Apple (karta): pevné záhlaví a zápatí s tlačítky při rolování, v každém okně křížek, jednotné odsazení aspoň 20 px nahoře i dole.
- Spodní lišta na iPhonu v aplikaci přidané na plochu: zaoblení soustředné s rohem displeje (odsazení R − 32 px podle modelu iPhonu).
- Přístupnost: rozbalovací bloky a rozbalovací řádky jdou ovládat klávesnicí (role, tabindex, aria-expanded, Enter a mezerník).
- Okna docházky (člen, odškrtnutí) mají vlastní křížek; formulář akce má pevné tlačítka dole.

## 3.18.0 (3. 11. 2026)
- Správa členů: nová kolonka „V 10men působí od“ (datum) při přidání i úpravě člena. Člen ji vidí v Nastavení mezi osobními údaji.
- Aktivita v okně člena (Docházka skupiny) počítá jen proběhlé akce od tohoto data, takže nepenalizuje členy, kteří nastoupili během roku. Bez vyplněného data se počítají všechny akce jako dosud; u započtených se v textu ukáže „od 15. 10. 2026“.
- Oprava: formulář „Nový člen“ se odkazoval na neexistující proměnnou (Discord ID) a mohl se při otevření zhroutit.

## 3.17.0 (3. 11. 2026)
- Docházka skupiny: kuličky členů mají pevný rozměr (na dotykových displejích je dřív roztahovalo pravidlo pro tlačítka s onclick „heatmap…“).
- Klepnutí na člena otevře okno místo systémového upozornění: jméno a příjmení, účast na vybrané akci (s důvodem), stav na další dvě akce menším písmem a aktivita v procentech (podíl proběhlých akcí, na které člen potvrdil „Přijdu“; zrušené se nepočítají). 0–30 % červeně, 31–65 % oranžově, 66–100 % zeleně.

## 3.16.0 (3. 11. 2026)
- Docházka skupiny (10base): přepracovaný přehled se stejnými daty. U každé akce je datumová dlaždice, poměr přítomných (např. 14/16), pruh se zastoupením stavů a členové seskupení podle hlasů (1. a 2. tenor, 1. a 2. bas) s počtem přítomných v hlasu.
- Stav se rozliší i bez barvy: přijde = plná, možná = oranžová, nepřijde = tónovaná s přeškrtnutými iniciálami, bez odpovědi = čárkovaný obrys. Pod přehledem je legenda.
- Zrušená akce zabírá jen jeden řádek. Zmizela karta vnořená v kartě. Na počítači je matice seskupená podle hlasů, má sloupec součtů a pevný první sloupec s akcí.
- Zůstal původní posuvný přepínač měsíců a klepnutí na člena (důvod odpovědi).

## 3.15.2 (3. 11. 2026)
- Android: formuláře mají zase jen placeholdery místo popisků kolonek. Popisky se po změně písma (3.15.0) omylem ukázaly znovu vedle placeholderů.
- Apple: formulář nové a upravované akce už není obalený ještě jednou kartou uvnitř okna.

## 3.15.1 (3. 11. 2026)
- iPhone: ve spodní liště se useknul spodek písmen (Platby, Zkušebna…); oprava výšky řádku popisků.
- Hlavičky rozbalovacích bloků (10base) mají stejné odsazení nahoře i dole, text nesedí u spodní hrany kulaté karty.

## 3.15.0 (3. 11. 2026)
Písmo a typografie podle platformy.
- Apple: zůstává systémové písmo (SF Pro). Zrušilo se ruční těsné prostrkání nadpisů, takže se uplatní vestavěné optické prostrkání SF Pro podle velikosti. Stupnice podle iOS: velký nadpis 28, nadpis obrazovky 22, nadpis okna 20, nadpis karty 17, popisek sekce 12, drobný text 13.
- Android: písmo Google Sans Flex (písmo Pixelů, licence OFL, hostované v aplikaci, včetně české diakritiky), záloha Roboto. Stupnice Material 3: nadpis okna 24, nadpis obrazovky 22, nadpis karty 16 (500), popisek sekce 14 (500), drobný text 12, čísla 24.

## 3.14.0 (3. 11. 2026)
Nový vzhled tlačítek a kulatější tvary, na každé platformě podle jejích zvyklostí.
- Apple (iPhone, iPad, Mac): tlačítka jako v iOS 26. Kapsle, průsvitné „sklo“ u vedlejších tlačítek, hlavní tlačítko v barvě aplikace, stisk tlačítko pružně zmenší (bez zdvihu při najetí). Výška 44 px na dotyku, 34 px s myší.
- Apple: kulatější karty (26 px, na počítači 20 px), okna a spodní listy (34 px), nabídky (22 px).
- Android: tlačítka podle Material 3. Hlavní akce jsou plná kapsle, vedlejší (Zrušit, Upravit, Otevřít…) jsou textová bez výplně; najetí a stisk ztmaví pozadí (stavová vrstva), vypnuté tlačítko má 38 % krytí.
- Android: hlavní tlačítko je plné i uvnitř karet (dříve na tabletu splývalo se šedou).
- Sjednocené třídy tlačítek (btn-primary, btn-secondary, btn-danger, btn-success, btn-info, btn-neutral) místo barev zapsaných přímo v kódu.

## 3.13.0 (3. 11. 2026)
- Rozbalovací bloky (accordiony) se rozbalují a sbalují jako roleta: obsah se odvíjí shora dolů a stejně se svine. Respektuje nastavení „omezit pohyb“.
- Výraznější šipka: v zavřeném stavu míří na text, v otevřeném dolů (otáčí se plynule).
- 10base: všechny rozbalovací bloky (detail akce, další informace, harmonogram, program, CVT).

## 3.12.1 (3. 11. 2026)
- Záhlaví bottom sheetu: nadpis a křížek jsou ve stejné výšce (v 10space a 10base byl křížek o 10 px níž kvůli zbytku starého pravidla).

## 3.12.0 (3. 11. 2026)
- Okna na mobilu: dialog (potvrzení, krátký formulář) nahoře, menu a formuláře s mnoha kolonkami jako bottom sheet bez držátka s pevným záhlavím (nadpis a křížek), vyjíždí zespodu a zajíždí dolů. Vynucení: atributy data-sheet a data-dialog.
- Tlačítka: Apple (iPhone, iPad, desktop) jedna sada, Android (telefon, tablet) jedna sada. Pilulky, výšky 38 px (akce v řádku 38 px, přihlášení 44 px, filtry 30 px), Apple tučnost 600, Android 500, barva podle akcentu aplikace.
- Zavírací křížek: Apple skleněné kolečko 34 px, Android samotný křížek (dotyková plocha 40 px).
- Oprava: v oknech, která se na telefonu mění na bottom sheet, se na tabletu a počítači objevoval neostylovaný křížek (chyba z 3.11.0).
- 10base: Uložit a další hlavní akce jsou modré (dřív světle zelené), tlačítka na tabletu a desktopu mají stejný vzor jako na telefonu.

## 3.11.0 (2. 11. 2026)
- Okna na mobilu mají pravidla: potvrzení a krátký formulář s jedním polem jsou nahoře jako modální okno (nezakryje je klávesnice), menu, seznamy a formuláře s mnoha kolonkami jsou bottom sheet bez držátka, s křížkem a tlačítky dole. Sheet vyjíždí zespodu a zajíždí dolů, dialog sjíždí shora.
- Tažení okna dolů už nic nedělá (a v 10base nespouští obnovení stránky).

## 3.10.0 (2. 11. 2026)
- Formuláře na mobilu jsou bottom sheet: okno se vysune zespodu, má držátko a zavře se tažením dolů (tablet a počítač beze změny).

## 3.6.0 (2. 11. 2026)
- Počítač a tablet po vzoru telefonu: tlačítka a (na Applu) kolonky formulářů mají přesně 38 px a tvar kapsle, přepínače a filtry 30 px; zaoblení karet a oken se nemění.
- Apple: všechna akční tlačítka jsou kapsle na každé velikosti, položky bočního panelu mají jednotné zaoblení.
- Android tablet: spodní lišta je schovaná, ovládá se jen bočním panelem (stejně jako na iPadu); pole formulářů mají každé vlastní kapsli.
- Sbalený boční panel nemá logo, začíná profilovým obrázkem.
- Tablet: karty (faktury, náhrady, projekty, přehled) se řadí vedle sebe, kde se vejdou; v 10korun je Účetnictví o řádek kratší a při sbaleném panelu jsou karty Pokladna a Bankovní účet vedle sebe.

## 3.5.0 (1. 11. 2026)
- Apple: spodní lišta se při posunu stránky dolů zmenší a schová popisky, při posunu nahoru se vrátí; vybranou záložku (kapku skla) jde chytit a přetáhnout prstem na jinou záložku.

## 3.4.0 (1. 11. 2026)
- Tlačítka ve dvojicích na mobilu: výchozí je půl na půl, ale když by se delší text zalomil, kratší tlačítko se zúží na šířku svého textu. Platí i pro dialogy sestavené za běhu.

## 3.3.0 (1. 11. 2026)
- Animace: po přepnutí sekce se karty zobrazují postupně od nejvyšší dolů, karty níže naskočí při scrollování; rozbalovací nabídky se rozbalují jako roleta shora.

## 3.2.1 (1. 11. 2026)
- Přepínač měsíců (Akce, Docházka skupiny) je posuvný jezdec: uprostřed vybraný měsíc, vlevo předchozí, vpravo následující; klepnutím, tažením nebo švihem (měsíce rotují a pozvolna se zastaví).
- Přepínače (Světlý / Tmavý / Podle systému, Program / Přídavky) jsou menší než tlačítka: 30 px.

## 3.2.0 (1. 11. 2026)
- Oprava: pravidlo pro samostatná tlačítka nově přeskakuje řádky tabulek a seznamů, aby je nerozhodilo.

## 3.1.10 (1. 11. 2026)
- Přepínač měsíců (Akce, Docházka skupiny) má jednotný vzhled: pilulka s kulatými tlačítky ‹ ›.
- Program: u skladeb v editoru už není ikona ani emoji papíru; v detailu akce zůstává odkaz „Noty“ bez emoji.

## 3.1.9 (1. 11. 2026)
- Apple: přepínače (Světlý / Tmavý / Podle systému a další) jsou zaoblené do pilulek.

## 3.1.8 (1. 11. 2026)
- Apple (iOS 26): větší zaoblení oken a karet, pilulková tlačítka, zavírání ikonou ✕ / ✓ místo textu Zavřít / Hotovo, nadpisy sekcí ve větném tvaru, zaoblená pole (včetně data a času), systémové písmo SF Pro.
- Tlačítka na mobilu mají jednotnou výšku 38 px; samostatná tlačítka a Navigovat / Připojit se jsou v mřížce; popisek „Opakující se akce“ ve větném tvaru.

## 3.1.7 (1. 11. 2026)
- Tlačítka na mobilu: jednotná mřížka (1 = celá šířka, 2 = vedle sebe, 3 = hlavní nahoře a pod ním dvě, 4 = dvě a dvě, 5 = hlavní nahoře a pod ním dvě a dvě); přepínač Přijdu / Možná / Nepřijdu zůstává jako řada voleb.
- Android: hlavní tlačítko je plná pilulka, ostatní jsou textová tlačítka (jako u Google).

## 3.1.6 (1. 11. 2026)
- Apple: profilové menu ve stylu Liquid Glass (jako spodní lišta); Android beze změny.
- 10space: přepínač Akce / Kódy má stejný vzhled jako přepínač Pokladna / Bankovní účet v 10korun (na všech platformách).
- Akce, program: nový editor programu (přepínač Program / Přídavky s počty, označené skladby v seznamu, přetahování pořadí úchytem, spodní tlačítka stále vidět), vzhled sedí i v tmavém režimu a na Androidu.
- Editor programu: tlačítko „Převzít program z minulé akce“ natáhne program nejbližší dřívější akce stejného typu (jinak jakéhokoli typu); u neprázdného programu se předtím zeptá.
- Ochrana oken: Zrušit a Esc se u okna s neuloženými změnami zeptají „Zahodit neuložené změny?“; klik mimo okno dál jen zatřese.

## 3.1.5 (1. 11. 2026)
Designový audit všech obrazovek (iPhone, Android, tablet, počítač).
- Počítač: ikonová tlačítka (křížek v detailu projektu) se po zhuštění už nesmršťují.
- Mobilní nabídky: místo tlustých šedých pruhů jemné oddělovací čáry.
- Android: detail projektu s bílým pozadím a šedými kartami; správná ikona u čísla faktury.
- 10base: tmavé textové pole poznámky, menší popisky ve formuláři na telefonu, větší šipky měsíců.
- Dotyková zařízení: větší klikací plochy (zavírací křížek, tři tečky, drobná tlačítka).

## 3.1.4 (1. 11. 2026)
- Tlačítko Proplatit výdaje (Platby) má stejný vzhled jako ostatní tlačítka v kartách, i na Androidu a na počítači.

## 3.1.3 (1. 11. 2026)
Kompaktní prostředí na počítači (myš, okno od 768 px; telefony a tablety se nemění).
- Menší písmo a pole (výška 32 px), užší okna a formuláře ve dvou až třech sloupcích, hustší tabulky a karty.
- Karty vedle sebe tam, kde se vejde víc: Přehled a Projekty v 10space, faktury a náhrady v 10korun; Přehled v 10base bez mezer pod nižšími kartami.

## 3.1.2 (1. 11. 2026)
- Android: spodní lišta je nižší, ikony a popisky jsou menší a aktivní záložka má barvu aplikace.

## 3.1.1 (1. 11. 2026)
Vzhled Androidu podle Material Design 3 (Apple se nemění) a nové formuláře.
- Spodní lišta na Androidu jde od kraje ke kraji a navazuje na spodní hranu; odsazení pro systémová tlačítka a gesta řeší aplikace sama.
- Prostředí jako od Googlu: písmo Roboto / Google Sans, ploché plochy bez stínů a rámečků, bílé pozadí a světle šedé karty, zaoblení karet 28 px, tlačítka a pole jako pilulky, nové dialogy.
- Formuláře v oknech: popisek je zástupný text přímo v poli s ikonou, pole za sebou tvoří jeden souvislý blok, výběry a soubory jsou samostatné pilulky; čára se objeví až po ťuknutí do pole.
- Okna s formulářem se klikem mimo nezavírají (rozepsaná práce se neztratí), jen se zatřesou.

## 3.0.1 (30. 10. 2026)
Číslování verzí bylo sjednoceno na 3.0.1 (dřívější záznam 1.0.0 je jeho historií).

První označené vydání.
- Nastavení: vzhled (světlý, tmavý, podle systému), karty Přehledu (přidat, odebrat, pořadí přetahováním), osobní údaje jen pro čtení, informace o verzi.
- Zkušebna: bez záložky Repertoár (noty a repertoár jsou v 10space), zůstávají Klávesy a CVT.
- Animace oken, nabídek a ovladačů, boční panel jde zúžit na ikony.
- Barva horní lišty telefonu sleduje zvolený režim.
- Aplikace sama nabídne obnovení, když vyjde novější verze.
