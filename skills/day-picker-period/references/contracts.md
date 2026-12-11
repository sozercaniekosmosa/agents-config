# Контракт навыка «Date Picker Period»

Справочник для правок: что где лежит, что публично, что нельзя ломать.
Обновлять при смене контракта; протокол и автономия — `../SKILL.md`.

## 1. База

| Путь | Ответственность |
| --- | --- |
| `src/shared/ui/date-picker-period` | весь слайс: типы, утилиты, локализация, входные инпуты, уровни календаря (день/месяц/год/время), CSS |
| `src/shared/ui/index.ts` | реэкспорт слайса как части `shared/ui` |
| `src/widgets/toolbar/ui/toolbar.tsx` | единственный внешний потребитель: `InputPeriod` в режиме выбора года |

Владелец слоя — `shared/ui`. Слайс не импортирует `entities`, `features`, `widgets`, `pages` и не тянет сетевой слой.

## 2. Публичные точки входа

Экспорт из `src/shared/ui/date-picker-period/index.ts`:

| Экспорт | Назначение |
| --- | --- |
| `InputPeriod` | инпут + поповер `DayPickerPeriod`/`YearPickerPeriod` (`isYearPicker`) |
| `DateTimePeriod` | инпут + `DateTimePickerPeriod` внутри `Portal.Root` |
| `InputYear` | компактный выбор одного года |
| `DayPickerPeriod`, `DateTimePickerPeriod`, `MonthPickerPeriod`, `YearPickerPeriod` | уровни календаря без инпута |
| `DateRange`, `DataRangeProps`, `MonthDataRangeProps` | публичные типы |
| `formatDateTime`, `addDay`, `addMonths`, `addHour`, `addMinute`, `addSecond`, `addYear`, `endOfMonth`, `isToday`, `startOfMonth`, `buildCalendar`, `splitIntoSubArr` | утилиты |

Не экспортированы (внутренние): `parseSafeDate`, `getDayButtonStyle`, `TimePicker`, `SwitchDateHeader`, `local.ts`.

### Контракт управления

- `value: DateRange` — источник правды снаружи; пикер controlled.
- `onChange(range)` — промежуточный выбор (каждый клик), `onConfirm(range?)` — фиксация, `onCancel()` — отказ.
- `isHideButtons` — кнопки скрыты, подтверждение вызывается прямо из клика (день/год).
- `isSingleDate` — диапазон `{d, d}`; `isSingleYear` — один год; `isDateTime` — формат `dd.mm.yyyy hh:MM` + `TimePicker` (только `DateTimePeriod`); `format` — маска `formatDateTime`; `variant="simple"` — инпут без рамки; `disabled` — только инпут.
- `storeValueRef` хранит значение на момент ухода на верхний уровень; «Отменить» возвращает его через `onChange`.
- Вложенность: день → месяц → год (`DayPickerPeriod`/`DateTimePickerPeriod`), месяц → год (`MonthPickerPeriod` с `isSelectYear`).

## 3. Жёсткие инварианты

1. Публичный API слайса из `index.ts` (`DateRange`, `DataRangeProps`, компоненты, utils) не меняется без эскалации.
2. `onChange` — промежуточный выбор, `onConfirm` — фиксация; при `isHideButtons` подтверждение вызывается из клика.
3. Пикеры не мутируют `value` и даты из props: любое изменение даты — через `new Date(...)`.
4. Сравнение дат и месяцев учитывает год и время суток, а не только `getMonth()`/`getDate()`.
5. Чистая логика `utils.ts` покрывается Vitest; React-компоненты — Playwright, а не unit-тестами.
6. Слайс остаётся controlled: никаких сетевых запросов, DTO и глобального состояния внутри пикеров.

## 4. Ловушки

Наблюдаемые ограничения текущей реализации; каждая правка должна их не усугублять.

1. `day-picker-period.tsx`: `const time = (d?: Date) => d?.setHours(0, 0, 0, 0)` мутирует `value.from`/`value.to` из props. В `datetime-picker-period.tsx` сделано корректно (`timeOnly` создаёт копию).
2. Сравнение месяцев без года: `isFutureMonth = date.getMonth() > month.getMonth()` и `disabled={!isCurrentMonth && date.getMonth() < month.getMonth()}` ломаются на границе года (хвост декабря в январе и наоборот).
3. Дублирование: календарь в `DayPickerPeriod` и `DateTimePickerPeriod` почти совпадает; `MonthFiller`/`YearFiller` повторяют булеву логику; инпуты повторяют расчёт классов и клавиатуру.
4. Поповер неоднороден: `InputPeriod`/`InputYear` рендерят `.popup` без `Portal` и координат; `DateTimePeriod` — через `Portal.Root` с ручными `getBoundingClientRect`. Нет флипа и перепозиционирования при скролле.
5. `formatDateDisplay` подставляет `new Date()` для пустых `from`/`to`, поэтому пустой период визуально равен «сегодня».
6. Хардкод цветов (`#DDF1FC`, `#006FBA`, `#1A3747`) вместо токенов `--willykit-colors-*`; стили сосредоточены в inline-стилях компонентов.
7. Нет тестов на `utils.ts` (`formatDateTime`, `buildCalendar`, `parseSafeDate`) при требовании Vitest для чистой логики.
8. `isDateTime` прокидывается в `DayPickerPeriod`, но не используется; `TimePicker` применяет `@ts-ignore` и индекс `children[+value]`.

## 5. Рецепты расширения

1. Новая опция пикера → поле в `DataRangeProps`/`MonthDataRangeProps` → проброс через все входные инпуты → гейт, проверяющий поведение.
2. Новая чистая функция → `utils.ts` + Vitest рядом (`*.test.ts`) + реэкспорт в `index.ts`, если она нужна снаружи.
3. Новая зона базы → `basis.modules` в брифе → `track.cjs --update "baseline"` → строка в CHANGELOG и реестр эволюции.
4. Смена визуального контракта → сначала `references/contracts.md`, затем компонент и CSS; цвета — через токены.

## 6. Definition of done

- `forge check` зелёный, baseline актуален, CHANGELOG получил строку.
- Контракт отражает фактическое поведение; расхождение — дефект, а не долг.
- Прогнаны гейты по возрастанию стоимости; мутации props и сравнения без года не добавлены.
