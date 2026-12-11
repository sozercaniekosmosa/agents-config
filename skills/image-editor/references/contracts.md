# Контракт навыка «Графический редактор изображений»

Справочник для правок: что где лежит, что публично, что нельзя ломать.
Протокол, опознание и автономия — `../SKILL.md`.

## 1. База и владельцы

| Путь | Ответственность | Владелец контракта |
| --- | --- | --- |
| `src/components/editor/image/` | полноэкранный редактор: модалка, холст, тулбар, панели, вложенные диалоги | навык |
| `src/components/editor/image/hooks/` | Fabric-цикл, инструменты, слои, история, генерация, сохранение, bg removal | навык |
| `src/components/editor/image/services/` | чистые алгоритмы и Zod-границы без React | навык |
| `src/ai/canvas/` | сборка и конвертация изображений, layout/render/export | навык |
| `src/ai/backgroundRemoval/` | BiRefNet в Web Worker: RPC-клиент, сервис, alpha, типы | навык |

Зависимости без права правки: `src/ai/image` (Image Service), `src/store/useAssetStore.ts`, `src/store/useGenerationStore.ts`, `src/store/useTreeStore.ts`, `src/shared/ui` (модалки, диалоги, кнопки).

## 2. Публичные точки входа

- Barrel: `src/components/editor/image/index.ts` — `ImageEditorModal`, `ImageEditorCanvas`, `ImageEditorToolbar`, `ImageEditorRightPanel`, `ImageEditorBottomPromptPanel`, `LayersTab`, `SourcesTab`, `PromptsTab`, `ImageSaveModal`, `dimensionPresets`, `aiModeService`.
- `ImageEditorModalProps`: `isOpen`, `onClose`, `nodeId`, `sourceType: 'entity' | 'card_asset'`, `sourceAssetId`, `initialFileName`, `initialEntityId`, `initialEntityName`, `initialImageUrl`, `initialProjectJson`, `sceneEntities`, `onSaved`.
- `ImageEditorSavePayload`: `pngDataUrl`, `projectJson`, `sourceType`, `target`, `entityId`, `assetId`, `sourceAssetId`, `saveMode: 'new' | 'replace'`, `fileName`, `nodeId`.
- `Canvas`-операции: `mergeBase64Images(MergeImagesOptions)`, `convertImageFormat(ConvertImageOptions)`; опции валидируются Zod-схемами `ai/canvas/types.ts`.
- Удаление фона: `backgroundRemovalService` + `BgRemovalOptions` (`quality`, `edgeSharpness`, `cleanHalo`, `fillHoles`, `sensitivity`, `edgeOffset`, `feather`, `signal`, `onProgress`); прогресс — `BgRemovalProgress` (`stage: download | inference`).
- Промпт: `extractEditorStateFlags`, `resolveEditorStateKey`, `buildPromptByEditorState`, `buildEditorAiPrompt`, `analyzeEditorAiMode`, `createReferenceCollage`, `exportSketchComposite`, `resolveReferenceCollageImageIndex`, `resolveClosestAspectRatio`.
- Экспорт: `exportCanvasPng`, `exportCanvasJson`; границы — `parseCanvasProjectJson`, `dndSourcePayloadSchema`.

## 3. Слои и состояние

| Зона | Файлы | Правило |
| --- | --- | --- |
| Холст | `ImageEditorCanvas.tsx` + `hooks/useCanvasInit.ts` | владеет экземпляром Fabric, размерами контейнера и корневыми событиями |
| Инструменты | `useCanvasTools.ts`, `useCanvasDrawing.ts` | активный инструмент и растровые жесты; временные пути не попадают в историю до коммита |
| Слои | `useCanvasLayers.ts`, `LayersTab.tsx`, `layerClipboardService.ts` | порядок, видимость, замок, переименование, клон; список — наружу через `onLayersChange` |
| История | `useCanvasHistory.ts` | двойной стек (холст + кадр), лимиты 25 / 48 МБ, очередь undo/redo |
| Viewport | `useCanvasViewport.ts`, `useCanvasHotkeys.ts` | зум, панорама, шахматный фон; камера восстанавливается после `loadFromJSON` |
| Промпт | `useImageEditorPrompts.ts`, `PromptsTab.tsx` | поля карточки, дебаунс-автосейв в SQLite, компиляция промпта |
| Генерация | `useImageEditorGeneration.ts` | подтверждение замены, вызов `generateImage`, вставка слоя результата |
| Сохранение | `useImageEditorSave.ts`, `ImageSaveModal.tsx`, `exportService.ts` | PNG + project JSON, выбор «новый / заменить» |
| Источники | `SourcesTab.tsx`, `sources-tab/*` | группы ассетов проекта, DnD в холст, hover-превью |
| Фон | `useBgRemovalFlow.ts`, `BgRemovalSettingsModal.tsx`, `BgRemovalProgressModal.tsx` | настройки, прогресс, отмена |

## 4. Режимы промпта

| `img` | `ref` | `area` | Режим | Что уходит в промпт |
| --- | --- | --- | --- | --- |
| 0 | 0 | 0 | генерация | текст карточки + стиль |
| 0 | 1 | 0 | генерация по референсу | референсы без координат |
| 1 | 0 | 0 | редактирование базовое | базовая композиция + требование карточки |
| 1 | 0 | 1 | редактирование локальное | координаты целевой области |
| 1 | 1 | 0 | редактирование по референсу | координаты референс-слоёв |
| 1 | 1 | 1 | редактирование комбинированное | координаты референсов и области |
| 0 | 0/1 | 1 | запрещено | область без базового изображения |

