// Draft Amharic, Afaan Oromoo, and Tigrinya guide content.
// Fluent-speaker review is required before release.
export const GUIDE_LOCALES = {
  am: {
    hints: ['እንዴት', 'እችላለሁ', 'ምን', 'ማን', 'የት', 'ለምን', 'እርዳታ', 'ማስረጃ', 'ሪፖርት'],
    dangerTerms: ['አደጋ ላይ ነኝ', 'አሁን አደጋ ላይ', 'እርዳታ አስፈልገኛል', 'ሊጎዳኝ ይችላል'],
    urgent: ['አሁን አደጋ ላይ ከሆኑ፦', '• በHome ላይ SOSን ለ3 ሰከንድ ይጫኑ። መላ ወደ ካልኩሌተሩ ይመለሳል እና ከአካባቢዎ ጋር የዝምታ ማንቂያ ለፖሊስና EWLA ይልካል።', '• ድምፅን ለ3 ደቂቃ ይቀዳል። ፋይል መላኪያ እስኪገነባ ድረስ ቅጂው በስልኩ ላይ ይቆያል።', '• 731 አሁን አይሰራም። ፖሊስን በ991 ወይም የGBV መስመርን በ7711 ይደውሉ።'],
    fallback: [
      'ይህ መመሪያ ስለ መላ አጠቃቀም ብቻ ይረዳል።',
      'ስለ መክፈት፣ ማስረጃ ማስቀመጥ፣ SOS፣ EWLA ሪፖርት፣ Check-in ወይም እርዳታ በአቅራቢያዎ ይጠይቁ።',
    ],
    topics: {
      overview: {
        terms: ['መላን መጠቀም', 'መላ እንዴት', 'መተግበሪያውን መጠቀም'],
        answer: ['መላ የደህንነት መተግበሪያ ነው።', '• ማስረጃ በስልክ ላይ ያስቀምጡ፣ SOS ይጠቀሙ፣ ሪፖርት ወደ EWLA ይላኩ ወይም Check-in ያዘጋጁ።', '• ስለ አንድ ባህሪ ዝርዝር መመሪያ ይጠይቁ።'],
      },
      open: {
        terms: ['ካልኩሌተር', 'መክፈት', 'ክፈት', 'ፒን አስገባ', 'ሜላ መክፈት'],
        answer: ['መላ እንደ ካልኩሌተር ይታያል።', '• + ምልክቱን ለ1 ሰከንድ ይጫኑ ወይም በፍጥነት 3 ጊዜ ይንኩ።', '• ፒንዎን ያስገቡ እና = ይጫኑ።'],
      },
      hide: {
        terms: ['ደብቅ', 'መደበቅ', 'ሰው ቢመጣ', 'መውጣት', 'ዝጋ', 'በፍጥነት ደብቅ'],
        answer: ['ሰው ሲመጣ መላን በፍጥነት ወደ ካልኩሌተር መመለስ ይችላሉ፦', '• ከላይ ያለውን ✕ ይንኩ፣ Back ይጫኑ፣ ስልኩን ያንቀጥቅጡ ወይም ስክሪኑን ያጥፉ።', '• የተቀመጡ ፋይሎችዎ በፒንዎ ተቆልፈው ይቆያሉ።'],
      },
      save: {
        terms: ['ማስረጃ', 'ፎቶ', 'ቪዲዮ', 'ድምፅ', 'ማስቀመጥ', 'ጋለሪ'],
        answer: ['በHome ላይ "Save evidence" ይንኩ፤ Photo፣ Video፣ Voice ወይም Note ይምረጡ።', '• ከጋለሪዎ ፎቶ ለመጨመር "Add from gallery" ይምረጡ።', '• ፋይሎችዎ Home ላይ "My files" ውስጥ ይገኛሉ።'],
      },
      delete: {
        terms: ['ሰርዝ', 'መሰረዝ', 'ማጥፋት', 'ቆሻሻ ምልክት'],
        answer: ['Home ላይ "My files" ይክፈቱ።', '• በፋይሉ ላይ ያለውን የቆሻሻ ምልክት ይንኩ እና ፒንዎን ያስገቡ።', 'የተሰረዙ ፋይሎች መመለስ አይችሉም።'],
      },
      sos: {
        terms: ['sos', 'አደጋ ጥሪ', 'የድንገተኛ ጊዜ', 'ማንቂያ'],
        answer: ['በHome ላይ SOSን ለ3 ሰከንድ ይጫኑ።', '• መላ ወደ ካልኩሌተሩ ይመለሳል እና ከአካባቢዎ ጋር የዝምታ ማንቂያ ለፖሊስና EWLA ይልካል።', '• ድምፅን ለ3 ደቂቃ ይቀዳል። ፋይል መላኪያ እስኪገነባ ድረስ ቅጂው በስልኩ ላይ ይቆያል።'],
      },
      silentLine: {
        terms: ['731', 'አጭር ቁጥር', 'መናገር አልችልም'],
        answer: ['731 በቅርቡ ይመጣል፤ አሁን ግን አይሰራም።', '• ሲሰራ መተግበሪያውን መክፈት ወይም መናገር በማይችሉበት ጊዜ ከማንኛውም ስልክ ይደውሉ።'],
      },
      reportRecipient: {
        terms: ['ኤውላ', 'ewla', 'ሪፖርት', 'ጠበቃ', 'ህጋዊ እርዳታ', 'ማመልከት'],
        answer: ['ሪፖርቶች ወደ EWLA ብቻ ይሄዳሉ፤ ፖሊስ ሪፖርቱን አያገኝም።', '• Home ላይ "Report to EWLA" ወይም Report ትርን ይክፈቱ፣ ዝርዝሩን ይሙሉ እና ይላኩ።', '• ፋይሎች እስካሁን አይላኩም፤ በስልኩ ላይ ይቆያሉ። የሪፖርቱ ዝርዝር ይላካል።'],
      },
      reportStatus: {
        terms: ['ሪፖርቴ', 'ሪፖርቶቼ', 'ሪፖርት ሁኔታ', 'የተላከ', 'ከመስመር ውጭ'],
        answer: ['Report ትር ላይ "My reports" ይንኩ እና ፒንዎን ያስገቡ።', '• "Saved on this phone" ማለት ኢንተርኔት ሲኖር ይላካል ማለት ነው።'],
      },
      checkIn: {
        terms: ['check-in', 'ጉዞ', 'ደህና መድረስ', 'የጉዞ ማረጋገጫ', 'ጊዜ ማረጋገጥ'],
        answer: ['ሰው ስለ ጉዞዎ እንዲያውቅ Check-in ይጠቀሙ።', '• የሚነገራቸውን ሰዎች እና ጊዜውን ይምረጡ።', '• በጊዜው ካልተመለሱ፣ ለእውቂያዎችዎና ለፖሊስ ከመጨረሻው ቦታ ጋር SMS ይላካል።', '• ደህና ሲሆኑ "I’m OK: check in" ይጫኑ እና ፒንዎን ያስገቡ።'],
      },
      navigate: {
        terms: ['navigate', 'መንገድ', 'አቅጣጫ', 'ካርታ', 'መሄድ'],
        answer: ['Navigate ትርን ይክፈቱ።', '• የመነሻ ቦታዎንና መድረሻዎን ይምረጡ፣ ከዚያ "Find walking routes" ይጫኑ።', '• የመንገድ ደህንነት መረጃው የሙከራ ምሳሌ ነው፤ በእውነተኛ ጉዞ ላይ አይመኑበት።'],
      },
      nearbyHelp: {
        terms: ['በአቅራቢያ', 'ሆስፒታል', 'ጤና ጣቢያ', 'ፖሊስ ጣቢያ', 'እርዳታ ቦታ'],
        answer: ['Help ትርን ክፈቱ እና "Where to get help" ይምረጡ።', '• በአቅራቢያዎ ያሉ ሆስፒታሎች፣ ጤና ጣቢያዎችና ፖሊስ ጣቢያዎች ይታያሉ።'],
      },
      emergencyPin: {
        terms: ['የአደጋ ፒን', 'ሁለተኛ ፒን', 'አስገድዶ', 'የድንገተኛ ፒን'],
        answer: ['የአደጋ ፒን ሲያዘጋጁ የሚመርጡት ሁለተኛ ፒን ነው።', '• አንድ ሰው መላን እንዲከፍቱ ካስገደደዎት መደበኛ ፒንዎን ሳይሆን ይህን ያስገቡ። ባዶ ገጽ ይከፈታል እና የዝምታ ማንቂያ ይላካል።'],
      },
      recoverPin: {
        terms: ['ፒን ረሳሁ', 'የመመለሻ ኮድ', 'ፒን መቀየር', 'ፒን መመለስ'],
        answer: ['16 አሃዝ ያለውን የመመለሻ ኮድ ይጠቀሙ።', '• ካልኩሌተሩ ላይ + ይጫኑ፣ ኮዱን ያስገቡ እና = ይጫኑ።', '• አዲስ ፒን ይምረጡ። ኮዱ ከሌለዎት ፋይሎቹ ሊከፈቱ አይችሉም።'],
      },
      privacy: {
        terms: ['ግላዊነት', 'ምስጢር', 'ውሂብ', 'ማን ያያል', 'ፋይሎቼ ደህና'],
        answer: ['ፋይሎችዎ በፒንዎ ተቆልፈው በዚህ ስልክ ላይ ይቆያሉ።', '• ሪፖርት፣ SOS እና Check-in ሲጠቀሙ መረጃ ለተቀባዮቹ ይላካል። በአቅራቢያ ፍለጋ ግምታዊ ቦታ ወደ ካርታ አገልግሎት ሊላክ ይችላል።'],
      },
      language: {
        terms: ['ቋንቋ', 'አማርኛ', 'ትግርኛ', 'ኦሮምኛ'],
        answer: ['ከላይ ያለውን የSettings ማርሽ ይንኩ እና ቋንቋ ይምረጡ።'],
      },
    },
  },
  om: {
    hints: ['akkam', 'akkamitti', 'eessa', 'maal', 'maaliif', 'gargaarsa', 'qajeelfama', 'bani', 'banuu', 'ragaa', 'suuraa', 'kuusuu', 'faayila', 'faayiloota', 'haquu', 'gabaasa', 'imala', 'naannoo', 'irraanf', 'irraanfadhe', 'enyuutu', 'eenyutu', 'argachuu'],
    dangerTerms: ['balaa keessa jira', 'amma balaa keessa', 'na miidhuu', 'gargaarsa ariifachiisaa'],
    urgent: ['Yoo amma balaadha keessa jirta ta’e:', '• Home irratti SOS sekondii 3f dhiibi. Mela gara kaalkuleetaraatti deebi’ee bakka kee waliin akeekkachiisa callisaa poolisii fi EWLA-tti erga.', '• Daqiiqaa 3f sagalee waraaba. Faayilli waraabame hanga faayila erguun ijaaramutti bilbila irratti hafa.', '• 731 amma hin hojjetu. Poolisii 991 irratti yookaan sarara GBV 7711 irratti bilbili.'],
    fallback: [
      'Qajeelfamni kun waa’ee itti fayyadama Mela qofa gargaara.',
      'Banuu, ragaa kuusuu, SOS, gabaasa EWLA, Check-in ykn gargaarsa naannoo gaafadhu.',
    ],
    topics: {
      overview: {
        terms: ['Mela itti fayyadamuu', 'akkamitti fayyadamuu', 'Mela fayyadamu', 'appii akkamitti'],
        answer: ['Mela appii nageenya kee gargaaru dha.', '• Ragaa bilbila irratti kuusi, SOS fayyadami, gabaasa EWLA-tti ergi, yookaan Check-in qopheessi.', '• Waa’ee wanta tokkoo caalaatti beekuuf gaaffii kee gaafadhu.'],
      },
      open: {
        terms: ['kaalkuleetara', 'banuu', 'bani', 'seenuu', 'pin galchuu', 'Mela bani'],
        answer: ['Mela kaalkuleetara fakkaata.', '• Mallattoo + sekondii 1f dhiibi, yookaan saffisaan yeroo 3 tuqi.', '• PIN kee galchi, achiis = dhiibi.'],
      },
      hide: {
        terms: ['dhoksuu', 'dhoksi', 'cufuu', 'namni yoo dhufe', 'ba’uu', 'saffisaan dhoksi'],
        answer: ['Namni yoo dhufe Mela saffisaan gara kaalkuleetaraatti deebisuu dandeessa:', '• Mallattoo ✕ tuqi, Back dhiibi, bilbila raasi, yookaan iskiriinii dhaamsi.', '• Faayiloonni kee PIN keetiin cufamanii turu.'],
      },
      save: {
        terms: ['ragaa', 'suuraa', 'viidiyoo', 'sagalee', 'kuusuu', 'galarii'],
        answer: ['Home irratti “Save evidence” tuqi; Photo, Video, Voice yookaan Note filadhu.', '• Suuraa galarii irraa dabaluuf “Add from gallery” filadhu.', '• Faayiloonni kee Home irratti “My files” keessa jiru.'],
      },
      delete: {
        terms: ['haquu', 'haqi', 'balleessuu', 'balleessi', 'balfa'],
        answer: ['Home irratti “My files” bani.', '• Mallattoo balfaa faayila irratti tuqi, PIN kee galchi.', 'Faayilli haqame deebisanii argachuun hin danda’amu.'],
      },
      sos: {
        terms: ['sos', 'balaa', 'akeekkachiisa', 'gargaarsa ariifachiisaa'],
        answer: ['Home irratti SOS sekondii 3f dhiibi.', '• Mela gara kaalkuleetaraatti deebi’ee bakka kee waliin akeekkachiisa callisaa poolisii fi EWLA-tti erga.', '• Daqiiqaa 3f sagalee waraaba. Faayilli waraabame hanga faayila erguun ijaaramutti bilbila irratti hafa.'],
      },
      silentLine: {
        terms: ['731', 'lakkoofsa gabaabaa', 'dubbachuu hin danda’u'],
        answer: ['731 dhiyootti dhufa; amma hin hojjetu.', '• Yeroo hojjetu, appii banuu yookaan dubbachuu yoo hin dandeenye bilbila kamiinuu bilbili.'],
      },
      reportRecipient: {
        terms: ['ewla', 'gabaasa', 'abbaa seeraa', 'gargaarsa seeraa', 'galchuu'],
        answer: ['Gabaasni EWLA qofatti ergame; poolisiin gabaasa hin argatu.', '• Home irratti “Report to EWLA” yookaan tabii Report bani, odeeffannoo galchiitii ergi.', '• Faayiloonni amma hin ergaman; bilbila irratti turu. Odeeffannoon gabaasaa ergameera.'],
      },
      reportStatus: {
        terms: ['gabaasa koo', 'gabaasota koo', 'haala gabaasaa', 'ergame', 'offline'],
        answer: ['Tabii Report irratti “My reports” tuqiitii PIN kee galchi.', '• “Saved on this phone” jechuun yeroo interneetiin argamu ni ergama jechuudha.'],
      },
      checkIn: {
        terms: ['check-in', 'imala', 'nagaan gahuu', 'yeroon', 'imala mirkaneessuu'],
        answer: ['Imala yookaan deemsa kee namni akka beekuuf Check-in fayyadami.', '• Namoota beeksiftu fi yeroo filadhu.', '• Yeroo murtaa’e keessatti check-in yoo hin goone, ergaan SMS bakka kee isa dhumaa waliin namoota filatteefii poolisiif ergame.', '• Nagaa yoo taate “I’m OK: check in” tuqiitii PIN kee galchi.'],
      },
      navigate: {
        terms: ['navigate', 'karaa', 'daandii', 'kaartaa', 'qajeelfama deemsa'],
        answer: ['Tabii Navigate bani.', '• Bakka ka’umsaa fi bakka geessu filadhu, achiis “Find walking routes” tuqi.', '• Odeeffannoon nageenya daandii kan yaalii qofa; imala dhugaa keessatti itti hin amanin.'],
      },
      nearbyHelp: {
        terms: ['naannoo koo', 'naannoo', 'hospitaala', 'buufata fayyaa', 'buufata poolisii', 'gargaarsa dhihoo'],
        answer: ['Tabii Help bani, “Where to get help” filadhu.', '• Hospitaala, buufata fayyaa fi buufata poolisii si bira jiru argita.'],
      },
      emergencyPin: {
        terms: ['emergency pin', 'pin balaa', 'pin lammaffaa', 'dirqisiisuu'],
        answer: ['Emergency PIN PIN lammaffaa yeroo Mela qopheessitu filattudha.', '• Namni tokko Mela akka banu si dirqisiise, PIN kee idilee osoo hin taane isa kana galchi. Fuulli duwwaan banama, akeekkachiisni callisaa ergama.'],
      },
      recoverPin: {
        terms: ['pin irraanf', 'pin irraanfachu', 'pin irraanfadhe', 'irraanf', 'irraanfachu', 'irraanfadhe', 'koodii deebisuu', 'pin jijjiiruu', 'pin deebisuu'],
        answer: ['Koodii deebisuu lakkoofsa 16 qabu fayyadami.', '• Kaalkuleetara irratti + dhiibi, koodii galchi, achiis = dhiibi.', '• PIN haaraa filadhu. Koodiin yoo hin jirre faayiloota banuun hin danda’amu.'],
      },
      privacy: {
        terms: ['iccitii', 'dhoksaa', 'odeeffannoo', 'eenyutu arga', 'enyuutu argachuu danda', 'qajeelfamaa koo enyuutu argachuu danda', 'faayila koo nageenya'],
        answer: ['Faayiloonni kee bilbila kana irratti PIN keetiin cufamanii turu.', '• Gaaffiin kee kan qajeelfamaaf gaafattu bilbila kana irratti hafa; hin kuufamu.', '• Gabaasa, SOS fi Check-in yeroo fayyadamtu odeeffannoon gara namoota fudhataniitti ergameera. Barbaacha gargaarsa naannoo bakka tilmaamaa gara tajaajila kaartaa erguu danda’a.'],
      },
      language: {
        terms: ['afaan', 'afaanota', 'afaan jijjiiruu', 'oromoo', 'amharic', 'tigrinya'],
        answer: ['Mallattoo Settings (⚙) gubbaa jiru tuqiitii afaan filadhu.'],
      },
    },
  },
  ti: {
    hints: ['ብኸመይ', 'ከመይ', 'ክእል', 'ንኽእል', 'እንታይ', 'ኣበይ', 'መን', 'ኣነ', 'ሓገዝ', 'ጸብጻብ', 'ፋይል', 'ፋይላት', 'ምዕቃብ', 'ክንገብር', 'ክንጥቀሞ'],
    dangerTerms: ['ኣብ ሓደጋ ኣለኹ', 'ሓደጋ ኣለኒ', 'ሓገዝ የድልየኒ', 'ክጎድኣኒ'],
    urgent: ['ሕጂ ኣብ ሓደጋ እንተሃሊኻ፦', '• ኣብ Home SOS ን3 ካልኢት ጸቒጥካ ሓዝ። መላ ናብ ካልኩሌተር ትምለስ፣ ምስ ቦታኻ ድማ ብዘይ ድምጺ መጠንቀቕታ ናብ ፖሊስን EWLAን ትሰድድ።', '• ን3 ደቒቕ ድምጺ ትቐድሕ። ፋይል ምልኣኽ ክሳብ ዝህነጽ እቲ ቅዳሕ ኣብ ስልኪ ይጸንሕ።', '• 731 ሕጂ ኣይሰርሕን። ናብ ፖሊስ ብ991 ወይ ናብ መስመር GBV ብ7711 ደውል።'],
    fallback: [
      'እዚ መምርሒ እዚ ብዛዕባ ኣጠቓቕማ መላ ጥራይ ይሕግዝ።',
      'ምኽፋት፣ መርትዖ ምዕቃብ፣ SOS፣ ናብ EWLA ምልኣኽ፣ Check-in ወይ ኣብ ከባቢ ሓገዝ ሕተት።',
    ],
    topics: {
      overview: {
        terms: ['ኣጠቓቕማ መላ', 'መላ ከመይ', 'ክንጥቀሞ', 'ኣፕ ከመይ'],
        answer: ['መላ ምስጢራዊ ሓገዝ ንምርካብ ዝሕግዝ ኣፕ እዩ።', '• መርትዖ ኣብ ስልኪ ዓቅብ፣ SOS ተጠቐም፣ ናብ EWLA ጸብጻብ ስደድ፣ ወይ Check-in ኣዳሉ።', '• ኣብዚ መምርሒ ብዛዕባ እቲ ዝደለኻዮ ባህሪ ሕተት።'],
      },
      open: {
        terms: ['ካልኩሌተር', 'ምኽፋት', 'ክፈት', 'እከፍት', 'ፒን ኣእትው', 'መላ ክፈት'],
        answer: ['መላ ከም ካልኩሌተር ትመስል።', '• + ን1 ካልኢት ጸቒጥካ ሓዝ፣ ወይ ብቕልጡፍ 3 ግዜ ጠውቕ።', '• ፒንካ ኣእቱ፣ ድሕሪኡ = ጠውቕ።'],
      },
      hide: {
        terms: ['ሕባእ', 'ምሕባእ', 'ሰብ እንተመጺኡ', 'ምውጻእ', 'ዕጸው'],
        answer: ['ሰብ እንተመጺኡ መላ ብቕልጡፍ ናብ ካልኩሌተር ክትመልሳ ትኽእል፦', '• ✕ ጠውቕ፣ Back ጸቒጥካ ሓዝ፣ ስልኪ ኣንቀጥቅጥ ወይ ስክሪን ኣጥፍእ።', '• ዝዓቀብካዮም ፋይላት ብፒንካ ተዓጽዮም ይጸንሑ።'],
      },
      save: {
        terms: ['መርትዖ', 'ስእሊ', 'ቪድዮ', 'ድምጺ', 'ምዕቃብ', 'ጋለሪ'],
        answer: ['ኣብ Home “Save evidence” ጠውቕ፤ Photo፣ Video፣ Voice ወይ Note ምረጽ።', '• ካብ ጋለሪ ስእሊ ንምውሳኽ “Add from gallery” ምረጽ።', '• ፋይላትካ ኣብ Home “My files” ይርከቡ።'],
      },
      delete: {
        terms: ['ሰርዝ', 'ምስራዝ', 'ምድምሳስ', 'ቆሻሻ'],
        answer: ['ኣብ Home “My files” ክፈት።', '• ኣብቲ ፋይል ዘሎ ምልክት ቆሻሻ ጠውቕ፣ ፒንካ ድማ ኣእቱ።', 'ዝተሰረዘ ፋይል ክምለስ ኣይክእልን።'],
      },
      sos: {
        terms: ['sos', 'ሓደጋ', 'መጠንቀቕታ', 'ህጹጽ ሓገዝ'],
        answer: ['ኣብ Home SOS ን3 ካልኢት ጸቒጥካ ሓዝ።', '• መላ ናብ ካልኩሌተር ትምለስ፣ ምስ ቦታኻ ድማ ብዘይ ድምጺ መጠንቀቕታ ናብ ፖሊስን EWLAን ትሰድድ።', '• ን3 ደቒቕ ድምጺ ትቐድሕ። ፋይል ምልኣኽ ክሳብ ዝህነጽ እቲ ቅዳሕ ኣብ ስልኪ ይጸንሕ።'],
      },
      silentLine: {
        terms: ['731', 'ሓጺር ቁጽሪ', 'ክዛረብ ኣይክእልን'],
        answer: ['731 ኣብ ቀረባ ክመጽእ እዩ፤ ሕጂ ግን ኣይሰርሕን።', '• ምስ ዝሰርሕ፣ ኣፕ ክትከፍት ወይ ክትዛረብ ኣብ ዘይትኽእለሉ ግዜ ካብ ዝኾነ ስልኪ ደውል።'],
      },
      reportRecipient: {
        terms: ['ewla', 'ኤውላ', 'ጸብጻብ', 'ሪፖርት', 'ጠበቓ', 'ሕጋዊ ሓገዝ', 'ምልኣኽ', 'ከመይ ክንገብር'],
        answer: ['ጸብጻባት ናብ EWLA ጥራይ ይኸዱ፤ ፖሊስ ነቲ ጸብጻብ ኣይርእዮን።', '• ኣብ Home “Report to EWLA” ወይ tab Report ክፈት፣ ሓበሬታ ምላእ እሞ ስደድ።', '• ፋይላት ገና ኣይለኣኹን፤ ኣብ ስልኪ ይጸንሑ። ዝርዝር ጸብጻብ ይለኣኽ።'],
      },
      reportStatus: {
        terms: ['ጸብጻበይ', 'ጸብጻባተይ', 'ኩነታት ጸብጻብ', 'ተላኢኹ', 'offline'],
        answer: ['ኣብ tab Report “My reports” ጠውቕ፣ ፒንካ ድማ ኣእቱ።', '• “Saved on this phone” ማለት ኢንተርነት ምስ ዝርከብ ክለኣኽ እዩ ማለት እዩ።'],
      },
      checkIn: {
        terms: ['check-in', 'ጉዕዞ', 'ብደሓን ምብጻሕ', 'ግዜ', 'ምርግጋጽ ጉዕዞ'],
        answer: ['ብዛዕባ ጉዕዞኻ ሓደ ሰብ ክፈልጥ እንተደሊኻ Check-in ተጠቐም።', '• ክንገሮም ዘለዎም ሰባትን ግዜን ምረጽ።', '• ብግዜኡ እንተዘይተመሊስካ፣ SMS ናብ ርክባትካን ፖሊስን ምስ ናይ መወዳእታ ቦታኻ ይለኣኽ።', '• ደሓን ምስ ኮንካ “I’m OK: check in” ጠውቕ፣ ፒንካ ኣእቱ።'],
      },
      navigate: {
        terms: ['navigate', 'መንገዲ', 'ኣንፈት', 'ካርታ', 'ምኻድ'],
        answer: ['tab Navigate ክፈት።', '• ካበይ ከም እትጅምርን ናበይ ከም እትኸይድን ምረጽ፣ “Find walking routes” ድማ ጠውቕ።', '• ሓበሬታ ድሕነት መንገዲ ናይ ሙከራ እዩ፤ ኣብ ሓቀኛ ጉዕዞ ኣይትምርኮስ።'],
      },
      nearbyHelp: {
        terms: ['ኣብ ከባቢ', 'ሆስፒታል', 'ክሊኒክ', 'ትካል ጥዕና', 'ጣብያ ፖሊስ', 'ሓገዝ'],
        answer: ['tab Help ክፈት እሞ “Where to get help” ምረጽ።', '• ኣብ ከባቢኻ ዘለዉ ሆስፒታላት፣ ትካላት ጥዕናን ጣብያታት ፖሊስን ይርአዩ።'],
      },
      emergencyPin: {
        terms: ['emergency pin', 'ፒን ሓደጋ', 'ካልኣይ ፒን', 'ብግዲ ክፈት'],
        answer: ['Emergency PIN ኣብ እዋን ምድላው መላ እትመርጾ ካልኣይ ፒን እዩ።', '• ሓደ ሰብ መላ ክትከፍት እንተገዲዱካ፣ እዚ ፒን እዚ ኣእቱ። ባዶ ገጽ ይኽፈት፣ ብዘይ ድምጺ መጠንቀቕታ ድማ ይለኣኽ።'],
      },
      recoverPin: {
        terms: ['ፒነይ ረሲዐ', 'ናይ ምምላስ ኮድ', 'ፒን ምቕያር', 'ፒን ምምላስ'],
        answer: ['16 ኣሃዝ ዘለዎ ናይ ምምላስ ኮድ ተጠቐም።', '• ኣብ ካልኩሌተር + ጸቒጥካ ሓዝ፣ ነቲ ኮድ ኣእቱ፣ ድሕሪኡ = ጠውቕ።', '• ሓድሽ ፒን ምረጽ። ኮድ እንተዘይብልካ ፋይላት ክኽፈቱ ኣይክእሉን።'],
      },
      privacy: {
        terms: ['ምስጢር', 'ውልቃዊ', 'ሓበሬታ', 'መን ይርእዮ', 'ፋይላተይ ድሕንነት'],
        answer: ['ፋይላትካ ብፒንካ ተዓጽዮም ኣብዚ ስልኪ ይጸንሑ።', '• ጸብጻብ፣ SOSን Check-inን ምስ እትጥቀም ሓበሬታ ናብ ተቐበልቲ ይለኣኽ። ናይ ከባቢ ሓገዝ ምድላይ ግምታዊ ቦታ ናብ ኣገልግሎት ካርታ ክልእኽ ይኽእል።'],
      },
      language: {
        terms: ['ቋንቋ', 'ትግርኛ', 'ኣማርኛ', 'ኦሮምኛ'],
        answer: ['ኣብ ላዕሊ ዘሎ ምልክት Settings (⚙) ጠውቕ እሞ ቋንቋ ምረጽ።'],
      },
    },
  },
};
