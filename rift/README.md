# RIFTLINE — Порт Солис / После шторма

Распакуйте архив **целиком** и запустите `RIFTLINE.exe` на Windows x64 с .NET Framework 4.6.2+ и Microsoft Edge WebView2 Runtime. Это оконное приложение с локальным движком WebGL 2. В качестве альтернативы откройте `RIFTLINE.html` из архива в браузере с аппаратным ускорением. Для матча интернет не нужен.

Вы играете за синюю команду вместе с двумя ботами против трёх красных. Чтобы выиграть раунд, удерживайте точку A без соперников пять секунд или отключите всех красных. Матч идёт до трёх побед.

WASD — движение, мышь или стрелки — обзор, ЛКМ — импульс, ПКМ — приближение, Shift — рывок, пробел — прыжок, R — заряд, Tab — статистика, Esc — пауза, M — звук, F — полный экран. На телефоне используйте стик слева и проводите пальцем справа. На слабых видеокартах переключите графику с «Ультра» на «Баланс»: он снижает разрешение на больших экранах и отключает дополнительный проход отражений.

## Разработка

Из каталога `rift` запустите `python3 -m http.server 8601` и откройте `http://localhost:8601/index.html`. После изменений обновите страницу. Для упаковки в Linux нужны Python 3.9+, компилятор Mono `mcs` и библиотеки Mono WinForms. Выполните `python3 windows/build.py ~/riftline-release` с отдельным каталогом вывода. Сценарий загружает зафиксированную версию SDK WebView2 с NuGet, сверяет SHA-256, встраивает ресурсы в автономный HTML и собирает ZIP. Бинарники не входят в исходный код.

`index.html` управляет вводом, матчем и HUD. Он вызывает `buildPort` и `paintSigns` из `port.js` для арены и разметки, `buildMachines` из `machines.js` для дронов и перчатки. `makeRenderer` из `renderer.js` загружает материалы, запекает статические тени и отрисовывает сцену, отражения и финальную цветокоррекцию. `windows/Riftline.cs` открывает автономный HTML в WebView2.

## Материалы

Фотоматериалы [Poly Haven](https://polyhaven.com/license), CC0. Карты яркости адаптированы под палитру игры, в `-surface` упакованы каналы X/Y нормалей и шероховатость, панорама уменьшена до 4096×2048.

- [Asphalt 02](https://polyhaven.com/a/asphalt_02) и [Blue Metal Plate](https://polyhaven.com/a/blue_metal_plate) — Rob Tuytel.
- [Concrete Wall 004](https://polyhaven.com/a/concrete_wall_004) — Charlotte Baglioni и Dario Barresi.
- [Box Profile Metal Sheet](https://polyhaven.com/a/box_profile_metal_sheet) — Amal Kumar.
- [Industrial Sunset (Pure Sky)](https://polyhaven.com/a/industrial_sunset_puresky) — Sergej Majboroda и Jarod Guest.

Лицензия и уведомления распространяемых библиотек Microsoft WebView2 включены в ZIP.
