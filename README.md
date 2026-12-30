# Свой или чужой 3D

Вы дежурите на командном пункте. Над районом десятки бортов: рейсы, грузовые, спасатели, правительство. Среди них прячутся чужие. Спросите каждого, кто он, сверьте ответ с планом полётов и решите: пропустить, посадить или сбить.

**[Играть в браузере](https://ghostpmc.github.io/svoy-ili-chuzhoy-3d/)** или **[скачать для Windows](https://github.com/ghostpmc/svoy-ili-chuzhoy-3d/archive/refs/heads/main.zip)** (распаковать и запустить `play.exe`)

Ставить ничего не нужно. Игра сделана для компьютера: нужны мышь, клавиатура и свежий Chrome или Edge. Первая загрузка весит около 60 МБ, остальные модели догружаются по ходу игры.

![Смена на Янтарном берегу](readme/map.jpg)

## Что в игре

- **40 смен** на пяти картах: озёрный край, морской берег, горы, заснеженный север и столица. Время суток можно выбрать самому, в том числе ночь.
- **Решения.** Экипаж называет позывной, самолёт и код смены. Кто-то ошибся, у кого-то отказало радио, а кто-то врёт. Не уверены: поднимите истребитель и посмотрите на борт вблизи.
- **За штурвал.** Клавиша `P` сажает вас в любой истребитель: ракеты, пушка, ловушки и девять фигур пилотажа, от бочки до кобры Пугачёва.
- **Семь операций**: воздушный бой, рой беспилотников, охрана борта номер один, захваченный рейс, ночь над штабом ООН и другие.
- **ПВО**: от «Панциря» до С-400 и THAAD. Крылатые ракеты, охотники на радары, баллистика.
- **Спасатели.** Подбитый борт падает, и на место нужно послать вертолёт. Ещё тушить пожары и встречать делегации.
- **Чтобы было куда расти**: ангар с десятками машин, командный пункт с улучшениями, звания, чужие асы с наградой, приказы дня и медали.
- **Бесконечный режим** и **игра вдвоём** по коду: один защищает район, другой нападает.

| | |
|---|---|
| ![Су-57 в кувырке над берегом](readme/su57.jpg) | ![Штаб ООН ночью](readme/night.jpg) |
| ![Фигура «Топ Ган» за штурвалом](readme/cockpit.jpg) | Слева: вид из-за самолёта. Внизу строка с клавишами фигур: зелёные готовы, серые этому самолёту недоступны. |

## Управление

### За пультом

| Клавиша | Действие |
|---|---|
| `1`–`5` | приказы: запросить, послать истребитель, пропустить, посадить, сбить |
| `6` | пуск ПВО по выбранной цели |
| `Tab` | следующая цель |
| `Пробел` | пауза, приказы на ней принимаются |
| `T` | воздушная тревога |
| `R` | лететь рядом с выбранным самолётом |
| `P` | сесть за штурвал |
| `F`, `G` | быстрее, вдвое медленнее |
| `O`, `Y` | фоторежим, повтор попадания |

Карту двигают левой кнопкой мыши, поворачивают правой, колесо меняет масштаб.

### За штурвалом

| Клавиша | Действие |
|---|---|
| Мышь | куда ведёте, туда самолёт и летит |
| `W`, `S` | форсаж, тормоз |
| Правая кнопка или `Пробел` | пуск ракеты после захвата |
| Левая кнопка | пушка |
| `Q` | ловушки |
| `Z` `X` `C` `V` `B` `N` | бочка, «Топ Ган», кобра Пугачёва, кульбит, колокол, падающий лист |
| `W`+`V`, `W`+`B`, `W`+`N` | петля Нестерова, разворот Хербста, чакра Фролова |
| `R` | погоня: самолёт сам держится за целью |
| `H` | памятка |

Кружится голова: в настройках, раздел «За штурвалом», есть спокойная камера. Там же сложность полёта.

## Если тормозит

Откройте «Настройки», раздел «Картинка», и выберите лёгкую графику. На ноутбуках с двумя видеокартами браузер часто берёт слабую: там же написано, какая работает и как включить мощную.

## Прогресс

Сохраняется сам в вашем браузере. Чтобы перенести его на другой компьютер, скопируйте код в настройках, раздел «Прогресс».

## Скачать и играть у себя

1. [Скачайте архив](https://github.com/ghostpmc/svoy-ili-chuzhoy-3d/archive/refs/heads/main.zip), около 180 МБ.
2. Распакуйте его целиком: правая кнопка мыши, «Извлечь все».
3. Запустите **play.exe** в распакованной папке. Игра откроется отдельным окном.

Нужны Windows 10 или 11 и Chrome или Edge. Edge в Windows уже есть, поэтому ставить ничего не придётся. Закроете окно игры, и программа закроется вместе с ним.

При первом запуске Windows может показать синее предупреждение: у программы нет платной подписи. Нажмите «Подробнее», потом «Выполнить в любом случае». Что она делает, видно в файле `play.cs`: из него она и собрана. Не хотите запускать exe, откройте `play.bat`, он делает то же самое.

Прогресс у скачанной игры свой, отдельно от сайта. Перенести его можно кодом: настройки, раздел «Прогресс».

На Mac и Linux поднимите в папке игры любой простой веб-сервер, например `python3 -m http.server 8000`, и откройте `http://localhost:8000`.

## Играть вдвоём

1. Оба открывают игру: можно с сайта, можно через play.exe.
2. Один нажимает «Игра вдвоём», потом «Создать», и диктует другу код из восьми цифр. Или отправляет ссылку.
3. Второй нажимает «Игра вдвоём», вводит код и жмёт «Войти».
4. Бой начинает тот, кто создал комнату. Один защищает район, другой нападает, потом можно поменяться.

Интернет нужен обоим. Вы соединяетесь напрямую, поэтому некоторые сети, чаще мобильные и рабочие, могут не пустить. Тогда попробуйте другую сеть или соединитесь длинными кодами: они на том же экране.
Игра написана на JavaScript и [Three.js](https://threejs.org/) (лицензия MIT, файл `lib/LICENSE`). Карты, города и здания, в том числе штаб ООН, строятся программой.

## Авторы 3D-моделей

Модели самолётов, вертолётов и техники взяты со [Sketchfab](https://sketchfab.com/). Их сделали или выложили авторы из таблицы, спасибо им. Для игры модели изменены: уменьшено число граней, сжаты текстуры, у вертолётов отделены винты, часть машин перекрашена. Внутри игры этот же список открывается кнопкой «Авторы моделей».

| Автор | В игре | Модель на Sketchfab | Лицензия |
|---|---|---|---|
| **bohmerang** | Су-57 | [Sukhoi Su-57 Felon - Fighter Jet - Free](https://sketchfab.com/3d-models/59995d6f34ba4bb7990195be3a745fc5) | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) |
|  | Су-35С | [Sukhoi Su-35 - Fighter Jet - Free](https://sketchfab.com/3d-models/3213a404e5cb4fb68f778b9acae5109c) | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) |
|  | МиГ-29 | [MiG-29 - Fighter Jet - Free](https://sketchfab.com/3d-models/0a21787096244220b246ec8747e7b09c) | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) |
|  | Су-34 | [Sukhoi Su-34 - Figther Jet - Free](https://sketchfab.com/3d-models/2e81f16e6769441da3b5bc50237473ce) | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) |
|  | МиГ-35 | [MiG-35 - Fighter Jet - Free](https://sketchfab.com/3d-models/1dcea306e8a14ed4ab4d11a819cb6676) | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) |
|  | F-22A | [F-22 Raptor - Fighter Jet - Free](https://sketchfab.com/3d-models/508de5c48845456bb033fb267ebe1d1e) | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) |
|  | F-35C | [F-35 Lightning II - Fighter Jet - Free](https://sketchfab.com/3d-models/b1ab1c0090e34b0fbfe667e706023e6d) | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) |
|  | F-15EX | [F-15E Strike Eagle - Fighter Jet - Free](https://sketchfab.com/3d-models/fff7d75490474e9b964d90cc031c8d01) | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) |
|  | F-16C | [F-16 Fighting Falcon - Fighter Jet - Free](https://sketchfab.com/3d-models/f0b00989e5634764848ef2c235c64db5) | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) |
|  | F/A-18E | [Boeing F/A-18F Super Hornet - Free](https://sketchfab.com/3d-models/447caa975f534554a83f70f0877b73fb) | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) |
|  | F-14D | [F-14 Tomcat - Fighter Jet - Free](https://sketchfab.com/3d-models/497f77c311b5411d9b567d8707a81c33) | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) |
|  | YF-23 | [YF-23 Black Widow II - Fighter Jet - FREE](https://sketchfab.com/3d-models/f61b51dbfb684db6acf14435bac8cd3c) | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) |
|  | Typhoon | [Eurofighter Typhoon - Fighter Jet - Free](https://sketchfab.com/3d-models/992bcc8987964ca09d55410330aa8579) | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) |
|  | Rafale | [Dassault Rafale (M) - Fighter Jet - Free](https://sketchfab.com/3d-models/0abf2465adb04bc8bc638688fa54ce21) | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) |
|  | Mirage 2000 | [Dassault Mirage 2000 - Fighter Jet - Free](https://sketchfab.com/3d-models/aca93654c4684c5282e723c5b2999f67) | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) |
|  | Gripen E | [Saab JAS 39 Gripen - Fighter Jet - Free](https://sketchfab.com/3d-models/03d4f4f0f7e94f469299ba7db4c707c4) | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) |
|  | F-4 Phantom II | [F-4 Phantom II - Fighter Jet - Free](https://sketchfab.com/3d-models/f0b9ac8bdab149f3b75352a9f4f4e1c8) | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) |
|  | Mitsubishi F-2 | [Mitsubishi F-2 - Fighter Jet - Free](https://sketchfab.com/3d-models/d3d7244554974f499b106e6c11fe3aaf) | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) |
|  | B-2 Spirit | [Northrop Grumman B-2 Spirit - FREE](https://sketchfab.com/3d-models/9cd6b00813c04401a5427ae71b7a0cdc) | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) |
|  | B-52H | [Boeing B-52 Stratofortress](https://sketchfab.com/3d-models/38b0c64bd552431394efa8625d7f5144) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
|  | U-2 | [U-2 Dragonlady - Free](https://sketchfab.com/3d-models/772cd0b46b984d9ba891d7b1a6699a09) | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) |
|  | A-10 | [A-10 Thunderbolt II - Free](https://sketchfab.com/3d-models/f297968397534b59bd41fe989497ffcb) | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) |
|  | E-767 | [Boeing E-767 - Free](https://sketchfab.com/3d-models/59c0f841c24a471597aa7fe81b930cdd) | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) |
|  | 747-8F | [Air Force One - Boeing 747 VC-25A/B](https://sketchfab.com/3d-models/327154ad78154f8f9c0ec7169fd4820c) | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) |
|  | Airbus Beluga | [Airbus Beluga](https://sketchfab.com/3d-models/29ae25e32aac4dcd9d3effa44332240d) | [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) |
| **mgg8** | Як-130 | [Yakovlev Yak-130 — 134](https://sketchfab.com/3d-models/b9936d0933304eb58eab32ade405034e) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
|  | Ту-160 | [Tupolev Tu-160 ‘Blackjack’ — RF-94113](https://sketchfab.com/3d-models/3b88d49008f84bacb6436b632dc8a738) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
|  | Су-24 | [Sukhoi Su-24M ‘Fencer-D’ — Red 44](https://sketchfab.com/3d-models/e1869b6dfffc4014b6a9547c2940644f) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
|  | B-21 Raider | [Northrop Grumman B-21A Raider — 0001](https://sketchfab.com/3d-models/877d382168f040f19db68701e1bcf3ee) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
|  | B-1B | [Rockwell B-1B Lancer — 85-0074](https://sketchfab.com/3d-models/f8bc82a1df8444728fcfb969930951c2) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
|  | Ка-32 | [Kamov Ka-27](https://sketchfab.com/3d-models/0ffe5e991aca48efacb178e39e495eb7) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
|  | NH90 | [NHIndustries NH90 NFH — 3-08](https://sketchfab.com/3d-models/2dfee6cde31348abb21c9793ec6d5b62) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
|  | Merlin | [EH Industries EH101 Merlin HM.1](https://sketchfab.com/3d-models/e7739dd602224e76be2d504479d18148) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
|  | Marine One | [Sikorsky SH-3H Sea King — 149711](https://sketchfab.com/3d-models/95bb1d1ccae14762b19bae8987d6eb25) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
|  | Ми-28Н | [Mil Mi-28](https://sketchfab.com/3d-models/d3f3ba6245d1447e90c76861c36ce1aa) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
|  | Apache | [Westland WAH-64D Apache AH Mk.1](https://sketchfab.com/3d-models/d52dfce9eed74c14b602fca5869fea56) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| **helijah** | Су-33 | [Sukhoi Su 33 Flanker D](https://sketchfab.com/3d-models/b355182c980e4e53958956a56fa91f2e) | [Sketchfab Free Standard](https://sketchfab.com/licenses) |
|  | YF-12A | [Lockheed SR-71 Blackbird](https://sketchfab.com/3d-models/1850c7bb7ac54902bd9868381ff8b652) | [Sketchfab Free Standard](https://sketchfab.com/licenses) |
|  | Ил-76 | [Ilyushin Il-76](https://sketchfab.com/3d-models/ab71a5f790f940798cc755246a7a8a7f) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
|  | C-130 | [Lockheed AC-130 "Hercules"](https://sketchfab.com/3d-models/361991c9874d4680931b3e0d23500e43) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
|  | L-410 | [Let L410 Turbolet](https://sketchfab.com/3d-models/38c3aaea4de54eb1a20634586c2a215f) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
|  | King Air 350 | [Beechcraft Super King Air](https://sketchfab.com/3d-models/21fa704d821541c09c552ba6c33b0b0a) | [Sketchfab Free Standard](https://sketchfab.com/licenses) |
|  | PC-12 | [Pilatus PC 12/47](https://sketchfab.com/3d-models/d8ab7be8b9794910930e7919d0bf3f5a) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
|  | Tiger | [Eurocopter EC665 "Tigre"](https://sketchfab.com/3d-models/71a9db4048f6488fbad922812041d0e6) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
|  | Black Hawk | [Sikorsky UH-60 Black Hawk](https://sketchfab.com/3d-models/ee81eb66006b4d8980d0cf9ff6304b69) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **manilov.ap** | МиГ-31БМ | [Mig31](https://sketchfab.com/3d-models/61911bc14a1445359e2f1847717b4bb6) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
|  | Ан-124 | [An124](https://sketchfab.com/3d-models/408cdd130fdd46d3b0f396e94ef41c35) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
|  | Ил-80 | [Il86](https://sketchfab.com/3d-models/e6b517cbb59a4226b302d8a36c0b6aaa) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
|  | Ил-62М | [Il62](https://sketchfab.com/3d-models/cdff3529cd9a4c9fbe50639fd4d2607a) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
|  | Ил-96 | [Il96](https://sketchfab.com/3d-models/728077500d54422b8c1daf74789855b7) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
|  | Ми-35М | [Mi24](https://sketchfab.com/3d-models/5d0b5d8dc985401685f217a775deadad) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **Ford mondeo** | A320neo | [Airbus A320 S7 Airlines](https://sketchfab.com/3d-models/3ddd1bb9dd5e4d1eb7c6e082e5e75178) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
|  | 737-800 | [UTair Boeing 737](https://sketchfab.com/3d-models/85a8938cfac347cf8d902635dc9ecc14) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
|  | 767-300ER | [UTair Boeing 767](https://sketchfab.com/3d-models/5a6cc299503a4a63b32b85a913953710) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
|  | 777-300ER | [boeing 777 aeroflot](https://sketchfab.com/3d-models/32c3ca1705bc4c05b5ea3b9052241491) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
|  | Ту-204 | [Ту 204 Почта России](https://sketchfab.com/3d-models/f5c3930597c943c18b2b863785931f0d) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **Muhamad Mirza Arrafi** | KF-21 | [KF-21A Boramae Fighter Jet](https://sketchfab.com/3d-models/f4f82afcfe5a41bfab790418f9b94ba2) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
|  | E-3 Sentry | [Boeing E-3A Sentry AWACS](https://sketchfab.com/3d-models/ea83f2a9677d42dab9b3f53eddd3562e) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
|  | Seahawk, спасатели | [SH-60B Seahawk Helicopter](https://sketchfab.com/3d-models/558373489bc145e292342efbe4b982ed) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
|  | Ка-62 | [Kamov KA-60 Kasatka](https://sketchfab.com/3d-models/9cec9d9094254983b16efff16571f2e3) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
|  | Patriot | [MIM-104 Patriot Surface-To-Air Missile (SAM)](https://sketchfab.com/3d-models/7a64d0af78514a159877edab1ab2bccb) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **42manako** | Су-75 | [Sukhoi Su-75](https://sketchfab.com/3d-models/1c40d63ec90c491eb34da95c106a7005) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
|  | МиГ 1.44 | [Mikoyan MiG-1.44](https://sketchfab.com/3d-models/0fee91b6cab2458fa2b438d84907b71e) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
|  | Ан-24 | [Antonov An-26 - full interior](https://sketchfab.com/3d-models/df3d6b1359144a459d170abef262211d) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
|  | Панцирь-С1 | [96K6 Pantsir-S2](https://sketchfab.com/3d-models/758055e673b543bd9ec3f504c8d60e8b) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **xFORTUNAx** | J-20 | [J-20A Stealth Fighter - Game-Ready](https://sketchfab.com/3d-models/53f14ea8ae074bb79316fc5d3c0c16fe) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
|  | С-400 | [S-400 Launcher on MAZ-543 with 5V55R Missiles](https://sketchfab.com/3d-models/a174bb760614407c8af1e614cecf7457) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
|  | NASAMS | [NASAMS AMRAAM Launcher (Textured)](https://sketchfab.com/3d-models/cfebef3005a743f0885fdc6f7b8bd9e9) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
|  | IRIS-T | [S-300 5P85 Launcher with 9M83 Missiles](https://sketchfab.com/3d-models/da2204450fda471a949e4100e62e14a4) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **Dave Love SketchFab** | A321neo | [Vietnam Airlines Airbus A321-200](https://sketchfab.com/3d-models/3c78ea05609f4cb5b4d0ab2583021a7f) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
|  | A330neo | [Vietnam Airlines Airbus A330-200](https://sketchfab.com/3d-models/32412796194a4b879ed3a8abbf71e43d) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
|  | A350-900 | [Delta Airlines Airbus A350-900](https://sketchfab.com/3d-models/b108d460122f4113960e000fc6f2ad44) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **Chenzoss** | беспилотник | [Iranian Shahed-136 military drone](https://sketchfab.com/3d-models/af8ac3d45ade494fb280c99922513ae2) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
|  | THAAD | [Terminal High Altitude Area Defense (THAAD)](https://sketchfab.com/3d-models/4ab96bf250e64f3c92c74feb835dd4a9) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **DCP** | Airbus A319 | [Airbus A319-100](https://sketchfab.com/3d-models/edd33a7bc5724a8190fcb8d1ee528885) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
|  | Ту-154М | [1968-1997 Tupolev TU-154M (Aeroflot CCCP-85642)](https://sketchfab.com/3d-models/5f206ad76bbf4834b8ca1157768af82c) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **Jeyhun1985** | Ту-22М3 | [Tupolev Tu-22M3](https://sketchfab.com/3d-models/6b398ad795fc40f6955ce345d4baeaf8) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
|  | Ка-52 | [Ka-52 Alligator](https://sketchfab.com/3d-models/47c1fc0efafa4056b44370f75d7b72bb) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **Sofyan Kurniawan** | ATR 72 | [ATR 72 - 600](https://sketchfab.com/3d-models/1e1a7186f7444d288675262fcee44744) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
|  | Dash 8-400 | [Bombardier Dash Q400 - Qantas Link](https://sketchfab.com/3d-models/5b13a73be7d74161a3a9f9ce982a8345) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **@cotty-737** | MD-11F | [Md-11 ups](https://sketchfab.com/3d-models/b27bb09d540c4260a4d9e77a7ff0bfcc) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **1883** | 757-200 | [boeing 757](https://sketchfab.com/3d-models/77f0d3a4db5e4090a04f0daa2e09cdcc) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **AF267** | Defiant | [GeoFS Official Sikorsky S-97 Raider](https://sketchfab.com/3d-models/6f29f1f167114bb49a872114e7c7d147) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **agreene** | Bell 429 | [Bell 429 Helicopter](https://sketchfab.com/3d-models/8dda855f3ab343b7b69ca7adcbf24f03) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **andertan** | Су-27 | [Sukhoi Su-27 "Flanker"](https://sketchfab.com/3d-models/2541c1dbc6c1499cb7b38b5bf1314750) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **anonymous modeller** | Tempest | [Tempest BAE Systems RAF](https://sketchfab.com/3d-models/c6e2253ff45c439a9d5ce8d2a19d92a0) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **azlan** | Бук-М3 | [BUK Missile System](https://sketchfab.com/3d-models/7663f9fca2ce485da8c0fafcf2d40d10) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **BlackHawk0512** | НЛО | [UFO Flying Saucer Spaceship OVNI](https://sketchfab.com/3d-models/094ce2baf6ee40aa8f083b7d0fcf0a9f) | [Sketchfab Free Standard](https://sketchfab.com/licenses) |
| **BlenderCommunityHead** | Latitude | [1990 Cessna Citation, Texture Detailed, Exterior](https://sketchfab.com/3d-models/a78839624fe64900a8352cb23462350a) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **BlueMesh** | Eurocopter | [Eurocopter Ecureil EC145](https://sketchfab.com/3d-models/db2cc9a069034cd2a28cd470864b66e7) | [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) |
| **CityJet Training** | CRJ900 | [Airplane CRJ-900 Cityjet](https://sketchfab.com/3d-models/02c4fa44604243c2bb48db64506a39af) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **CloudHubOmniTeam** | NGF | [Dassault FCAS (2016 ) Concept](https://sketchfab.com/3d-models/ef2146fd9b3043d292ed05a0e03ee982) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **CreditFreeStudio** | A220-300 | [AIRBUS A220-300](https://sketchfab.com/3d-models/0e1e27c43ce54872b0bb75185edce792) | [Sketchfab Free Standard](https://sketchfab.com/licenses) |
| **DevPoly3D** | Viper | [AH-1Z Viper Attack Helicopter – Military Gunship](https://sketchfab.com/3d-models/5dcf02be61c44d6badfca44f71765958) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **drcrazzie** | Chinook | [Boeing CH-47 Chinook](https://sketchfab.com/3d-models/1346cdc687954f74b52e3aaa6d920b3e) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **Duane's Mind** | Little Bird | [MD-500 Defender Helicopter](https://sketchfab.com/3d-models/da5daae0fe354269895b58c2ed72e2b8) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **Ferocious Industries** | воздушный шар | [PBR Hot Air Balloons](https://sketchfab.com/3d-models/b7931f6bde8f4e4694f6bb2f9f24b39b) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **Francesco Coldesina** | A380 | [Airbus - SK_A380](https://sketchfab.com/3d-models/bc3114f7b9fa40e288a4ab8930b4b6e6) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **GAMICO** | Robinson | [Robinson R66 Helicopter \| 3D model](https://sketchfab.com/3d-models/090a588b9f484aa2998a4f52c165d3ec) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **GRIP420** | EC135 | [EC 135](https://sketchfab.com/3d-models/ec30f802c6ac43a8843948fbadb674d2) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **hannes.thurnherr** | F-47 | [F-57 Tyrant - fictional sixth-gen fighter](https://sketchfab.com/3d-models/c8a6263a4dd749ac848e9dd6c663a888) | [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) |
| **Immersive3D** | F-117 | [F-117](https://sketchfab.com/3d-models/2901817a3fec4cf6967536dbebf1a24c) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **Innovation Studio** | гуси | [Canada Goose](https://sketchfab.com/3d-models/50f4ace96846465f85f2e9a9f5c84453) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **Kevin Love SketchFab** | C-17A | [c-17a globemaster](https://sketchfab.com/3d-models/22fbf464a08b497d82b638120c9f1767) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **kio** | RQ-4 | [RQ4_global_hawk](https://sketchfab.com/3d-models/dd87adcff26b46e58639e9256f5301c4) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **KOG_THORNS** | Cessna 172 | [Cessna172](https://sketchfab.com/3d-models/d1b15841c29c43d0862667300bad55a4) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **Luca Martina** | G650 | [Gulfstream G650ER](https://sketchfab.com/3d-models/b88fa0194c2b49ef8560337ab96d7579) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **MaX3Dd** | А-50 | [Beriev A50](https://sketchfab.com/3d-models/e0a7e6d5dfe54ce986870103fb9916c0) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **meminbiyikli** | Ту-95МС | [Tu-95 BEAR](https://sketchfab.com/3d-models/8b535275901f421086bbd9fe7626878e) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **mudkipz321** | 787-9 | [Boeing 787-9 Singapore Airlines](https://sketchfab.com/3d-models/d383b7e3b858407e8cff7365820cc4dd) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **OUTPISTON** | МиГ-21 | [1972 MiG-21bis](https://sketchfab.com/3d-models/0fdbda95ec1a4121863fff5065c2fc51) | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) |
| **positivevubez4eva** | J-36 | [J36, J-36, J 36 ,v2 Chengdu Aircraft Corporation](https://sketchfab.com/3d-models/0f7f57092bbd438fb788302e47279fc0) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **Quasar** | авианосец «Адмирал Кузнецов» | [Admiral Kuznetsov Aircraft Carrier (Prop)](https://sketchfab.com/3d-models/825917092d784fc285bc6c31d2b6e7d8) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **Rhine_Lab_Muelsyse** | Су-30СМ | [Sukhoi Su-30MKK](https://sketchfab.com/3d-models/2e5cf922778740cfa35dfb09dbdd7ea2) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **Savy** | Ми-26 | [MI-26 Soviet Helicopter](https://sketchfab.com/3d-models/8505d0114a6649cbbc765b95526cb4a1) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **SIpriv** | МиГ-41 | [Low Poly Mig-41](https://sketchfab.com/3d-models/89de38b058634a5799660517e9bb2266) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **SpatialNeglect** | Ми-8 | [Russian Transport Heli](https://sketchfab.com/3d-models/ab981d28f7124a489cd1b1992b2e467b) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **taeemtasbi** | МС-21 | [Mc 21 free download](https://sketchfab.com/3d-models/5b3a9096f17a4064b18c2d51225b852d) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **thomas333** | Су-47 | [Sukhoi Su-47 3D Model](https://sketchfab.com/3d-models/954fb6a89c414b59b3a6a3da1cb66e57) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **Tyler V Howell** | MQ-9 | [MQ-9 Reaper](https://sketchfab.com/3d-models/eff549610fee4f20904f7b388a3a0830) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **vedesplneaviatio** | 737 MAX 8 | [Boeing 737 MAX 8 Air India Express](https://sketchfab.com/3d-models/32582eb7d6c4464f9958585dd5c6a75c) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **Viktor_** | крылатая ракета | [Storm Shadow Ukraine](https://sketchfab.com/3d-models/d1ad04ce964f46dd9cbac6a64cd19b1b) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **Vsevolod** | Як-40 | [YAK-40](https://sketchfab.com/3d-models/7a79765251054c65807c6560fa9f6006) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| **waelXcm** | авианосец «Джеральд Форд» | [Gerald R Ford aircraft Carrier](https://sketchfab.com/3d-models/562bf516e1494df38d8f222504dc798b) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

Пояснения:

- Есть модели с лицензиями, которые запрещают коммерческое использование (в них есть буквы NC). Поэтому игра бесплатная и без рекламы, и брать эти файлы для заработка нельзя.
- Изменённые модели с лицензией CC BY-NC-SA распространяются на тех же условиях, что и исходные.
- Модели с лицензией Sketchfab Free Standard используются только в составе игры. Нужны сами модели, берите их у авторов по ссылкам.
- 42manako пишет у себя на странице, что исходные модели Су-75, МиГ 1.44 и «Панциря» сделал не он.
- Вы автор и хотите, чтобы модель убрали или подписали иначе? Напишите в [Issues](https://github.com/ghostpmc/svoy-ili-chuzhoy-3d/issues), исправлю.

## Звуки

Часть фоновых звуков взята с freesound.org (записи [456092](https://freesound.org/s/456092/), [834221](https://freesound.org/s/834221/), [144046](https://freesound.org/s/144046/)) и [opengameart.org](https://opengameart.org/content/generator-loop), все с лицензией CC0.

---

Игра выдуманная: события, позывные и районы не настоящие. Названия самолётов и техники принадлежат их владельцам.
