# -*- coding: utf-8 -*-
"""Original content for the Messianic feast pages (feast-<slug>.html), built by tools/gen_feasts.py.

Blocks in a section are tuples:
  ('p', html)                      a paragraph (first one usually opens with <strong>)
  ('q', book, ch, v1, v2, cite)    a Scripture quote pulled from public/bible/b/<book>.json
                                   (chapter and verses in that file's numbering; cite as shown to readers)
  ('box', title, html)             a highlighted note
Dates come from the Hebrew calendar (see 'calc'), so they never need typing in.
"""

B = 'בָּרוּךְ אַתָּה יְיָ אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם'
BT = 'Barukh atah Adonai, Eloheinu melekh ha’olam,'
BE = 'Blessed are You, LORD our God, King of the universe,'
KID = 'אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ'
KIDT = 'asher kid’shanu b’mitzvotav v’tzivanu'
KIDE = 'who has set us apart by His commandments and commanded us'

SHEHECHEYANU = ('For the first evening of the feast',
                B + ' שֶׁהֶחֱיָנוּ וְקִיְּמָנוּ וְהִגִּיעָנוּ לַזְּמַן הַזֶּה',
                BT + ' shehecheyanu v’kiy’manu v’higi’anu laz’man hazeh.',
                BE + ' who has kept us alive, sustained us, and brought us to this season.')
CANDLES_YT = ('Lighting the festival candles',
              B + ' ' + KID + ' לְהַדְלִיק נֵר שֶׁל יוֹם טוֹב',
              BT + ' ' + KIDT + ' l’hadlik ner shel Yom Tov.',
              BE + ' ' + KIDE + ' to kindle the light of the festival.')
WINE = ('Over the cup',
        B + ' בּוֹרֵא פְּרִי הַגָּפֶן',
        BT + ' borei p’ri hagafen.',
        BE + ' who creates the fruit of the vine.')
BREAD = ('Over bread',
         B + ' הַמּוֹצִיא לֶחֶם מִן הָאָרֶץ',
         BT + ' hamotzi lechem min ha’aretz.',
         BE + ' who brings forth bread from the earth.')
NISSIM = ('For the miracles',
          B + ' שֶׁעָשָׂה נִסִּים לַאֲבוֹתֵינוּ בַּיָּמִים הָהֵם בַּזְּמַן הַזֶּה',
          BT + ' she’asah nisim la’avoteinu bayamim haheim baz’man hazeh.',
          BE + ' who did miracles for our fathers in those days, at this season.')
TORAH = ('Before reading the Scriptures',
         B + ' ' + KID + ' לַעֲסֹק בְּדִבְרֵי תוֹרָה',
         BT + ' ' + KIDT + ' la’asok b’divrei Torah.',
         BE + ' ' + KIDE + ' to occupy ourselves with the words of Torah.')