- `edit` не участвует в решении (дублируется флагами выше).
- Нижний слой может быть референсом: тогда `img = 0`; если все видимые слои — референсы, режим принудительно «генерация».
- Скрытый референс не попадает в промпт: показ/скрытие пересобирает промпт без правки полей карточки.
- Стиль и референсы остаются в промпте даже при пустых/отключённых полях сцены (style-only допустим).
- «Требования к генерации» — значение поля карточки (`requirementsOverride`), а не блок шаблона; для raw-промптов шаблон по-прежнему генерирует блок.
- Индекс референса в тексте — фактический слот: `isMixed ? 2 : 1`.

## 5. Схема истории и JSON

| Правило | Проверка |
| --- | --- |
| Все `__*` поля сериализуются | `CANVAS_CUSTOM_PROPERTIES` в `types.ts` |
| `cropRect` не входит в снимки | фильтр `!o.__isCropRect` в `useCanvasHistory` |
| Лимит снимков | `MAX_HISTORY_ENTRIES = 25`, `MAX_HISTORY_BYTES = 48 МБ` |
| Отказ `loadFromJSON` не блокирует историю | сброс `isUndoRedoActionRef` в `finally`, очередь undo/redo |
| Слой «Основа сцены»/композит не дублируется | строгая десериализация `projectJson`, фильтрация запечённых слоёв |
| Кадрирование сохраняет слои | `executeCanvasCrop` сдвигает координаты на `-sLeft/-sTop` (минимумы кадра) |
| Восстановление камеры | сохранение `vpt` и `zoom` до `loadFromJSON`, `setViewportTransform` после |

## 6. Ловушки с приватными деталями

- `FabricImage` (v7) и `multiplier: 1` в `TDataUrlOptions` — иначе тип не собирается и экспорт теряет масштаб.
- Растр активного слоя: `ctx.globalCompositeOperation = 'destination-out'` для ластика; вектор поверх не делает прозрачность.
- `after:render`: проверять `ctx !== canvas.getContext()` и очищать `canvas.clearContext(canvas.contextTop)`; иначе фантомные контуры.
- Crop: `hasBorders`/`borderDashArray` вместо геометрического `strokeWidth`, origin фиксирован, `getCoords()` даёт экстремумы вершин.
- `setDimensions`: `renderAll` синхронно + компенсация `vpt[4]/vpt[5]` на `deltaW/2`/`deltaH/2`, `.canvas-container` с абсолютной фиксацией.
- DnD: точка сцены через инверсию `viewportTransform` от `upperCanvasEl` + `fImg.setCoords()`; превью — in-memory canvas.
- Промпт-панель: `entityId` вместо `nodeId` контейнера, `parent_id || parentId`, отдельная выборка `scene_setting`/`scene_events`/`scene_entities`.
- Дубли промпта: `isAlreadyRenderedPrompt` в `useImageEditorPrompts`; `templateType` очищается после рендера.
- Размер слоя: исходный `__baseAspectRatio` в ref; пересчёт от промежуточного `w=1` схлопывает пропорцию в 1:1.
- Unsaved: проверка строго `historyStatus.canUndo`; `initHistory`/`resetHistory` на монтировании и загрузке.
- `optimizeDeps.include: ['fabric']` в `vite.config.ts`; иначе dev-ленивый импорт даёт 504.
- Hover-превью источников: глобальные capture-слушатели scroll/wheel; декомпозиция на `sources-tab/*`.

## 7. Рецепты расширения

1. **Новый инструмент**: значение в `ImageEditorTool` → настройки в `useCanvasTools` → жест в `useCanvasDrawing` → кнопка в `ImageEditorToolbar` → строка в `editor-states.md`, если меняет промпт-флаги.
2. **Новый сервис**: чистый модуль в `services/` (без React) → Zod-схема в `schemas.ts`, если есть внешние данные → экспорт через `index.ts`, если нужен снаружи модуля.
3. **Новое служебное поле Fabric**: поле в `CustomFabricProps` → `CANVAS_CUSTOM_PROPERTIES` → проверка сериализации в истории и JSON.
4. **Новый промпт-режим**: таблица в `editor-states.md` → `EditorStateKey` → ветка `buildPromptByEditorState` → `prompt-conditions.json` (`version`, `description`).
5. **Новое расширение фона**: поле в `BgRemovalOptions` → `bgRemovalRequestPayloadSchema` → обработчик `worker.ts` → контроль в `BgRemovalSettingsModal`.
6. **Новый вложенный диалог**: `EditorModalsHost` + стек модалок + прогресс/отмена; Esc не должен доходить до редактора.

## 8. Definition of done

- `forge check` зелёный, `track.cjs --check` без дрейфа, CHANGELOG получил строку.
- `tsc --noEmit` и `npm run arch:check` зелёные; правки `src/**` не тянут импорты вверх по DAG.
- При изменении промпта — `prompt-conditions.json` обновлён; при новом сервисе — `services/guide.md` и `index.ts`.
- Новый подтверждённый дефект — строка в `TROUBLESHOOTING.md` модуля и ловушка в этом контракте.
