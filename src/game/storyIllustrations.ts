export interface StoryIllustrationSpec {
  kind: 'image';
  imageUrl: string;
  caption: string;
  alt: string;
}

const IMG = (imageUrl: string, caption: string, alt = caption): StoryIllustrationSpec => ({
  kind: 'image',
  imageUrl,
  caption,
  alt,
});

/**
 * Only stories with genuine watercolor raster illustrations are mapped here.
 * Stories without watercolor artwork omit the illustration slot (returning null)
 * rather than rendering clashing vector graphics.
 */
export const STORY_ILLUSTRATIONS: Record<string, StoryIllustrationSpec> = {
  // 001–016 Зайчик
  '001_bunny_to_bear_guest': IMG('/src/assets/images/stories/001_carrot_pie_tea.jpg', 'Рум’яний морквяний пиріг до чаю'),
  '002_bunny_to_fox_guest': IMG('/src/assets/images/stories/002_traffic_light.jpg', 'Три вогники світлофора та біла «зебра» на переході'),
  '003_bunny_to_hedgehog_guest': IMG('/src/assets/images/stories/003_morning_stretch.jpg', 'Відчинене віконце, килимок і ранкова розминка дарують бадьорість на цілий день'),
  '004_bunny_to_squirrel_guest': IMG('/src/assets/images/stories/004_stream_practice.jpg', 'Маленькі сходинки тренувань ведуть до впевненого стрибка через широкий струмок'),
  '005_bunny_to_owl_guest': IMG('/src/assets/images/stories/005_forest_echo.jpg', 'Звукові хвильки летять крізь долину й відлунюють від високої скелі'),
  '006_bunny_to_mouse_guest': IMG('/src/assets/images/items/carrot.jpg', 'Соковита морквина для веселого спільного частування'),
  '007_bunny_to_badger_guest': IMG('/src/assets/images/stories/007_helmet_safety.jpg', 'Шолом, наколінники й самокат бережуть швидкого їздця'),
  '008_bunny_to_deer_guest': IMG('/src/assets/images/stories/008_pocket_flashlight_bush.jpg', 'Кишеньковий ліхтарик розганяє страхи в темряві'),
  '009_bunny_to_bear_host': IMG('/src/assets/images/stories/009_board_game.jpg', 'У чесній настільній грі головна перемога — повага та радість разом із другом'),
  '010_bunny_to_fox_host': IMG('/src/assets/images/items/cabbage.jpg', 'Свіжі різнобарвні овочі — джерело вітамінів'),
  '011_bunny_to_hedgehog_host': IMG('/src/assets/images/stories/011_winter_prep.jpg', 'Затишні нірки та комори з горішками й листям готуються до зими'),
  '012_bunny_to_squirrel_host': IMG('/src/assets/images/stories/012_water_pitcher_spring.jpg', 'Глечик чистої джерельної води чекає на того, хто доведе справу до кінця'),
  '013_bunny_to_owl_host': IMG('/src/assets/images/stories/013_calm_voice.jpg', 'Затишна кімната й тиха дружня розмова бережуть чутливі вушка'),
  '014_bunny_to_mouse_host': IMG('/src/assets/images/stories/014_bedtime_pillow.jpg', 'Затишне ліжечко, тепла ковдра й тихий нічник дарують солодкий сон'),
  '015_bunny_to_badger_host': IMG('/src/assets/images/stories/015_mail_post.jpg', 'Дерев’яна поштова скринька, сумка листоноші та запечатані листи'),
  '016_bunny_to_deer_host': IMG('/src/assets/images/stories/016_mended_flowerpot.jpg', 'Дбайливо склеєний горщик і усміхнена квітка після чесного зізнання'),

  // 017–032 Ведмедик
  '017_bear_to_bunny_guest': IMG('/src/assets/images/items/honey.jpg', 'Ароматний лісовий медок із бджолиного вулика'),
  '018_bear_to_fox_guest': IMG('/src/assets/images/stories/018_kind_well_sunbreak.jpg', 'Теплі промені розтоплюють сірі хмари над лісовою криницею після доброго слова'),
  '019_bear_to_hedgehog_guest': IMG('/src/assets/images/stories/019_four_seasons.jpg', 'Чотири пори року кружляють у гармонійному колі на одному дереві'),
  '020_bear_to_squirrel_guest': IMG('/src/assets/images/stories/020_essential_basket.jpg', 'Кошик найпотрібнішого: теплий плед, липовий цвіт, журавлина й улюблена книжка'),
  '021_bear_to_owl_guest': IMG('/src/assets/images/stories/021_star_ladle.jpg', 'Сім зірочок зоряного ківшика вказують шлях до яскравої Полярної зірки'),
  '022_bear_to_mouse_guest': IMG('/src/assets/images/stories/022_cleared_log_spring.jpg', 'Велика сила з добрим серцем відкочує важку колоду й відкриває шлях до джерела'),
  '023_bear_to_badger_guest': IMG('/src/assets/images/alphabet/ch_1.jpg', 'Гарячий чайник і плита потребують обережності'),
  '024_bear_to_deer_guest': IMG('/src/assets/images/stories/024_calm_breath_blocks.jpg', 'Глибокий спокійний видих повертає мир, ясність думок і міцну башту з кубиків'),
  '025_bear_to_bunny_host': IMG('/src/assets/images/stories/025_spring_water.jpg', 'Прозора джерельна вода дарує життєву силу кожній рослині й людині'),
  '026_bear_to_fox_host': IMG('/src/assets/images/stories/026_warm_hospitality_table.jpg', 'Затишне чаювання з пиріжками, медом і щирою увагою до друга'),
  '027_bear_to_hedgehog_host': IMG('/src/assets/images/stories/027_hearth_fire.jpg', 'Тепле вогнище в печі дарує затишок у холодну пору'),
  '028_bear_to_squirrel_host': IMG('/src/assets/images/stories/028_toothbrush_morning_smile.jpg', 'Зубна щітка береже посмішку після солодкого'),
  '029_bear_to_owl_host': IMG('/src/assets/images/stories/029_mossy_oak_compass.jpg', 'Зелений мох на тіньовому боці дуба й теплий мурашник підказують шлях у тумані'),
  '030_bear_to_mouse_host': IMG('/src/assets/images/stories/030_autumn_leaf_sack.jpg', 'Мішок золотого листя на ґанку та щире «дякую» зігрівають сильніше за плед'),
  '031_bear_to_badger_host': IMG('/src/assets/images/alphabet/r_2.jpg', 'Срібляста рибка дихає зябрами просто у воді'),
  '032_bear_to_deer_host': IMG('/src/assets/images/stories/032_bear_den.jpg', 'Під сніговою ковдрою в теплому барлозі ведмедик спить до весни'),

  // 033–048 Лисичка
  '033_fox_to_bunny_guest': IMG('/src/assets/images/stories/033_pinecone_fern_star.jpg', 'У промінні сонця соснова шишка засяяла мов зірка — завжди варто перевіряти чутки'),
  '034_fox_to_bear_guest': IMG('/src/assets/images/stories/034_poppy_bagel_bakery.jpg', 'Щире «будь ласка» і «дякую» відчиняють серце краще за будь-яку хитрість'),
  '035_fox_to_hedgehog_guest': IMG('/src/assets/images/items/scarf.jpg', 'Охайний шарфик і доглянутий одяг прикрашають мандрівника'),
  '036_fox_to_squirrel_guest': IMG('/src/assets/images/stories/036_screen_rest.jpg', 'Ввечері планшет спокійно відпочиває на столі поруч із книжками перед сном'),
  '037_fox_to_owl_guest': IMG('/src/assets/images/stories/037_world_greetings_globe.jpg', 'Кожна нова мова відкриває двері до далеких країн, книжок і теплих привітань'),
  '038_fox_to_mouse_guest': IMG('/src/assets/images/stories/038_warm_dumplings_table.jpg', 'Щире «вибач» лікує образу й допомагає разом зліпити найтепліші вареники'),
  '039_fox_to_badger_guest': IMG('/src/assets/images/alphabet/f_1.jpg', 'Палітра трьох основних фарб народжує всі відтінки веселки'),
  '040_fox_to_deer_guest': IMG('/src/assets/images/stories/040_safety_circle_park.jpg', 'Власне коло безпеки важливіше за будь-яку привабливу коробку від незнайомців'),
  '041_fox_to_bunny_host': IMG('/src/assets/images/stories/041_safe_internet_tablet.jpg', 'Спокійне знайомство з мережею поруч із книжками береже допитливого читача'),
  '042_fox_to_bear_host': IMG('/src/assets/images/items/berry.jpg', 'Смачні садові ягоди їдять лише з дозволу дорослих'),
  '043_fox_to_hedgehog_host': IMG('/src/assets/images/alphabet/kh_1.jpg', 'Запашний хліб — результат довгої праці від зернинки'),
  '044_fox_to_squirrel_host': IMG('/src/assets/images/stories/044_strawberry_share_stump.jpg', 'Дванадцять суниць чесно поділені по колу — по три ягідки на кожному блюдці'),
  '045_fox_to_owl_host': IMG('/src/assets/images/stories/045_reading_lamp.jpg', 'Яскрава настільна лампа ліворуч береже зір під час читання й малювання'),
  '046_fox_to_mouse_host': IMG('/src/assets/images/stories/046_listening_bridge_stream.jpg', 'Ввічлива розмова схожа на гру в м’яч: спокійно слухаєш друга й чуєш його ідею'),
  '047_fox_to_badger_host': IMG('/src/assets/images/stories/047_history_writing.jpg', 'Історія письма: знаки на камені, глиняна табличка та перо зі згортком'),
  '048_fox_to_deer_host': IMG('/src/assets/images/stories/048_nightingale_wreath.jpg', 'Соловейко на калині й барвистий віночок оспівують красу рідного слова'),

  // 049–064 Їжачок
  '049_hedgehog_to_bunny_guest': IMG('/src/assets/images/stories/049_garden_insects.jpg', 'Сонечко й працьовиті мурашки оберігають зелений сад'),
  '050_hedgehog_to_bear_guest': IMG('/src/assets/images/items/umbrella.jpg', 'Парасолька чи плащик завчасно рятують від несподіваної зливи'),
  '051_hedgehog_to_fox_guest': IMG('/src/assets/images/alphabet/g_1.jpg', 'Грибочки та дерева обмінюються живленням під землею'),
  '052_hedgehog_to_squirrel_guest': IMG('/src/assets/images/stories/052_oak_sprout_can.jpg', 'Щоденний полив і турбота перетворюють маленький паросток на міцний дубок'),
  '053_hedgehog_to_owl_guest': IMG('/src/assets/images/stories/053_green_pencil_notebook.jpg', 'Зелений олівець спокійно перетворює помилки на корисні підказки'),
  '054_hedgehog_to_mouse_guest': IMG('/src/assets/images/stories/054_soap_bubbles.jpg', 'Мильна пінка з чистою водою легко змиває пил і невидимих мікробів'),
  '055_hedgehog_to_badger_guest': IMG('/src/assets/images/stories/055_seed_sprout.jpg', 'Зернятко пускає корінчик углиб землі, а паросток тягнеться до сонця'),
  '056_hedgehog_to_deer_guest': IMG('/src/assets/images/stories/056_sorting_forest.jpg', 'Чиста лісова галявина й окремі контейнери для паперу, скла та металу'),
  '057_hedgehog_to_bunny_host': IMG('/src/assets/images/stories/057_first_aid.jpg', 'Чиста вода, м’який рушничок і кольорові пластирі для швидкої допомоги при подряпині'),
  '058_hedgehog_to_bear_host': IMG('/src/assets/images/items/apple.jpg', 'Стиглі яблучка наповнюють комору одне за одним'),
  '059_hedgehog_to_fox_host': IMG('/src/assets/images/stories/059_morning_dew.jpg', 'Срібляста ранкова роса на листочках і павутинці віщує сонячний день'),
  '060_hedgehog_to_squirrel_host': IMG('/src/assets/images/stories/060_earthworms_soil.jpg', 'Дощові черв’ячки розпушують ґрунт і живлять коріння лісових дерев'),
  '061_hedgehog_to_owl_host': IMG('/src/assets/images/stories/061_farm_and_forest.jpg', 'Свійські тварини живуть на затишному подвір’ї біля хліва, а дикі — вільно в лісі'),
  '062_hedgehog_to_mouse_host': IMG('/src/assets/images/items/apple.jpg', 'Бережливе ставлення до їжі поважає працю землі'),
  '063_hedgehog_to_badger_host': IMG('/src/assets/images/alphabet/ch_2.jpg', 'Черепаха з міцним панцирем — надійний природний захист'),
  '064_hedgehog_to_deer_host': IMG('/src/assets/images/stories/064_bird_feeder.jpg', 'Зимова годівничка із зернятками й горобиною для синички та снігура'),

  // 065–080 Білочка
  '065_squirrel_to_bunny_guest': IMG('/src/assets/images/items/hazelnut.jpg', 'Коли кожен горішок має свою поличку — усе знайдеш одразу'),
  '066_squirrel_to_bear_guest': IMG('/src/assets/images/stories/066_kitchen_math.jpg', 'Терези, мірні ложки й рівні ряди печива перетворюють кухню на веселу лічбу'),
  '067_squirrel_to_fox_guest': IMG('/src/assets/images/stories/067_pinecone_garland_oak.jpg', 'Старанно сплетена гірлянда з шишок тримається міцно'),
  '068_squirrel_to_hedgehog_guest': IMG('/src/assets/images/alphabet/ya_2.jpg', 'Хвойні голочки залишаються зеленими навіть узимку'),
  '069_squirrel_to_owl_guest': IMG('/src/assets/images/stories/069_three_wooden_tokens.jpg', 'Три ранкові фішки виконаних справ відкривають цілий день для спокійної гри'),
  '070_squirrel_to_mouse_guest': IMG('/src/assets/images/stories/070_saving_bank.jpg', 'Горішкова скарбничка допомагає терпляче зібрати монетки на омріяні фарби'),
  '071_squirrel_to_badger_guest': IMG('/src/assets/images/stories/071_butterfly_cycle.jpg', 'Від гусені й кокона-лялечки — до яскравого метелика'),
  '072_squirrel_to_deer_guest': IMG('/src/assets/images/stories/072_living_oak_branch_hop.jpg', 'Впевнений перший стрибок починається з найнижчої надійної гілочки до м’якого пенька'),
  '073_squirrel_to_bunny_host': IMG('/src/assets/images/stories/073_oak_leaf_symmetry_1797930432044.jpg', 'Природна симетрія: дубовий листок, сніжинка й крильця метелика'),
  '074_squirrel_to_bear_host': IMG('/src/assets/images/stories/074_many_talents_table.jpg', 'Фарби, сопілка, кубики й щедрий кошик — кожен має свій особливий хист'),
  '075_squirrel_to_fox_host': IMG('/src/assets/images/items/nut.jpg', 'Природні матеріали перетворюються на казковий театр'),
  '076_squirrel_to_hedgehog_host': IMG('/src/assets/images/stories/076_woodpecker_oak.jpg', 'Строкатий дятел дбає про кору дуба й будує затишні дупла'),
  '077_squirrel_to_owl_host': IMG('/src/assets/images/stories/077_sundial_clocks.jpg', 'Сонячний, пісочний та кишеньковий годинники рахують хвилини часу'),
  '078_squirrel_to_mouse_host': IMG('/src/assets/images/items/book.jpg', 'Закладка береже улюблену книжку охайною на роки'),
  '079_squirrel_to_badger_host': IMG('/src/assets/images/stories/079_sorting_shelves.jpg', 'Сортування за розміром, кольором і формою перетворює поличку на гру'),
  '080_squirrel_to_deer_host': IMG('/src/assets/images/stories/080_friendship_across_hills.jpg', 'Камінчик-сердечко і листівочка з золотим листочком зігрівають дружбу крізь відстань'),

  // 081–096 Совеня
  '081_owl_to_bunny_guest': IMG('/src/assets/images/stories/081_electric_safety.jpg', 'Справний дріт на сухій тумбочці та захисна заглушка в сусідній розетці'),
  '082_owl_to_bear_guest': IMG('/src/assets/images/stories/082_day_night.jpg', 'Земля обертається: освітлений бік має день, а тіньовий — ніч'),
  '083_owl_to_fox_guest': IMG('/src/assets/images/stories/083_seven_color_rainbow.jpg', 'У прозорих краплинках дощу білий промінь розкривається всіма сімома барвами веселки'),
  '084_owl_to_hedgehog_guest': IMG('/src/assets/images/items/apple.jpg', 'Сила тяжіння притягує стигле яблуко до поверхні Землі'),
  '085_owl_to_squirrel_guest': IMG('/src/assets/images/stories/085_birds_migration.jpg', 'Перелітні птахи летять у вирій клином, а синичка й снігур лишаються зимувати'),
  '086_owl_to_mouse_guest': IMG('/src/assets/images/stories/086_microscope_leaf.jpg', 'Лупа та мікроскоп відкривають таємні візерунки у листку й росі'),
  '087_owl_to_badger_guest': IMG('/src/assets/images/stories/087_wooden_wheel.jpg', 'Дерев’яне колесо зі спицями змінило рух і працю всього світу'),
  '088_owl_to_deer_guest': IMG('/src/assets/images/stories/088_explorer_curiosity_book.jpg', 'Щире «Чому?» — це ліхтарик, що освітлює дорогу до нових відкриттів'),
  '089_owl_to_bunny_host': IMG('/src/assets/images/stories/089_solar_system.jpg', 'Планети Сонячної системи кружляють навколо теплого Сонця'),
  '090_owl_to_bear_host': IMG('/src/assets/images/stories/090_magnet_science.jpg', 'Магніт притягує сталеві скріпки й ключі, минаючи яблуко та дерево'),
  '091_owl_to_fox_host': IMG('/src/assets/images/stories/091_water_states.jpg', 'Три стани води: твердий лід, рідка вода і легка пара'),
  '092_owl_to_hedgehog_host': IMG('/src/assets/images/stories/092_lantern_safe_path.jpg', 'Спокійний роздум і тепле світло ліхтарика показують безпечну стежку'),
  '093_owl_to_squirrel_host': IMG('/src/assets/images/items/book.jpg', 'Друкована книжка несе мудрість у затишні бібліотеки світу'),
  '094_owl_to_mouse_host': IMG('/src/assets/images/items/compass.jpg', 'Магнітна стрілка компаса завжди вказує напрямок на північ'),
  '095_owl_to_badger_host': IMG('/src/assets/images/stories/095_flight_sky.jpg', 'Повітряна куля з теплим повітрям і крилатий літак у небі'),
  '096_owl_to_deer_host': IMG('/src/assets/images/stories/096_stars_day_night.jpg', 'Яскраве сонечко вранці ховає далекі зірки, що знову сяють уночі'),

  // 097–112 Мишка
  '097_mouse_to_bunny_guest': IMG('/src/assets/images/stories/097_tiny_lantern_clasp.jpg', 'Навіть найменший помічник із ліхтариком здатен відшукати загублений скарб у корінні'),
  '098_mouse_to_bear_guest': IMG('/src/assets/images/stories/098_healthy_plate.jpg', 'Корисна тарілка з овочами й кашею дарує сили, а ложечка меду прикрашає десерт'),
  '099_mouse_to_fox_guest': IMG('/src/assets/images/items/music_box.jpg', 'Музична скринька звучить ніжною мелодією, коли влучно тримаєш ритм'),
  '100_mouse_to_hedgehog_guest': IMG('/src/assets/images/stories/100_safe_footbridge_frost.jpg', 'Вчасне «Стій!» береже від слизької кладки й допомагає обрати безпечний місток'),
  '101_mouse_to_squirrel_guest': IMG('/src/assets/images/stories/101_scissors_beads_shelf_1797930432572.jpg', 'Голочки в подушечці, ножиці у футлярі й намистинки в баночці високо на полиці'),
  '102_mouse_to_owl_guest': IMG('/src/assets/images/alphabet/y_1.jpg', 'Свіже молоко перетворюється на вершкове масло й запашний сир'),
  '103_mouse_to_badger_guest': IMG('/src/assets/images/stories/103_fresh_air_window.jpg', 'Відчинене вікно й свіжий вітерець наповнюють кімнату легким диханням'),
  '104_mouse_to_deer_guest': IMG('/src/assets/images/stories/104_wooden_whistle_birch.jpg', 'Коли другу сумно через втрату, тиха підтримка поруч ділить смуток навпіл'),
  '105_mouse_to_bunny_host': IMG('/src/assets/images/alphabet/ch_1.jpg', 'Гарні манери перетворюють чаювання на затишне свято'),
  '106_mouse_to_bear_host': IMG('/src/assets/images/stories/106_study_posture.jpg', 'Зручний стіл, рівна спинка стільця і підставка під ніжки бережуть поставу'),
  '107_mouse_to_fox_host': IMG('/src/assets/images/alphabet/sh_3.jpg', 'Тепла шапочка в мороз надійно береже від холоду'),
  '108_mouse_to_hedgehog_host': IMG('/src/assets/images/stories/108_shoelace_bunny_ears.jpg', 'Терпіння й добра підказка допомагають зав’язати «вушка зайчика» у рівний бантик'),
  '109_mouse_to_squirrel_host': IMG('/src/assets/images/stories/109_medicine_safety.jpg', 'Свіжі плоди живуть у кошику на столі, а домашні ліки замкнені високо на полиці'),
  '110_mouse_to_owl_host': IMG('/src/assets/images/stories/110_giant_turnip.jpg', 'Навіть найбільшу ріпку легко витягти, коли за справу береться дружна команда'),
  '111_mouse_to_badger_host': IMG('/src/assets/images/items/cocoa.jpg', 'Тепле пиття і спокій допомагають швидше одужати'),
  '112_mouse_to_deer_host': IMG('/src/assets/images/stories/112_quiet_kindness_porch.jpg', 'Зібрані колоски, букетик ромашок і тихі сліди на моху — доброта без похвальби'),

  // 113–128 Борсучок
  '113_badger_to_bunny_guest': IMG('/src/assets/images/stories/113_train_railway.jpg', 'Пасажирський потяг мчить гладкими сталевими рейками'),
  '114_badger_to_bear_guest': IMG('/src/assets/images/stories/114_sailing_ship.jpg', 'Білокрилий корабель із рятувальним колом впевнено тримається на хвилях'),
  '115_badger_to_fox_guest': IMG('/src/assets/images/stories/115_rescue_phone_stand.jpg', 'Телефон екстреної допомоги — це рятувальне коло, яким користуються відповідально'),
  '116_badger_to_hedgehog_guest': IMG('/src/assets/images/stories/116_repair_craft.jpg', 'Дбайливий ремонт стільчика й латка на светрику дарують речам друге життя'),
  '117_badger_to_squirrel_guest': IMG('/src/assets/images/stories/117_truss_bridge.jpg', 'Міцний міст із повторюваних трикутників утримує вантаж над річкою'),
  '118_badger_to_owl_guest': IMG('/src/assets/images/stories/118_homes_history.jpg', 'Від затишної печери та дерев’яної хати — до цегляної вежі'),
  '119_badger_to_mouse_guest': IMG('/src/assets/images/stories/119_oak_cheese_shelf.jpg', 'Дубова поличка, готова рівно вчасно, береже довіру друзів'),
  '120_badger_to_deer_guest': IMG('/src/assets/images/stories/120_appliances_safety.jpg', 'Побутові електроприлади чекають на дорослих у сухому й охайному куточку'),
  '121_badger_to_bunny_host': IMG('/src/assets/images/alphabet/a_3.jpg', 'У міському автобусі поступаються місцем і тримаються за поручні'),
  '122_badger_to_bear_host': IMG('/src/assets/images/stories/122_clean_dawn_alley.jpg', 'Світанкова чистота на алеї й тепла пекарня нагадують поважати кожну працю'),
  '123_badger_to_fox_host': IMG('/src/assets/images/stories/123_pottery_clay.jpg', 'Камінь, пісок і гончарна глина перетворюються на міцні вироби та горнятка'),
  '124_badger_to_hedgehog_host': IMG('/src/assets/images/stories/124_good_professions_cabinet.jpg', 'Усі добрі професії тримають наш світ разом, мов деталі єдиного механізму'),
  '125_badger_to_squirrel_host': IMG('/src/assets/images/stories/125_smart_backpack_bench.jpg', 'П’ять речей, перевірених звечора, дарують легкий і спокійний похід'),
  '126_badger_to_owl_host': IMG('/src/assets/images/alphabet/y_2.jpg', 'Велетенський кит пливе солоним океаном під співи морських хвиль'),
  '127_badger_to_mouse_host': IMG('/src/assets/images/stories/127_punctual_teatime.jpg', 'Чай, що ще парує рівно о четвертій, — знак поваги до часу друга'),
  '128_badger_to_deer_host': IMG('/src/assets/images/stories/128_save_water.jpg', 'Щільно закручений кран береже кожну краплинку й чистоту лісових річок'),

  // 129–144 Оленятко
  '129_deer_to_bunny_guest': IMG('/src/assets/images/stories/129_water_cycle.jpg', 'Сонечко підіймає легку пару в хмаринку, що повертається дощем у річку'),
  '130_deer_to_bear_guest': IMG('/src/assets/images/stories/130_five_steps_hill.jpg', 'П’ять спокійних кроків і коротка пауза допомагають підкорити навіть круту вершину'),
  '131_deer_to_fox_guest': IMG('/src/assets/images/stories/131_goldfinch_outside_window.jpg', 'Врятований щиглик віддячує дзвінкою піснею за безкорисливу доброту'),
  '132_deer_to_hedgehog_guest': IMG('/src/assets/images/stories/132_landmark_oak_safe.jpg', 'Знайомий великий дуб — спокійне місце, де надійніше зачекати рідних'),
  '133_deer_to_squirrel_guest': IMG('/src/assets/images/stories/133_geo_map.jpg', 'Географічна карта показує гори, зелені ліси, степи й сині моря'),
  '134_deer_to_owl_guest': IMG('/src/assets/images/stories/134_aurora_sky.jpg', 'Різнобарвні стрічки північного сяйва танцюють над нічним лісом'),
  '135_deer_to_mouse_guest': IMG('/src/assets/images/stories/135_three_evening_joys.jpg', 'Незабудки, краплинка роси, теплий пиріг і хмаринка-слоник — прості радості щодня'),
  '136_deer_to_badger_guest': IMG('/src/assets/images/stories/136_river_safety.jpg', 'Рятувальне коло, нарукавники й панамка на рушнику для безпечного відпочинку біля річки'),
  '137_deer_to_bunny_host': IMG('/src/assets/images/alphabet/d_3.jpg', 'Зелені дерева очищують повітря і дарують чистий кисень усій планеті'),
  '138_deer_to_bear_host': IMG('/src/assets/images/items/wreath.jpg', 'Різні традиції народів сплітаються у гарний вінок дружби'),
  '139_deer_to_fox_host': IMG('/src/assets/images/stories/139_quiet_window_rest.jpg', 'Коли хтось спить або відпочиває, тиша стає найтеплішим подарунком'),
  '140_deer_to_hedgehog_host': IMG('/src/assets/images/items/pinwheel.jpg', 'Тепле й прохолодне повітря крутять вітрячок веселим літнім вітром'),
  '141_deer_to_squirrel_host': IMG('/src/assets/images/stories/141_handmade_cards.jpg', 'Листівки, змайстровані своїми руками, передають найтеплішу турботу друзям'),
  '142_deer_to_owl_host': IMG('/src/assets/images/stories/142_snowdrop_book.jpg', 'Рідкісні підсніжники й сон-трава квітнуть у лісі під охороною Червоної книги'),
  '143_deer_to_mouse_host': IMG('/src/assets/images/stories/143_shadow_theater.jpg', 'Домашній театр тіней: лампа оживляє силуети на білому простирадлі'),
  '144_deer_to_badger_host': IMG('/src/assets/images/stories/144_different_hearts_path.jpg', 'Різні лісові стежки сходяться в одну дорогу справжньої дружби'),
};

export function getStoryIllustration(storyId: string): StoryIllustrationSpec | null {
  return STORY_ILLUSTRATIONS[storyId] ?? null;
}
