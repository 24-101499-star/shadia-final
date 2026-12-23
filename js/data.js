/* SHADIA — content and collage compositions.
   S = owner-supplied photographs of Shadia (assets/shadia, assets/cutouts).
   C = collage objects downloaded from Pinterest pins (assets/collage) — see docs/ASSETS.md for every pin link.
   Piece: [src, x%, y%, width(vw), rotate°, depth, extra-class] */
const S = "assets/shadia/", K = "assets/cutouts/", C = "assets/collage/", P = "assets/shadia/posters/";
window.SHADIA = {
  rooms: {
    enter: [
      [C + "pearls-strand.webp", 9, -16, 13, -4, .5],
      [C + "pearls-strand.webp", 78, -16, 13, 4, .5],
      [C + "star-gold.webp", 36, 13, 4.2, -14, 1.3, "crown"],
      [C + "star-gold.webp", 47.6, 7, 5.4, 0, 1.4, "crown"],
      [C + "star-gold.webp", 60, 13, 4.2, 14, 1.3, "crown"],
      [C + "gramophone.webp", 15, 52, 17, 6, .9],
      [C + "vinyl.webp", 70, 58, 14, 0, .8, "spin"],
      [C + "filmstrip-wave.webp", 68, 80, 26, -8, 1, "portal-coquette"],
      [C + "mic-stand.webp", 41.5, 55, 8, 0, 1.6, "front"],
      [C + "roses.webp", 33, 83, 17, -6, 1.7, "front"],
      [C + "roses-bunch.webp", 54, 85, 11, 10, 1.8, "front"]
    ],
    coquette: [
      // [cover, cutout, crop of the cutout inside the cover (x0,y0,x1,y1 in cover pixels), cover size, year label]
      ["kawakib-flowers.jpg", "cut-flowers", [0, 60, 360, 515], [360, 515], "الخمسينات"],
      ["kawakib-1960.jpg", "cut-fan", [0, 150, 680, 935], [680, 935], "مايو ١٩٦٠"],
      ["usbu-arabi-1960.jpg", "cut-cards", [80, 150, 699, 826], [699, 826], "١٩٦٠"],
      ["zawga-poster.jpg", "cut-zawga", [20, 150, 717, 620], [717, 1024], "١٩٦٢"],
      ["kawakib-1966.jpg", "cut-glasses", [190, 40, 683, 933], [683, 933], "يناير ١٩٦٦"],
      ["maabouda-poster.jpg", "cut-maabouda", [0, 480, 560, 1398], [1000, 1398], "١٩٦٧"],
      ["afreet-program.jpg", null, null, [1200, 800], "١٩٦٨"],
      ["kawakib-1970s.jpg", "cut-1970s", [0, 70, 215, 512], [354, 512], "السبعينات"]
    ],
    voice: [
      [C + "carpet.webp", 8, 76, 56, 0, .3],
      [C + "radio-cathedral.webp", 4, 38, 12.5, -2, .9, "radio"],
      [K + "cut-oud.webp", 17.5, 42, 15, -2, 1.2],
      [C + "gramophone-wood.webp", 63, 25, 14, 0, .7, "horn"],
      [S + "record-souna.jpg", 86, 9, 9.5, 4, 1.2, "print"],
      [S + "record-akher-leila.jpg", 4, 10, 9.5, -4, 1.2, "print"],
      [C + "roses.webp", 31, 82, 10, 6, 1.6, "rose"]
    ],
    mahfouz: [
      [P + "liss.jpg", 8, 10, 12, -2, 1],
      [P + "tilmiza.jpg", 22, 10, 12, 1.5, 1],
      [P + "khawf.jpg", 36, 10, 12, -1, 1],
      [P + "dawama.jpg", 50, 10, 12, 2, 1],
      [P + "lawet.jpg", 8, 50, 12, 1.5, 1],
      [P + "shatie.jpg", 22, 50, 12, -2, 1],
      [P + "miramar.jpg", 36, 52, 12, 1, 1],
      [P + "karama.jpg", 50, 50, 12, -1.5, 1],
      [K + "cut-necklace.webp", 64, 26, 22, 0, 1.2, "gray lead"]
    ]
  },
  clock: [
    { y: 1931, img: K + "cut-bw.webp", ar: "فاطمة", t: "Born Fatma Ahmed Kamal Shaker on 8 February, in Helmiya al-Gedida, Cairo. A few Arabic sources say 1934." },
    { y: 1947, img: S + "still-train.jpg", ar: "أول ظهور", t: "A small role in Azhar wa Ashwak at sixteen, then her first lead in Al-Aql fi Agaza, directed by Helmy Rafla." },
    { y: 1951, img: K + "cut-dance.webp", ar: "ليلة الحنة", t: "Leilet El-Henna with Kamal El-Shennawy, directed by Anwar Wagdi. The musicals made her a star." },
    { y: 1960, img: S + "kawakib-1960.jpg", ar: "الكواكب", t: "Al-Kawakib no. 459, 17 May 1960: the coquette behind a painted fan." },
    { y: 1962, img: S + "zawga-poster.jpg", ar: "الزوجة ١٣", t: "Al-Zawga 13 with Rushdy Abaza, the film linked to وحياة عينيك. The same year: Al-Liss wal-Kilab." },
    { y: 1966, img: S + "kawakib-1966.jpg", ar: "مراتي مدير عام", t: "Mirati Mudir Am — the wife who becomes her husband's boss. Al-Kawakib puts her in glasses." },
    { y: 1969, img: P + "khawf.jpg", ar: "شيء من الخوف", t: "Shay' min al-Khawf and Miramar. The darling has become a dramatic actress." },
    { y: 1980, img: K + "cut-scarf.webp", ar: "ريا وسكينة", t: "Her only play, Raya wa Sakina, opens at the Al-Hurriya Theatre in Cairo." },
    { y: 1984, img: P + "tasalni.jpg", ar: "لا تسألني من أنا", t: "Her last film, directed by Ashraf Fahmy. She leaves the screen in the mid-1980s." },
    { y: 2017, img: K + "cut-late.webp", ar: "الوداع", t: "She dies in Cairo on 28 November 2017, aged 86." }
  ],
  memories: {
    "kawakib-1960": ["الكواكب ١٩٦٠", "Al-Kawakib no. 459, 17 May 1960. Egypt's film weekly, published by Dar Al-Hilal since 1932."],
    "usbu-arabi-1960": ["الأسبوع العربي ١٩٦٠", "Arab Week, 1960. Shadia lays out a hand of cards for the cover."],
    "zawga-poster": ["الزوجة ١٣ — ١٩٦٢", "Directed by Fatin Abdel Wahab, with Rushdy Abaza and Shwikar. Linked to the song وحياة عينيك by Kamal El-Tawil."],
    "kawakib-1966": ["الكواكب ١٩٦٦", "Al-Kawakib no. 755, 18 January 1966 — the year of Mirati Mudir Am."],
    "maabouda-poster": ["معبودة الجماهير — ١٩٦٧", "Produced and directed by Helmy Rafla, with Abdel Halim Hafez. The title became her nickname."],
    "still-train": ["مشهد من فيلم", "An early black-and-white still: Shadia at a train window. Film not identified."],
    "afreet-program": ["عفريت مراتي — ١٩٦٨", "Cinema programme. Directed by Fatin Abdel Wahab, with Salah Zulfikar and Emad Hamdi."],
    "kawakib-1970s": ["الكواكب", "An Al-Kawakib cover from the 1970s, a red flower on her lapel."],
    "kawakib-flowers": ["الكواكب", "An Al-Kawakib cover: Shadia lying among flowers."],
    "record-souna": ["سونة — صوت الفن", "A Soutelphan (Sawt al-Fann) record sleeve with a painted portrait."],
    "record-akher-leila": ["آخر ليلة — صوت الفن", "A Soutelphan record sleeve, red profile in poster style."],
    "kawakib-violets-page": ["شادية تحب البنفسج", "An Al-Kawakib feature on Shadia at home: the oud, her niece, and her plants."],
    "obituary-2017": ["نعي ٢٠١٧", "Los Angeles Times obituary from the Associated Press, November 2017."]
  },
  quotes: [
    { ar: "مش عايزة أستنى لحد ما الأضواء تبعد عني بالراحة.", en: "“I don't want to wait until the limelight slowly, slowly moves away from me.”", who: "Shadia, on retiring (AP obituary, 2017). Arabic: our translation." },
    { ar: "مش عايزة ألعب أدوار الأمهات الكبار…", en: "“I don't want to play the roles of old mothers…”", who: "Shadia, on retiring (AP obituary, 2017). Arabic: our translation." },
    { ar: "أدّت لنثر رواياتي جسدًا ودمًا وشكلًا مميزًا.", en: "She gave “the prose of my novels body, blood and a distinctive form.”", who: "Naguib Mahfouz, quoted in the AP obituary. Arabic: our translation." }
  ],
  songs: [
    ["وحياة عينيك", "Wahyat Einik · Kamal El-Tawil", 1],
    ["يا حبيبتي يا مصر", "Ya Habibti Ya Masr · Baligh Hamdy"],
    ["آه يا اسمراني اللون", "Ah Ya Asmarani · Baligh Hamdy · 1966"],
    ["واحد اتنين", "Wahed Itnen · Mounir Mourad · 1951"],
    ["سونة", "Souna · Soutelphan record"],
    ["آخر ليلة", "Akher Leila · Soutelphan record"],
    ["خد بإيدي", "Khod Be-Eedy · her last public song"]
  ],
  archive: [
    ["portrait-colour.jpg", "Colour portrait, hand to cheek (colourised)"],
    ["portrait-redscarf.jpg", "Colour portrait with red scarf, 1950s"],
    ["portrait-bw.jpg", "Studio portrait, black and white"],
    ["portrait-necklace.jpg", "Portrait with beads, black and white"],
    ["still-train.jpg", "Film still at a train window"],
    ["dance.jpg", "Dance scene in a tulle dress"],
    ["oud-radio.jpg", "Playing the oud beside a radio"],
    ["still-pink-scarf.jpg", "Film still in a pink scarf"],
    ["kawakib-violets-page.jpg", "Al-Kawakib: «Shadia loves violets»"],
    ["kawakib-1960.jpg", "Al-Kawakib no. 459, 17 May 1960"],
    ["usbu-arabi-1960.jpg", "Al-Usbu' al-Arabi, 1960"],
    ["kawakib-roses.jpg", "Al-Kawakib cover with red roses"],
    ["kawakib-flowers.jpg", "Al-Kawakib cover among flowers"],
    ["kawakib-1966.jpg", "Al-Kawakib no. 755, 18 January 1966"],
    ["kawakib-1970s.jpg", "Al-Kawakib cover, 1970s"],
    ["kawakib-1981.jpg", "Al-Kawakib no. 1565, 28 July 1981"],
    ["zawga-poster.jpg", "Poster: Al-Zawga 13, 1962"],
    ["maabouda-poster.jpg", "Poster: Ma'budat al-Gamahir, 1967"],
    ["afreet-program.jpg", "Programme: Afreet Merati, 1968"],
    ["record-souna.jpg", "Record sleeve: Souna"],
    ["record-akher-leila.jpg", "Record sleeve: Akher Leila"],
    ["late-portrait.jpg", "Later portrait in a blue headscarf"],
    ["obituary-2017.jpg", "Los Angeles Times / AP obituary, 2017"]
  ],
  audio: "assets/audio/wahyat-einik.mp3"
};