FEASTS = [
# ---------------------------------------------------------------------------------------- PASSOVER
{
 'slug': 'passover', 'name': 'Passover', 'heb': 'פֶּסַח', 'translit': 'Pesach', 'season': 'Spring', 'order': 1,
 'subtitle': 'The night the LORD passed over, and the Lamb who was given for us',
 'desc': 'Passover (Pesach) explained for Messianic believers: the readings, how the Seder points to Yeshua, a simple family Seder, blessings in Hebrew and the next dates.',
 'blurb': 'The lamb, the blood on the doorposts and the night of freedom. Yeshua’s last supper was a Passover meal.',
 'hebdate': '14 Nisan, at twilight', 'calc': {'month': 1, 'day': 14, 'days': 1, 'evening_event': True},
 'greeting': ('חַג פֶּסַח שָׂמֵחַ', 'Chag Pesach sameach', 'A joyful Passover'),
 'img': ('wk-bo', 1600, 983, True, 'Pharaoh mourning his firstborn son on the night of the Passover'),
 'credit': 'Lawrence Alma-Tadema, <i>The Death of the Pharaoh’s Firstborn Son</i>, 1872',
 'readings': [('Torah', 'fa-book', 'Exodus 12:21-51'), ('Haftarah', 'fa-fire', 'Joshua 5:2 – 6:1'), ('Gospel', 'fa-cross', 'Luke 22:7-20')],
 'meaning': [
  ('p', '<strong>Passover is where the story of Israel’s freedom begins.</strong> On the fourteenth day of the first month, every household in Israel killed a lamb, put its blood on the doorposts, and ate it that night with unleavened bread and bitter herbs, dressed and ready to leave. When judgment fell on Egypt, the LORD passed over every house marked by the blood.'),
  ('q', 'leviticus', 23, 5, None, 'Leviticus 23:5'),
  ('p', 'God told Israel to remember that night every year and to tell it to their children as if they themselves had walked out of Egypt. Jewish families have done exactly that for more than three thousand years around the Seder table, the ordered meal of Passover night with its matzah, bitter herbs, four cups of wine and the questions of the youngest child.'),
  ('q', 'exodus', 12, 14, None, 'Exodus 12:14'),
  ('p', 'In the Hebrew calendar a day begins at sundown, so the Seder is eaten on the evening that closes the fourteenth of Nisan. That same night opens the seven days of the Feast of Unleavened Bread.'),
 ],
 'messiah': [
  ('p', '<strong>Yeshua chose Passover to explain His death.</strong> On the night He was betrayed He sat with His disciples at the Passover table. He took the matzah, gave thanks, broke it and said it was His body. After supper He took the cup and called it the new covenant in His blood.'),
  ('q', 'luke', 22, 19, 20, 'Luke 22:19–20'),
  ('p', 'John the Immerser had already pointed to Him as the Lamb of God who takes away the sin of the world. Yeshua died at Passover, and not one of His bones was broken, just as no bone of the Passover lamb was to be broken (Exodus 12:46; John 19:36). Paul puts it in one line:'),
  ('q', '1-corinthians', 5, 7, None, '1 Corinthians 5:7'),
  ('box', 'At the table', 'Many Messianic families pause at the third cup of the Seder, the cup of redemption, to remember Yeshua’s words and share it together. They also see in the middle matzah, broken, wrapped, hidden and brought back after supper, a picture of His death, burial and return.'),
 ],
 'home': {
  'intro': 'You do not need to be in Jerusalem or in a synagogue to keep Passover. This is a simple Seder for a family or a small group. Allow about two hours with the meal.',
  'prep': [
   'Over the days before, clear leaven out of the house: bread, yeast, and anything made with them.',
   'Set out three matzot under a cloth, wine or red grape juice for four cups each, and a bowl of salt water.',
   'Make a Seder plate: a roasted bone (a chicken neck or a roasted beetroot will do), bitter herbs (bitter leaf works well), charoset (chopped apples or dates with groundnuts and a little honey), a green vegetable such as parsley, and a roasted egg.',
  ],
  'steps': [
   ('Light the candles', 'Before sunset, light two candles and say the festival blessing below.'),
   ('First cup', 'Fill every cup. Say the blessing over the fruit of the vine and the blessing for the season, then drink while leaning to the left, as free people do.'),
   ('Green vegetable', 'Dip the parsley in salt water and eat it: new life that grew out of tears.'),
   ('Break the middle matzah', 'Break the middle of the three matzot. Wrap the larger half in a napkin and hide it. This is the afikoman, to be found after the meal.'),
   ('Tell the story', 'The youngest asks, “Why is this night different from all other nights?” Read Exodus 12, tell the story in your own words, and let a drop fall from your cup for each of the ten plagues. Then drink the second cup.'),
   ('Matzah and bitter herbs', 'Say the blessings and eat a piece of matzah, then bitter herbs dipped in charoset: the bitterness of slavery sweetened by hope.'),
   ('The meal', 'Enjoy a festive dinner together.'),
   ('Find the afikoman', 'The children search for the hidden matzah and bring it back. Everyone eats a small piece. This is the bread Yeshua took after supper.'),
   ('Third cup', 'Give thanks for the meal and drink the cup of redemption, remembering the new covenant in Messiah’s blood.'),
   ('Praise and the fourth cup', 'Sing or read Psalms 113 to 118, drink the fourth cup, and close with the old hope: “Next year in Jerusalem!”'),
  ],
  'family': 'Let the children do as much as they can: hiding and finding, asking the questions, counting the plagues. The Torah expects their questions: “When your children ask you, ‘What do you mean by this rite?’” (Exodus 12:26).',
 },
 'blessings': [CANDLES_YT, WINE, SHEHECHEYANU,
  ('Over the matzah', B + ' ' + KID + ' עַל אֲכִילַת מַצָּה', BT + ' ' + KIDT + ' al akhilat matzah.', BE + ' ' + KIDE + ' to eat matzah.'),
  ('Over the bitter herbs', B + ' ' + KID + ' עַל אֲכִילַת מָרוֹר', BT + ' ' + KIDT + ' al akhilat maror.', BE + ' ' + KIDE + ' to eat bitter herbs.')],
},
# ---------------------------------------------------------------------------------------- UNLEAVENED BREAD
{
 'slug': 'unleavened-bread', 'name': 'Unleavened Bread', 'heb': 'חַג הַמַּצּוֹת', 'translit': 'Chag HaMatzot', 'season': 'Spring', 'order': 2,
 'subtitle': 'Seven days of matzah: leaving Egypt, and leaving the old life behind',
 'desc': 'The Feast of Unleavened Bread (Chag HaMatzot): Scripture readings, its meaning in Yeshua, how to keep the seven days at home, Hebrew blessings and dates.',
 'blurb': 'Seven days without leaven, ending with the song at the Red Sea. A call to sincerity and truth.',
 'hebdate': '15–21 Nisan', 'calc': {'month': 1, 'day': 15, 'days': 7},
 'greeting': ('חַג שָׂמֵחַ', 'Chag sameach', 'A joyful feast'),
 'img': ('wk-beshalach', 1600, 980, True, 'Israel crossing the Red Sea'),
 'credit': 'Hans Jordaens III, <i>The Crossing of the Red Sea</i>, c. 1620–34',
 'readings': [('Torah', 'fa-book', 'Exodus 13:17 – 15:26'), ('Haftarah', 'fa-fire', '2 Samuel 22:1-51'), ('Gospel', 'fa-cross', '1 Corinthians 5:6-8')],
 'meaning': [
  ('p', '<strong>Israel left Egypt in such a hurry that their dough had no time to rise.</strong> They carried it on their shoulders and baked flat cakes on the way. God made that hurried bread a memorial: for seven days, beginning the morning after the Passover meal, His people eat matzah and keep no leaven in their homes.'),
  ('q', 'leviticus', 23, 6, None, 'Leviticus 23:6'),
  ('p', 'The first and the seventh days are sacred gatherings, days of rest from ordinary work. Jewish tradition holds that the sea opened on the seventh day, so the Song of the Sea is read then, the first great song of praise in the Bible. Outside Israel many communities add an eighth day.'),
  ('q', 'exodus', 15, 2, None, 'Exodus 15:2'),
 ],
 'messiah': [
  ('p', '<strong>Matzah is bread with nothing added and nothing puffed up.</strong> In Scripture leaven often stands for what spreads quietly and spoils the whole: pride, hypocrisy, malice. Yeshua warned His disciples about the leaven of the Pharisees, and Paul used the feast to call the believers in Corinth to clean house.'),
  ('q', '1-corinthians', 5, 8, None, '1 Corinthians 5:8'),
  ('p', 'Yeshua was born in Bethlehem, the “house of bread,” and called Himself the bread of life. He lived without sin, and His body lay in the tomb during this feast without decay. Unleavened Bread follows Passover the way a new life follows redemption: first we are set free, then we learn to walk as free people.'),
  ('q', 'john', 6, 35, None, 'John 6:35'),
 ],
 'home': {
  'intro': 'The feast runs for seven days. Here is a simple way to keep it as a household.',
  'prep': [
   'Before Passover, clean the house of leaven: bread, yeast, cakes and biscuits made with them. Give away what you can.',
   'Buy or bake enough matzah for the week. To bake it, mix plain flour and water and have it in the oven within 18 minutes.',
  ],
  'steps': [
   ('Search for leaven', 'On the night before Passover, walk through the house with a candle or torch and look for the last crumbs. Children love this. Clear out what you find the next morning.'),
   ('Eat matzah all week', 'Eat matzah in place of bread for seven days. Say the blessing over it at meals on the first day.'),
   ('Rest on the first and seventh days', 'Gather for worship and keep these two days free of ordinary work.'),
   ('Read the Song of the Sea', 'On the seventh day read Exodus 14 and 15 together and sing a song of praise for a deliverance God has given you.'),
   ('Put away one kind of leaven', 'Choose one habit or attitude to put out of your life this week, and ask God for help with it.'),
  ],
  'family': 'Give each child a piece of yeast dough and a piece of matzah dough at the start of the week. Watch what happens to each by evening, and talk about how a little leaven spreads.',
 },
 'blessings': [CANDLES_YT, WINE,
  ('Over the matzah', B + ' ' + KID + ' עַל אֲכִילַת מַצָּה', BT + ' ' + KIDT + ' al akhilat matzah.', BE + ' ' + KIDE + ' to eat matzah.')],
},
# ---------------------------------------------------------------------------------------- FIRSTFRUITS
{
 'slug': 'firstfruits', 'name': 'Firstfruits', 'heb': 'רֵאשִׁית קְצִיר', 'translit': 'Reishit Katzir', 'season': 'Spring', 'order': 3,
 'subtitle': 'The first sheaf of the barley harvest, and the One who rose first from the dead',
 'desc': 'Firstfruits, the first sheaf of the barley harvest: readings, how it points to Yeshua’s resurrection, counting the Omer at home, blessings and dates.',
 'blurb': 'The first sheaf of barley lifted before God, and the start of the 50-day count to Shavuot.',
 'hebdate': '16 Nisan', 'calc': {'month': 1, 'day': 16, 'days': 1},
 'greeting': ('חַג שָׂמֵחַ', 'Chag sameach', 'A joyful feast'),
 'img': ('wk-ki-tetze', 1600, 1000, True, 'Ruth gleaning in the barley field of Boaz'),
 'credit': 'Julius Schnorr von Carolsfeld, <i>Ruth in Boaz’s Field</i>, 1828',
 'readings': [('Torah', 'fa-book', 'Leviticus 22:26 – 23:44'), ('Haftarah', 'fa-fire', '2 Kings 23:1-9, 21-25'), ('Gospel', 'fa-cross', '1 Corinthians 15:12-26')],
 'meaning': [
  ('p', '<strong>Before Israel could eat from the new harvest, the first sheaf belonged to God.</strong> During the week of Unleavened Bread, when the barley was just ripening, a sheaf was brought to the priest and lifted up before the LORD. Only then could the people enjoy the rest of the crop.'),
  ('q', 'leviticus', 23, 10, None, 'Leviticus 23:10'),
  ('p', 'That day also starts a count. From the sheaf offering Israel counts seven full weeks, the Counting of the Omer, and the fiftieth day is Shavuot. The two feasts are tied together: the first of the barley at the start, the first of the wheat at the end.'),
  ('q', 'leviticus', 23, 15, 16, 'Leviticus 23:15–16'),
  ('box', 'Which day?', 'The Torah says the sheaf is brought “on the day after the sabbath.” Jewish tradition reads that sabbath as the first day of Unleavened Bread, so the sheaf comes on 16 Nisan, and that is the date this page follows. Some believers read it as the weekly Sabbath and keep Firstfruits on the Sunday during the feast, the day of the resurrection. Both count fifty days to Shavuot.'),
 ],
 'messiah': [
  ('p', '<strong>Yeshua rose from the dead during this feast, on the first day of the week.</strong> The women came to the tomb at dawn and found it empty. The first sheaf of the harvest had been lifted up before God.'),
  ('q', 'luke', 24, 1, 3, 'Luke 24:1–3'),
  ('p', 'Paul calls Yeshua the firstfruit of those who have died. The first sheaf was the promise of the whole harvest; His resurrection is the promise of ours. Because He rose, everyone who belongs to Him will rise too.'),
  ('q', '1-corinthians', 15, 20, None, '1 Corinthians 15:20'),
  ('p', 'The count that begins on this day ends at Shavuot, when the Spirit was poured out in Jerusalem. Seven weeks of waiting and preparing lie between the empty tomb and the upper room.'),
 ],
 'home': {
  'intro': 'Firstfruits is a short day with a long reach. Keep the day, then carry the count for seven weeks.',
  'prep': [
   'Set aside a first portion of your income or harvest this week to give to God’s work or to people in need.',
   'Print or draw an Omer chart with 49 squares, one for each evening until Shavuot.',
  ],
  'steps': [
   ('Give a first portion', 'Bring your firstfruits gift with thanks: to your congregation, to the poor, or to a ministry you support.'),
   ('Celebrate the resurrection', 'Read Luke 24 and 1 Corinthians 15. Many believers meet at sunrise to pray and sing.'),
   ('Start the count', 'That evening, after sundown, say the blessing for counting the Omer and count the first day.'),
   ('Count every evening', 'Each night, say the blessing and the day’s number, and mark a square on your chart.'),
   ('Pray as you count', 'Use the seven weeks to pray for a fresh filling of the Holy Spirit, as the disciples waited in Jerusalem.'),
  ],
  'family': 'Let a child colour a square on the chart each night and say the number aloud. Seven weeks is long for a child, so add a small treat at the end of each week.',
 },
 'blessings': [
  ('Counting the Omer, each evening', B + ' ' + KID + ' עַל סְפִירַת הָעֹמֶר', BT + ' ' + KIDT + ' al s’firat ha’omer.', BE + ' ' + KIDE + ' to count the Omer.'),
  ('Then say the count, for example on the first evening', 'הַיּוֹם יוֹם אֶחָד לָעֹמֶר', 'Hayom yom echad la’omer.', 'Today is the first day of the Omer.'),
  TORAH],
},
# ---------------------------------------------------------------------------------------- SHAVUOT
{
 'slug': 'shavuot', 'name': 'Shavuot', 'heb': 'שָׁבוּעוֹת', 'translit': 'Feast of Weeks · Pentecost', 'season': 'Spring', 'order': 4,
 'subtitle': 'The wheat harvest, the giving of the Torah at Sinai, and the Spirit poured out in Jerusalem',
 'desc': 'Shavuot, the Feast of Weeks or Pentecost: readings, the link between Sinai and Acts 2, how to keep it at home, Hebrew blessings and the next dates.',
 'blurb': 'Fifty days after Firstfruits: the wheat harvest, Sinai, and the Spirit given in Acts 2.',
 'hebdate': '6 Sivan', 'calc': {'month': 3, 'day': 6, 'days': 1},
 'greeting': ('חַג שָׂמֵחַ', 'Chag sameach', 'A joyful feast'),
 'img': ('wk-yitro', 1600, 928, True, 'Moses on Mount Sinai above the camp of Israel'),
 'credit': 'Jean-Léon Gérôme, <i>Moses on Mount Sinai</i>, 1895–1900',
 'readings': [('Torah', 'fa-book', 'Exodus 19:1 – 20:26'), ('Haftarah', 'fa-fire', 'Ezekiel 1:1-28'), ('Gospel', 'fa-cross', 'Acts 2:1-41')],
 'also': 'The Book of Ruth is also read at Shavuot.',
 'meaning': [
  ('p', '<strong>Shavuot means “weeks.”</strong> After seven weeks of counting from Firstfruits, Israel came to Jerusalem on the fiftieth day with two loaves baked from the new wheat. It was one of the three pilgrimage feasts, a day of thanksgiving for the harvest and of joy shared with the poor and the stranger.'),
  ('q', 'leviticus', 23, 16, None, 'Leviticus 23:16'),
  ('p', 'Israel reached Mount Sinai in the third month, and Jewish tradition has long remembered Shavuot as the day the Torah was given. The reading for the day is the scene at the mountain: thunder, fire, a thick cloud and the sound of the shofar growing louder and louder, then the Ten Words.'),
  ('q', 'exodus', 19, 16, None, 'Exodus 19:16'),
  ('p', 'The Book of Ruth is read too. It is set in the season between the barley and wheat harvests and tells of a woman from Moab who took the God of Israel as her own and became the great-grandmother of King David.'),
 ],
 'messiah': [
  ('p', '<strong>The disciples were together in Jerusalem on Shavuot when the promise came.</strong> There was a sound like a rushing wind and tongues like fire, and the Spirit filled them. The same signs as Sinai, fire and a great sound, now came down on people instead of on a mountain.'),
  ('q', 'acts', 2, 1, 4, 'Acts 2:1–4'),
  ('p', 'The prophets had promised this day. God would write His Torah on hearts, not only on stone, and put His own Spirit within His people so they could walk in His ways. At Sinai the law came in fire; in Jerusalem the fire came to write that law within.'),
  ('q', 'jeremiah', 31, 33, None, 'Jeremiah 31:33'),
  ('box', 'Two loaves', 'Unlike the Passover bread, the two loaves of Shavuot were baked with leaven. Many see in them a picture of the one body Messiah was forming that day: imperfect people, Jews and later the nations, offered together to God. About three thousand people came to faith on that first Shavuot of the new covenant.'),
 ],
 'home': {
  'intro': 'Shavuot is a feast of the word and of the Spirit. These customs help a household keep it.',
  'prep': [
   'Decorate the house or meeting place with green branches and flowers, as many do to remember the harvest.',
   'Plan a festive meal. Many Jewish families eat dairy foods, such as cheesecake, remembering the Torah as milk and honey.',
  ],
  'steps': [
   ('Light the candles', 'At sundown, light the festival candles with the blessing below.'),
   ('Stay up with the Scriptures', 'An old custom is to spend part or all of the night reading. Read Exodus 19 and 20, the Book of Ruth and Acts 2.'),
   ('Thank God for the harvest', 'Give thanks for the year’s provision and bring an offering, as Israel brought the first of the wheat.'),
   ('Pray for the Spirit', 'Ask God to fill you again with His Spirit, and pray for one another.'),
   ('Remember the gleaners', 'As Boaz left grain for Ruth, find a way to share with the poor or a stranger this week.'),
  ],
  'family': 'Read the story of Ruth with the children, or act it out. Let them help decorate with leaves and flowers.',
 },
 'blessings': [CANDLES_YT, SHEHECHEYANU, TORAH],
},
# ---------------------------------------------------------------------------------------- TRUMPETS
{
 'slug': 'trumpets', 'name': 'Feast of Trumpets', 'heb': 'יוֹם תְּרוּעָה', 'translit': 'Yom Teruah · Rosh Hashanah', 'season': 'Autumn', 'order': 5,
 'subtitle': 'The day of the shofar blast: wake up, return to God, and look for the King',
 'desc': 'The Feast of Trumpets (Yom Teruah, Rosh Hashanah): readings, the shofar and the return of Messiah, how to keep it at home, blessings and dates.',
 'blurb': 'The shofar sounds on the first day of the seventh month and opens ten days of repentance.',
 'hebdate': '1 Tishrei', 'calc': {'month': 7, 'day': 1, 'days': 2},
 'greeting': ('שָׁנָה טוֹבָה וּמְתוּקָה', 'Shanah tovah um’tukah', 'A good and sweet year'),
 'img': ('wk-haazinu', 1000, 621, False, 'Women singing and dancing with tambourines'),
 'credit': 'James Tissot, <i>The Songs of Joy</i>, c. 1896–1902',
 'readings': [('Torah', 'fa-book', 'Genesis 21:1 – 22:24'), ('Haftarah', 'fa-fire', '1 Samuel 1:1 – 2:10'), ('Gospel', 'fa-cross', '1 Corinthians 15:50-58')],
 'meaning': [
  ('p', '<strong>On the first day of the seventh month the shofar sounds.</strong> The Torah calls it a day of rest and of loud blasts, and says little more. Jewish tradition made it the start of the new year, Rosh Hashanah, and the opening of ten solemn days that lead to the Day of Atonement.'),
  ('q', 'leviticus', 23, 24, None, 'Leviticus 23:24'),
  ('p', 'The ram’s horn is a wake-up call. It was blown to gather the people, to sound the alarm, to crown a king and to announce the year of release. On this day it calls everyone to remember that God is King and Judge, to look honestly at the past year, and to turn back to Him.'),
  ('p', 'The readings tell of Isaac’s birth, of Abraham taking him up the mountain, and of Hannah praying in the house of God. On the second day, the ram caught in the thicket answers Isaac’s question.'),
  ('q', 'genesis', 22, 8, None, 'Genesis 22:8'),
 ],
 'messiah': [
  ('p', '<strong>The Apostles speak of a shofar still to be heard.</strong> When Messiah returns, a great shofar will sound, the dead in Him will be raised, and the living will be changed in a moment. The feast of the trumpet blast looks forward to that day.'),
  ('q', '1-corinthians', 15, 51, 52, '1 Corinthians 15:51–52'),
  ('p', 'The second day’s reading points the same way. God provided a ram in Isaac’s place on Mount Moriah, the hill where the Temple later stood. Centuries later, near that same place, He gave His own Son. The horn blown on this day is a ram’s horn.'),
  ('q', '1-thessalonians', 4, 16, None, '1 Thessalonians 4:16'),
  ('box', 'Ten days of awe', 'The days from Trumpets to Atonement are a time to make things right: to confess, to forgive, and to go to anyone we have wronged. A common greeting is that you may be written for a good year in the Book of Life.'),
 ],
 'home': {
  'intro': 'The feast is kept for two days in most Jewish communities, even in Israel. Here is how a household can keep it.',
  'prep': [
   'Find a shofar to blow, or a good recording of one to play.',
   'Have apples and honey, and a round loaf of bread for the year that comes round again.',
  ],
  'steps': [
   ('Light the candles', 'At sundown, light the festival candles and say the blessings below.'),
   ('Bless and share', 'Say the blessings over the cup and the bread. Dip apple slices in honey and wish each other a good and sweet year.'),
   ('Hear the shofar', 'In the morning, gather to hear the shofar. The calls are the long tekiah, the three broken shevarim, and the nine short teruah.'),
   ('Cast away your sins', 'In the afternoon, many go to flowing water and throw in small crumbs, praying the words of Micah: “You will hurl all our sins into the depths of the sea.”'),
   ('Begin the ten days', 'Make a list of people to forgive or to ask forgiveness from, and use the days until the Day of Atonement to do it.'),
  ],
  'family': 'Let children try to blow the shofar, and teach them the names of the three calls. Make honey cake together.',
 },
 'blessings': [
  ('Lighting the candles', B + ' ' + KID + ' לְהַדְלִיק נֵר שֶׁל יוֹם הַזִּכָּרוֹן', BT + ' ' + KIDT + ' l’hadlik ner shel Yom HaZikaron.', BE + ' ' + KIDE + ' to kindle the light of the Day of Remembrance.'),
  ('Before hearing the shofar', B + ' ' + KID + ' לִשְׁמֹעַ קוֹל שׁוֹפָר', BT + ' ' + KIDT + ' lishmo’a kol shofar.', BE + ' ' + KIDE + ' to hear the sound of the shofar.'),
  SHEHECHEYANU,
  ('Over the apple dipped in honey', 'יְהִי רָצוֹן מִלְּפָנֶיךָ יְיָ אֱלֹהֵינוּ וֵאלֹהֵי אֲבוֹתֵינוּ שֶׁתְּחַדֵּשׁ עָלֵינוּ שָׁנָה טוֹבָה וּמְתוּקָה', 'Y’hi ratzon mil’fanekha, Adonai Eloheinu v’Elohei avoteinu, she’t’chadesh aleinu shanah tovah um’tukah.', 'May it be Your will, LORD our God and God of our fathers, to renew for us a good and sweet year.')],
},
# ---------------------------------------------------------------------------------------- ATONEMENT
{
 'slug': 'atonement', 'name': 'Day of Atonement', 'heb': 'יוֹם הַכִּפּוּרִים', 'translit': 'Yom Kippur', 'season': 'Autumn', 'order': 6,
 'subtitle': 'The holiest day of the year, and the High Priest who entered once for all',
 'desc': 'The Day of Atonement (Yom Kippur): readings, the high priest and Yeshua in Hebrews 9, how to keep the fast at home, Hebrew blessings and the next dates.',
 'blurb': 'A day of fasting and confession. The high priest entered the Most Holy Place once a year.',
 'hebdate': '10 Tishrei', 'calc': {'month': 7, 'day': 10, 'days': 1},
 'greeting': ('גְּמַר חֲתִימָה טוֹבָה', 'G’mar chatimah tovah', 'May you be sealed for good'),
 'img': ('wk-acharei-mot-kedoshim', 1600, 982, True, 'The scapegoat in the wilderness by the Dead Sea'),
 'credit': 'William Holman Hunt, <i>The Scapegoat</i>, 1854–56',
 'readings': [('Torah', 'fa-book', 'Leviticus 16:1-34'), ('Haftarah', 'fa-fire', 'Isaiah 57:14 – 58:14'), ('Gospel', 'fa-cross', 'Hebrews 9:11-28')],
 'also': 'The Book of Jonah is read in the afternoon.',
 'meaning': [
  ('p', '<strong>Once a year, on the tenth day of the seventh month, the high priest went where no one else could go.</strong> Dressed in plain white linen, he carried the blood of the sin offering into the Most Holy Place and sprinkled it before the ark. Then he laid his hands on a second goat, confessed over it all the sins of Israel, and sent it away into the wilderness.'),
  ('q', 'leviticus', 16, 30, None, 'Leviticus 16:30'),
  ('p', 'The people did their part by “afflicting their souls”: fasting, setting aside comforts, and turning to God in repentance. It is the only fast day commanded in the Torah, and Jews around the world still keep it with prayer from evening to evening.'),
  ('p', 'Isaiah’s words are read so that no one mistakes going hungry for holiness. The fast God wants loosens chains, feeds the hungry and shelters the poor.'),
  ('q', 'isaiah', 58, 6, None, 'Isaiah 58:6'),
 ],
 'messiah': [
  ('p', '<strong>The letter to the Hebrews reads Yom Kippur as a picture of what Yeshua did.</strong> The high priest entered an earthly sanctuary every year with the blood of animals. Messiah entered the heavenly sanctuary once, with His own blood, and obtained an eternal redemption.'),
  ('q', 'hebrews', 9, 11, 12, 'Hebrews 9:11–12'),
  ('p', 'The goat that carried Israel’s sins far away echoes the Servant of whom Isaiah wrote: “The LORD visited upon him the guilt of all of us.” And the story of Jonah, read in the afternoon, is the sign Yeshua gave of His death and resurrection: three days and three nights, and then life.'),
  ('q', 'hebrews', 9, 28, None, 'Hebrews 9:28'),
  ('box', 'A day to pray for Israel', 'Many Messianic believers keep this day as a fast of identification with the Jewish people, praying for the day Paul longed for when “all Israel will be saved” (Romans 11:26).'),
 ],
 'home': {
  'intro': 'The day runs from sundown to nightfall the next day, about 25 hours. Keep it as your health allows.',
  'prep': [
   'Eat a good meal before sundown, and drink plenty of water during the day before.',
   'If you are sick, pregnant or nursing, have a medical condition, or take regular medicine, do not go without food or water. Children should not fast. Keep the day through prayer and Scripture instead.',
  ],
  'steps': [
   ('Light the candles', 'Before sundown, after the last meal, light the candles with the blessing below.'),
   ('Begin the fast', 'Set aside food and drink, and other comforts if you wish. Many wear white as a sign of cleansing.'),
   ('Confess and forgive', 'Pray through Psalm 51. Ask forgiveness from anyone you have wronged, and forgive those who have wronged you.'),
   ('Read the day’s Scriptures', 'Read Leviticus 16, Isaiah 58, Hebrews 9 and 10, and the Book of Jonah.'),
   ('End with the shofar', 'At nightfall the fast ends with one long blast of the shofar. Break the fast together with a light meal.'),
  ],
  'family': 'Children can give up a treat for the day instead of fasting, and read the story of Jonah with you.',
 },
 'blessings': [
  ('Lighting the candles', B + ' ' + KID + ' לְהַדְלִיק נֵר שֶׁל יוֹם הַכִּפּוּרִים', BT + ' ' + KIDT + ' l’hadlik ner shel Yom HaKippurim.', BE + ' ' + KIDE + ' to kindle the light of the Day of Atonement.'),
  SHEHECHEYANU,
  ('A prayer of forgiveness from Micah 7:18', 'מִי אֵל כָּמוֹךָ נֹשֵׂא עָוֹן וְעֹבֵר עַל פֶּשַׁע', 'Mi El kamokha, nose avon v’over al pesha.', 'Who is a God like You, forgiving iniquity and remitting transgression?')],
},
# ---------------------------------------------------------------------------------------- TABERNACLES
{
 'slug': 'tabernacles', 'name': 'Feast of Tabernacles', 'heb': 'סֻכּוֹת', 'translit': 'Sukkot', 'season': 'Autumn', 'order': 7,
 'subtitle': 'Seven days in booths: God dwelling with His people, and living water for the thirsty',
 'desc': 'The Feast of Tabernacles (Sukkot): readings, how Yeshua fulfilled it in John 7 and John 1, how to build a sukkah at home, Hebrew blessings and dates.',
 'blurb': 'Seven days of joy in booths, remembering the wilderness. Yeshua cried out, “Come to me and drink.”',
 'hebdate': '15–21 Tishrei', 'calc': {'month': 7, 'day': 15, 'days': 7},
 'greeting': ('חַג שָׂמֵחַ', 'Chag sameach', 'A joyful feast'),
 'img': ('wk-reeh', 1000, 626, False, 'Worshippers with lulav and etrog at Sukkot'),
 'credit': 'Leopold Pilichowski, <i>Sukkot in the Synagogue</i>, 1894–95',
 'readings': [('Torah', 'fa-book', 'Leviticus 22:26 – 23:44'), ('Haftarah', 'fa-fire', 'Zechariah 14:1-21'), ('Gospel', 'fa-cross', 'John 7:1-39')],
 'also': 'The Book of Ecclesiastes is also read during the week.',
 'meaning': [
  ('p', '<strong>Five days after the Day of Atonement comes the most joyful week of the year.</strong> For seven days Israel lives in sukkot, simple booths roofed with branches, to remember the forty years when God led them through the wilderness and they lived in tents.'),
  ('q', 'leviticus', 23, 43, None, 'Leviticus 23:43'),
  ('p', 'Sukkot is also the feast of the final harvest, when the grapes and olives are gathered in. Israel was told to take four kinds of plants, the fruit of a goodly tree, palm branches, myrtle and willow, and rejoice before the LORD. The Torah makes room for everyone at the celebration.'),
  ('q', 'deuteronomy', 16, 14, None, 'Deuteronomy 16:14'),
  ('p', 'In the Temple, the week was lit by great lamps and marked each morning by water drawn from the Pool of Siloam and poured out at the altar with prayers for rain. Zechariah saw a day when all the nations would come up to Jerusalem to keep this feast.'),
  ('q', 'zechariah', 14, 16, None, 'Zechariah 14:16'),
 ],
 'messiah': [
  ('p', '<strong>John’s Gospel sets one of Yeshua’s greatest sayings at this feast.</strong> On the last and greatest day, as the water was being poured out at the altar, He stood up and called out to the crowds.'),
  ('q', 'john', 7, 37, 38, 'John 7:37–38'),
  ('p', 'Soon after, with the great lamps of the Temple courts in view, He said, “I am the light of the world” (John 8:12). And John begins his Gospel with the word of the feast itself: the Word became flesh and pitched His tent among us.'),
  ('q', 'john', 1, 14, None, 'John 1:14'),
  ('p', 'Sukkot also looks ahead to the end of the story, when God will dwell with His people forever and the nations will worship the King in Jerusalem.'),
  ('q', 'revelation', 21, 3, None, 'Revelation 21:3'),
 ],
 'home': {
  'intro': 'Sukkot is meant to be enjoyed. Here is how to keep it at home or with your congregation.',
  'prep': [
   'Build a sukkah in a yard, on a roof or a balcony: at least three sides, and a roof of palm fronds or other branches with gaps to see the sky.',
   'Gather the four kinds if you can: a palm branch (lulav), myrtle, willow and a citron (etrog). Where these are hard to find, a palm branch and local fruit keep the spirit of it.',
  ],
  'steps': [
   ('Light the candles', 'At sundown on the first evening, light the festival candles with the blessings below.'),
   ('Eat in the sukkah', 'Share meals in the booth through the week. Say the blessing for dwelling in the sukkah when you eat there.'),
   ('Wave the lulav', 'Hold the four kinds together, say the blessing, and wave them towards the four directions, up and down: God is Lord over all.'),
   ('Welcome guests', 'Invite neighbours, widows, the lonely and new believers. Hospitality is at the heart of the feast.'),
   ('Read and rejoice', 'Read Ecclesiastes, Zechariah 14 and John 7 and 8. Sing, dance and give thanks for the year’s harvest.'),
  ],
  'family': 'Let the children decorate the sukkah with fruit, palm leaves and their own drawings, and sleep in it for a night if you can.',
 },
 'blessings': [CANDLES_YT, SHEHECHEYANU,
  ('In the sukkah', B + ' ' + KID + ' לֵישֵׁב בַּסֻּכָּה', BT + ' ' + KIDT + ' leishev basukkah.', BE + ' ' + KIDE + ' to dwell in the sukkah.'),
  ('Over the lulav', B + ' ' + KID + ' עַל נְטִילַת לוּלָב', BT + ' ' + KIDT + ' al n’tilat lulav.', BE + ' ' + KIDE + ' to take up the lulav.')],
},
# ---------------------------------------------------------------------------------------- SHEMINI ATZERET
{
 'slug': 'shemini-atzeret', 'name': 'The Eighth Day', 'heb': 'שְׁמִינִי עֲצֶרֶת', 'translit': 'Shemini Atzeret · Simchat Torah', 'season': 'Autumn', 'order': 8,
 'subtitle': 'One more day with God, and the joy of beginning His word again',
 'desc': 'Shemini Atzeret and Simchat Torah, the eighth day after Sukkot: readings, how it points to the Word made flesh, how to keep it, blessings and dates.',
 'blurb': 'The closing gathering after Sukkot, and the joy of ending the Torah and starting it again.',
 'hebdate': '22 Tishrei (and 23 Tishrei outside Israel)', 'calc': {'month': 7, 'day': 22, 'days': 2},
 'greeting': ('חַג שָׂמֵחַ', 'Chag sameach', 'A joyful feast'),
 'img': ('wk-vezot-habracha', 1600, 1013, True, 'Moses giving his last words to Israel'),
 'credit': 'Luca Signorelli, <i>Testament and Death of Moses</i>, 1481–82',
 'readings': [('Torah', 'fa-book', 'Deuteronomy 33:1 – 34:12'), ('Haftarah', 'fa-fire', '1 Kings 8:54-66'), ('Gospel', 'fa-cross', 'John 1:1-18')],
 'also': 'Genesis 1:1 – 2:3 is read straight after the last verses of Deuteronomy.',
 'meaning': [
  ('p', '<strong>When the seven days of Sukkot are over, the Torah adds one more.</strong> The eighth day is a separate sacred gathering, an atzeret, a day of holding back before everyone goes home. The rabbis pictured a king who has hosted his children for a week and says, “Stay with me one more day.”'),
  ('q', 'leviticus', 23, 36, None, 'Leviticus 23:36'),
  ('p', 'In the land of Israel the rainy season is about to begin, so prayers for rain are added on this day. Outside Israel it is kept over two days, and the second has become Simchat Torah, “the joy of the Torah.” The last portion of Deuteronomy is read, and then, without a pause, the first chapter of Genesis. The scrolls are carried around the synagogue with singing and dancing.'),
  ('q', 'deuteronomy', 34, 10, None, 'Deuteronomy 34:10'),
 ],
 'messiah': [
  ('p', '<strong>The Torah ends and begins again with “In the beginning.”</strong> John chose the same words to open his Gospel, and named the One through whom all things were made.'),
  ('q', 'john', 1, 1, None, 'John 1:1'),
  ('p', 'Moses was the greatest of the prophets, and the Torah closes by saying no one like him had arisen. Moses himself had promised that God would raise up a prophet like him, and John tells us that the law came through Moses while grace and truth came through Yeshua the Messiah (John 1:17).'),
  ('p', 'The eighth day also points beyond the cycle of seven. After the week of creation and the long story of the feasts comes a day with no end, when God will make all things new.'),
  ('q', 'genesis', 1, 1, None, 'Genesis 1:1'),
 ],
 'home': {
  'intro': 'These are days of quiet closeness and loud joy. Here is how to keep them.',
  'prep': [
   'Plan a festive meal for the first evening, and a celebration with music for Simchat Torah.',
   'If you have no Torah scroll, a large Bible works well for the procession.',
  ],
  'steps': [
   ('Light the candles', 'At sundown, light the festival candles with the blessing below.'),
   ('Linger with God', 'Use the eighth day for unhurried prayer and thanksgiving for the whole season of feasts.'),
   ('Pray for rain', 'Pray for rain and good harvests, in Israel and in your own land.'),
   ('Finish and begin', 'On Simchat Torah, read the last chapter of Deuteronomy aloud, then Genesis 1, then John 1.'),
   ('Dance with the word', 'Carry the Bible around the room seven times with songs, and let everyone have a turn holding it.'),
  ],
  'family': 'Give children flags or ribbons to wave in the procession, and a sweet treat for “the sweetness of God’s word” (Psalm 119:103).',
 },
 'blessings': [CANDLES_YT, SHEHECHEYANU, TORAH,
  ('Praise for the Torah’s Giver', B + ' אֲשֶׁר בָּחַר בָּנוּ מִכָּל הָעַמִּים וְנָתַן לָנוּ אֶת תּוֹרָתוֹ', BT + ' asher bachar banu mikol ha’amim v’natan lanu et Torato.', BE + ' who chose us from all peoples and gave us His Torah.')],
},
# ---------------------------------------------------------------------------------------- HANUKKAH
{
 'slug': 'hanukkah', 'name': 'Hanukkah', 'heb': 'חֲנֻכָּה', 'translit': 'Feast of Dedication', 'season': 'Winter', 'order': 9,
 'subtitle': 'Eight nights of light: a Temple rededicated, and the Light of the world in its courts',
 'desc': 'Hanukkah, the Feast of Dedication: readings, Yeshua at the feast in John 10, how to light the hanukkiah at home, Hebrew blessings and the next dates.',
 'blurb': 'Eight nights of lights for the Temple rededicated. Yeshua walked in its courts at this feast.',
 'hebdate': '25 Kislev to 2 or 3 Tevet', 'calc': {'month': 9, 'day': 25, 'days': 8, 'hanukkah': True},
 'greeting': ('חַג אוּרִים שָׂמֵחַ', 'Chag urim sameach', 'A joyful festival of lights'),
 'img': ('wk-tzav', 1395, 813, True, 'Ancient synagogue wall painting of the tabernacle and its lampstand'),
 'credit': 'Dura-Europos Synagogue, <i>The Consecration of the Tabernacle</i>, 3rd century',
 'readings': [('Torah', 'fa-book', 'Numbers 7:1 – 8:4'), ('Haftarah', 'fa-fire', 'Zechariah 2:10 – 4:7'), ('Gospel', 'fa-cross', 'John 10:22-39')],
 'meaning': [
  ('p', '<strong>Hanukkah means “dedication.”</strong> About 167 years before Yeshua, the Greek king Antiochus IV tried to stamp out the faith of Israel. He banned circumcision, Sabbath and the Torah, and set up an idol in the Temple in Jerusalem. A priest named Mattathias and his sons, led by Judah the Maccabee, refused to bow.'),
  ('p', 'Against all odds they drove out the occupying army, cleansed the Temple and rededicated the altar on the twenty-fifth of Kislev, 164 BC. They kept eight days of celebration, and Jewish tradition remembers a small jar of oil for the lampstand that lasted all eight days. The story is told in 1 Maccabees, and Daniel had seen it coming.'),
  ('q', 'daniel', 11, 32, None, 'Daniel 11:32'),
  ('p', 'The Torah reading recalls the gifts brought when the Tabernacle was first dedicated, and the prophet Zechariah sees a golden lampstand fed with oil: “Not by might, nor by power, but by My spirit.”'),
  ('q', 'zechariah', 4, 6, None, 'Zechariah 4:6'),
 ],
 'messiah': [
  ('p', '<strong>The New Testament records Yeshua in the Temple at this feast.</strong> It was winter, and He was walking in Solomon’s porch when the crowd pressed Him to say plainly whether He was the Messiah.'),
  ('q', 'john', 10, 22, 23, 'John 10:22–23'),
  ('p', 'At the feast of the Temple’s dedication, Yeshua spoke of Himself as the one “whom the Father sanctified and sent into the world” (John 10:36), set apart as the true dwelling place of God. Some weeks before, at Sukkot, He had said:'),
  ('q', 'john', 8, 12, None, 'John 8:12'),
  ('box', 'The servant candle', 'The hanukkiah has nine branches. One stands apart, the shamash or servant, and lights all the others. Many Messianic believers see in it Yeshua, who came not to be served but to serve, and who gives His light to all who follow Him.'),
 ],
 'home': {
  'intro': 'Hanukkah is kept at home, around the lights. Here is how to light the hanukkiah.',
  'prep': [
   'Get a hanukkiah, a lampstand with eight branches and one servant branch, and 44 small candles, or use oil and wicks.',
   'Place it in a window or near the door, where people passing by can see the light.',
  ],
  'steps': [
   ('Light the servant candle', 'Each evening at nightfall, light the shamash first and use it to light the others.'),
   ('Add one light each night', 'On the first night light one candle, on the second two, until all eight burn on the last night. Set candles from right to left, and light the newest one first.'),
   ('Say the blessings', 'Say the blessings below while the lights are being lit. On the first night add the blessing for the season.'),
   ('Read and sing', 'Read John 10:22-39 and the story of the Maccabees, and sing songs of thanks.'),
   ('Share the light', 'Eat foods fried in oil, such as puff-puff or doughnuts, give gifts, and spend time with family and neighbours.'),
  ],
  'family': 'Let a different child light the servant candle each night. Play the dreidel game; its letters stand for “A great miracle happened there.”',
 },
 'blessings': [
  ('Lighting the Hanukkah lights', B + ' ' + KID + ' לְהַדְלִיק נֵר חֲנֻכָּה', BT + ' ' + KIDT + ' l’hadlik ner Hanukkah.', BE + ' ' + KIDE + ' to kindle the Hanukkah light.'),
  NISSIM, SHEHECHEYANU,
  ('A Messianic blessing many add', B + ' אֲשֶׁר נָתַן לָנוּ אֶת יֵשׁוּעַ הַמָּשִׁיחַ אוֹר הָעוֹלָם', BT + ' asher natan lanu et Yeshua HaMashiach, or ha’olam.', BE + ' who has given us Yeshua the Messiah, the light of the world.')],
},
# ---------------------------------------------------------------------------------------- PURIM
{
 'slug': 'purim', 'name': 'Purim', 'heb': 'פּוּרִים', 'translit': 'Feast of Lots', 'season': 'Winter', 'order': 10,
 'subtitle': 'The hidden hand of God, a queen who spoke up, and sorrow turned to joy',
 'desc': 'Purim, the Feast of Lots from the Book of Esther: readings, its meaning for Messianic believers, how to keep it at home, Hebrew blessings and the next dates.',
 'blurb': 'Esther’s courage and God’s hidden hand saved the Jewish people. A day of joy and gifts to the poor.',
 'hebdate': '14 Adar (Adar II in a leap year)', 'calc': {'month': 'adar', 'day': 14, 'days': 1},
 'greeting': ('פּוּרִים שָׂמֵחַ', 'Purim sameach', 'A joyful Purim'),
 'img': ('feast-purim', 1600, 1118, True, 'Mordecai in royal robes on the king’s horse, led through the city by Haman'),
 'credit': 'Pieter Lastman, <i>The Triumph of Mordecai</i>, 1624',
 'readings': [('Torah', 'fa-book', 'Exodus 17:8-16'), ('Megillah', 'fa-scroll', 'Esther 1:1 – 10:3'), ('Gospel', 'fa-cross', 'Romans 11:25-32')],
 'meaning': [
  ('p', '<strong>Purim celebrates a rescue that happened in Persia, far from the Promised Land.</strong> Haman, the king’s chief minister, cast lots, purim, to pick a day to destroy every Jew in the empire. The king signed the decree. Mordecai, a Jew at the palace gate, sent word to his young cousin Esther, who had become queen without telling anyone who her people were.'),
  ('q', 'esther', 4, 14, None, 'Esther 4:14'),
  ('p', 'Esther fasted with her people for three days and went in to the king uninvited, at the risk of her life. Step by step the plot was turned upside down: Haman fell, Mordecai was honoured, and the Jews were allowed to defend themselves. The day meant for their destruction became a day of victory.'),
  ('q', 'esther', 9, 22, None, 'Esther 9:22'),
  ('p', 'God’s name is never mentioned in the Book of Esther, yet His hand is on every page: a sleepless king, a chronicle read at the right moment, a queen in the right place. Purim teaches us to trust Him when He seems hidden.'),
 ],
 'messiah': [
  ('p', '<strong>Esther risked her life to stand between her people and death.</strong> She is a picture of the greater intercessor. Yeshua did not only risk His life but gave it, and now He lives to plead for His people before the King.'),
  ('q', 'hebrews', 7, 25, None, 'Hebrews 7:25'),
  ('p', 'Purim is also a reminder that God keeps His promises to Israel. Empires have tried again and again to wipe out the Jewish people, and they are still here. Paul, a Benjaminite like Mordecai, insisted that God had not rejected His people.'),
  ('q', 'romans', 11, 29, None, 'Romans 11:29'),
  ('box', 'For such a time as this', 'Mordecai’s question is still asked of believers who live in hard places. Purim is a good day to pray for persecuted Christians and for the Jewish people, and to ask where God has placed you to speak up.'),
 ],
 'home': {
  'intro': 'Purim is the most light-hearted day of the year. Four customs come straight from the Book of Esther.',
  'prep': [
   'Many keep the Fast of Esther on the day before Purim, remembering her three-day fast.',
   'Prepare small parcels of food to send to friends, and an offering for people in need.',
  ],
  'steps': [
   ('Hear the whole story', 'In the evening, read the Book of Esther aloud from start to finish. Everyone makes noise to drown out Haman’s name.'),
   ('Send gifts of food', 'Send at least two kinds of ready-to-eat food to at least one friend.'),
   ('Give to the poor', 'Give money or food to at least two people in need. This matters more than the parties.'),
   ('Share a festive meal', 'Hold a joyful meal in the afternoon with family and friends.'),
   ('Pray for the persecuted', 'Pray for believers and Jewish communities who face hatred today.'),
  ],
  'family': 'Children often dress up as characters from the story and act it out. Give them rattles or pots to bang whenever Haman’s name is read.',
 },
 'blessings': [
  ('Before reading the scroll of Esther', B + ' ' + KID + ' עַל מִקְרָא מְגִלָּה', BT + ' ' + KIDT + ' al mikra megillah.', BE + ' ' + KIDE + ' to read the scroll.'),
  NISSIM, SHEHECHEYANU],
},
]
