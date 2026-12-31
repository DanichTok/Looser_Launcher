# Looser

Лаунчер Minecraft **для Windows**. Не сайт — отдельное окно, ярлык на рабочем столе, `.exe`.

![Looser](public/logo.png)

## Скачать для Windows

Когда сборка пройдёт, файлы будут в [Releases](https://github.com/DanichTok/Looser_Launcher/releases):

| Файл | Для чего |
| --- | --- |
| **Looser-Setup-0.2.0.exe** | Установщик: ярлыки в меню Пуск и на рабочем столе |
| **Looser-0.2.0-portable.exe** | Без установки — скачал и запустил |

Система: **Windows 10/11 64-bit**.

SmartScreen может ругаться (приложение не подписано сертификатом). Тогда: **Подробнее → Выполнить в любом случае**.

---

## Собрать .exe самому (на Windows)

Нужен [Node.js 20+](https://nodejs.org/).

```bat
git clone https://github.com/DanichTok/Looser_Launcher.git
cd Looser_Launcher
npm install
npm run dist:win
```

Готово в папке `release\`:

- `Looser-Setup-0.2.0.exe`
- `Looser-0.2.0-portable.exe`

Запуск в режиме разработки (окно Electron, не браузер):

```bat
npm install
npm run electron:dev
```

---

## Что умеет

- Своё окно Windows (свернуть / развернуть / закрыть)
- Сразу главное окно, без экрана входа
- Аккаунт справа сверху: Стив или скин по нику
- Офлайн-вход и Microsoft (системный браузер, как в Modrinth App)
- Fabric / Forge / Quilt / NeoForge / Vanilla
- Моды: Modrinth, CurseForge, папка `.jar`
- Сборки с Modrinth
- ОЗУ, Java, язык RU/EN

---

## Важно

Кнопка «Играть» показывает цикл запуска. Скачивание клиента Minecraft и старт Java — следующий шаг (десктоп уже есть, игровой движок ещё нет).

Пароль Microsoft в лаунчер не вводится.

---

## Для разработки UI

`npm run dev` — только интерфейс в браузере (удобно править вёрстку).  
`npm run electron:dev` — то же в окне Windows-приложения.
