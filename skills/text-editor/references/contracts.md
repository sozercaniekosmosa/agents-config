# Контракт навыка «Текстовый редактор документа»

Справочник для правок: что где лежит, что публично, что нельзя ломать.
Разделы между маркерами `GEN:…` перерисовывает `scripts/selfupdate.cjs` по фактам кода —
руками их не правят. Протокол и автономия — `../SKILL.md`.

## 1. База

<!-- GEN:BASE:START -->
| Файл | Назначение (шапка файла) |
| --- | --- |
| `src/components/editor/document/blocks/BlockCell.tsx` | Ячейка блока документа (TASK-doc-03): контур выбора, тулбар, ручки размера и содержимое вида. Вынесена из BlockList, чтобы список уровня был механико… |
| `src/components/editor/document/blocks/BlockHeightResizeHandle.tsx` | Ручка высоты блока (ADR-0015, ADR-0037): нижний край выбранного контейнера или таблицы, курсор row-resize. Жест обрабатывает вызывающий слой (useCont… |
| `src/components/editor/document/blocks/BlockList.tsx` | Список блоков уровня (TASK-doc-03): сетка 12 колонок у корня и мозаика «Заполнителя» внутри контейнера, приём перетаскивания и раскладка уровня. Сама… |
| `src/components/editor/document/blocks/BlockPlaceholder.tsx` | Пустое состояние документа (TASK-doc-03): подсказка и вход в сборку каркаса из дерева проекта. Саму сборку реализует TASK-doc-08, кнопка вызывает её… |
| `src/components/editor/document/blocks/BlockRenderer.tsx` | Роутинг блоков документа по виду (TASK-doc-03). Виды блоков приходят из своих задач (TASK-doc-04…06) с единым контрактом props: выбор и режим просмот… |
| `src/components/editor/document/blocks/BlockResizeHandle.tsx` | Ручка ширины блока (TASK-doc-03): правый край выбранного блока, курсор col-resize. Жест обрабатывает useBlockResize, компонент отвечает только за вид… |
| `src/components/editor/document/blocks/BlockToolbar.tsx` | Тулбар выбранного блока (TASK-doc-03): выравнивание содержимого, ширина картинки, порядок в родителе, дублирование и удаление. Показывается над блоко… |
| `src/components/editor/document/blocks/ContainerBlock.tsx` | Контейнер документа (TASK-doc-06): необязательный заголовок, панель раскладки содержимого и собственный уровень блоков-ячеек. Вложенный список строит… |
| `src/components/editor/document/blocks/ContainerDropZone.tsx` | Зона приёма блоков в пустом контейнере (TASK-doc-06): пунктирная область min-h-24, подсветка допустимого дропа и подсказка о запрете вложенности на п… |
| `src/components/editor/document/blocks/ContainerLayoutControls.tsx` | Панель раскладки содержимого контейнера: у контейнера один режим — мозаика «Заполнителя» (ADR-0015), поэтому настраиваются только высота frame, поряд… |
| `src/components/editor/document/blocks/documentBlocksContext.tsx` | Контекст слоя блоков (TASK-doc-03): режим просмотра, действия над деревом и состояние переноса/ресайза доступны на любой глубине вложенности, поэтому… |
| `src/components/editor/document/blocks/fillImageFrame.ts` | Кадр картинки внутри ячейки «Заполнителя» (ADR-0015, ADR-0021): сколько панели занимает картинка, по какому краю она стоит и как вписывается видимая… |
| `src/components/editor/document/blocks/ImageBlock.tsx` | Блок изображения документа (TASK-doc-05): миниатюра ассета проекта, подпись, карандаш в левом верхнем углу, собственный размер картинки, неразрушающе… |
| `src/components/editor/document/blocks/ImageBlockActions.tsx` | Кнопки изображения документа: графический редактор, режим кадрирования и сброс кадрирования. Вертикальный оверлей у левого верха кадра: места в поток… |
| `src/components/editor/document/blocks/ImageBlockLightbox.tsx` | Lightbox блока изображения (TASK-doc-05): переиспользует общий ImageViewerModal (зум, стрелки, Esc только верхнего слоя — ADR-0005). Список — все изо… |
| `src/components/editor/document/blocks/imageBlockPresentation.ts` | Подача кадра блока изображения: рамка картинки, положение исходника внутри неё и классы оформления. Чистая функция, потому что здесь сходится всё, чт… |
| `src/components/editor/document/blocks/ImageCaption.tsx` | Подпись изображения документа (ADR-0014): в редакторе это служебный оверлей у низа картинки — места в раскладке она не занимает и видна у выбранного… |
| `src/components/editor/document/blocks/imageCropGeometry.ts` | Геометрия кадра кадрирования для блока изображения: видимая рамка, положение исходника внутри неё и прямоугольник наложения. Чистый перевод чисел дом… |
| `src/components/editor/document/blocks/ImageCropOverlay.tsx` | Наложение кадрирования изображения (неразрушающая подрезка). Рамка наложения — уже результат: кадр показывает видимую часть исходника, а срезанное вы… |
| `src/components/editor/document/blocks/MarqueeSelection.tsx` | Рамка выделения блоков (ADR-0043): протяжка по пустому холсту выбирает все попавшие объекты. Жест рисует прямоугольник напрямую в DOM и не поднимает… |
| `src/components/editor/document/blocks/SelectionFrame.tsx` | Один прямоугольник вокруг набора выбранных блоков (ADR-0043): группа читается сразу, а не по контурам каждой ячейки. Оверлей пишет left/top/width/hei… |
| `src/components/editor/document/blocks/SourceBadge.tsx` | Бейдж провенанса источника (TASK-doc-04): откуда пришёл текст блока, изменился ли источник и доступны ли «перейти к источнику» / «обновить из источни… |
| `src/components/editor/document/blocks/sourceState.ts` | Состояние провенанса источника (TASK-doc-04): «источник изменён» и «источник удалён» вычисляются по текущему тексту узла дерева (ADR-0004, ADR-0008).… |
| `src/components/editor/document/blocks/table/index.ts` | Публичный контракт подмодуля таблицы документа (ADR-0037): вид блока, ячейка, плашки и жесты. Собран баррелем, поэтому внешние импорты не зависят от… |
| `src/components/editor/document/blocks/table/TableBlock.tsx` | Таблица документа (ADR-0037): сетка ячеек, ручки границ, плашка общих параметров и плашка выделения. Вид блока, а не режим контейнера: у контейнера о… |
| `src/components/editor/document/blocks/table/TableCell.tsx` | Ячейка таблицы документа (ADR-0037): регион объединения с содержимым «текст или изображение». Продолжения объединения не рендерятся: якорь накрывает… |
| `src/components/editor/document/blocks/table/TableCellPlate.tsx` | Плашка выделения ячеек (ADR-0037): объединение и разъединение региона, вставка и удаление строк и столбцов, очистка содержимого. Кнопка объединения о… |
| `src/components/editor/document/blocks/table/TableControls.tsx` | Плашка общих параметров таблицы (ADR-0037): отступ между ячейками, внутренний отступ, радиус скругления ячейки и добавление строк и столбцов. Один па… |
| `src/components/editor/document/blocks/table/tableGridStyle.ts` | Геометрия сетки таблицы в CSS (ADR-0037): ширины столбцов в долях, высоты строк — в пикселях от замера ширины таблицы. Домен считает проценты, UI пер… |
| `src/components/editor/document/blocks/table/useElementAspect.ts` | Пропорция ячейки таблицы для содержимого-картинки (ADR-0037): подрезанное изображение вписывается в прямоугольник ячейки, поэтому его пропорция должн… |
| `src/components/editor/document/blocks/table/useTableCellResize.ts` | Жест ручек таблицы (ADR-0037): одна активная ручка на границе столбца или строки, живое превью до pointerup и один шаг истории на отпускание. Пиксели… |
| `src/components/editor/document/blocks/table/useTableCellSelection.ts` | Выделение ячеек таблицы (ADR-0037): клик выбирает одну, Ctrl/⌘+ЛКМ добавляет, Shift+ЛКМ тянет диапазон. Хранится прямоугольником слотов в сторе рядом… |
| `src/components/editor/document/blocks/table/useTableMetrics.ts` | Замер таблицы для геометрии сетки (ADR-0037): ширина frame в пикселях и фактические границы строк. Строка задана высотой в процентах ширины таблицы,… |
| `src/components/editor/document/blocks/table/useTableRowTextFit.ts` | Высота строки таблицы по её тексту (ADR-0042): строка задана долей ширины таблицы, а текст не имеет физической пропорции — домен планирует высоту, но… |
| `src/components/editor/document/blocks/TextBlock.tsx` | Текстовый блок документа (TASK-doc-04): в покое — отрендеренный Markdown, вход в разметку — двойной клик по тексту (или Enter на выбранном блоке). Вы… |
| `src/components/editor/document/blocks/TextBlockEditor.tsx` | Режим разметки текстового блока (TASK-doc-04): textarea с авто-ростом, моноширинным шрифтом и собственной ручкой высоты. Сохранение с дебаунсом 400 м… |
| `src/components/editor/document/build/buildDocumentFromTree.ts` | Сборка каркаса документа из дерева проекта (TASK-doc-08, ADR-0008): чистый модуль без React, стора и DOM, поэтому его поведение проверяется без брауз… |
| `src/components/editor/document/build/useBuildFromTree.ts` | Действие «Собрать из дерева» (TASK-doc-08, ADR-0008): подтверждение с числом добавляемых блоков, один шаг локальной истории и отчёт «добавлено / проп… |
| `src/components/editor/document/DocumentEditorModal.tsx` | Хост полноэкранного редактора документа: полноэкранный Modal, хедер, зона блоков, правая панель источников, футер и мостик к стору (открытие, автосей… |
| `src/components/editor/document/export/cropImageSource.ts` | Запекание подрезки для экспорта: в редакторе подрезка неразрушающая, но в скачанном файле видимая область должна быть настоящей картинкой. Здесь она… |
| `src/components/editor/document/export/documentOutline.ts` | Плоская раскадровка документа для экспорта (TASK-doc-08, ADR-0007): контейнеры разворачиваются на месте в заголовки уровней, блоки — в текст и изобра… |
| `src/components/editor/document/export/exportFileName.ts` | Имя файла экспорта (TASK-doc-08, ADR-0007, ADR-0038): `<slug названия>-<YYYY-MM-DD>.html` и скачивание готового Blob без сервера. Слуг строится из лю… |
| `src/components/editor/document/export/exportFormat.ts` | Формат экспорта документа (ADR-0007, ADR-0038). Тип живёт в модуле экспорта, чтобы и хедер, и оркестратор скачивания ссылались на один контракт без ц… |
| `src/components/editor/document/export/exportHtml.ts` | Экспорт документа в один самодостаточный HTML-файл (TASK-doc-08, ADR-0007): изображения встраиваются data URL, стили — инлайн `<style>`, поэтому файл… |
| `src/components/editor/document/export/htmlEscape.ts` | Экранирование для самодостаточного HTML-экспорта (TASK-doc-08): страница собирается строкой, поэтому любой пользовательский текст проходит здесь, а н… |
| `src/components/editor/document/export/markdownToHtml.ts` | Markdown → HTML для экспорта (TASK-doc-08, ADR-0007): используется безопасный блочный парсер shared (без dangerouslySetInnerHTML), а здесь деревья ра… |
| `src/components/editor/document/export/useDocumentExport.ts` | Оркестратор экспорта документа (TASK-doc-08, ADR-0007): собирает карту ассетов проекта, вызывает выбранный формат, скачивает готовый Blob и переводит… |
| `src/components/editor/document/footer/DocumentFooter.tsx` | Футер текстового редактора: метрики документа, масштаб окна и статус сохранения (ADR-0006). |
| `src/components/editor/document/footer/DocumentZoomControl.tsx` | Масштаб окна документа в футере (ADR-0022): «−», проценты и «+». Масштаб — состояние просмотра, а не дерево: он не пишется в настройки документа и не… |
| `src/components/editor/document/header/AddBlockButtons.tsx` | Добавление блоков из шапки: текст, изображение и таблица отдельными кнопками (ADR-0006) и «Собрать из дерева» — каркас акт → сцена → событие (TASK-do… |
| `src/components/editor/document/header/DocumentHeader.tsx` | Хедер текстового редактора: название, история, режим просмотра, кнопки блоков, вставка из источника, экспорт, настройки документа и закрытие редактор… |
| `src/components/editor/document/header/DocumentSettingsModal.tsx` | Модальное окно настроек документа (ADR-0006): ширина полосы, сетка колонок и автосохранение. Это отдельный слой поверх редактора, а не всплывающий по… |
| `src/components/editor/document/header/ExportMenu.tsx` | Экспорт документа (ADR-0007, ADR-0038): единственный формат — самодостаточный HTML с встроенными data URL. Markdown снят: таблица с объединёнными яче… |
| `src/components/editor/document/header/usePopoverDismiss.ts` | Единое поведение всплывающих панелей хедера: закрытие по клику вне, Esc, а также по скроллу, колесу и началу перетаскивания (правило проекта). |
| `src/components/editor/document/hooks/documentDeleteConfirm.ts` | Подтверждение удаления содержания документа. Действия слоя остаются синхронными, а диалог живёт в UI-обёртке: undo возвращает шаг, но сам факт потери… |
| `src/components/editor/document/hooks/documentDomGuards.ts` | Охранники ввода редактора документа: где сейчас фокус и не перекрыт ли редактор посторонним диалогом. Вынесены из useDocumentHotkeys, потому что те ж… |
| `src/components/editor/document/hooks/documentDropGeometry.ts` | Геометрия переноса в документе: замер уровней сетки, группировка полос и индекс вставки под курсором. Модуль работает только с DOM (ни React, ни стор… |
| `src/components/editor/document/hooks/documentScale.ts` | Экранный масштаб элемента документа (ADR-0022): transform масштаба увеличивает getBoundingClientRect, но не clientWidth/offsetWidth/offsetHeight. Жес… |
| `src/components/editor/document/hooks/documentSelectionGeometry.ts` | Геометрия выделения блоков (ADR-0043): всё, что считается по DOM для рамки протяжки и объединённого контура набора. Модуль знает только DOM и идентиф… |
| `src/components/editor/document/hooks/documentTreeOps.ts` | Чистые операции над деревом документа (TASK-doc-03…07): поиск родителя и позиции вставки, лимиты вложенности, клонирование поддерева, выравнивание ши… |
| `src/components/editor/document/hooks/documentViewportEvent.ts` | Событие «геометрия окна документа изменилась» (ADR-0022). Окно больше не прокручивается нативно: масштаб и панорама двигают содержимое transform-пере… |
| `src/components/editor/document/hooks/fillTextMinHeight.ts` | Нижний предел высоты frame «Заполнителя» по тексту ячеек (ADR-0041): текст не имеет собственной пропорции и не прокручивается внутри панели, поэтому… |
| `src/components/editor/document/hooks/useBlockDrag.ts` | Перенос блоков документа (TASK-doc-03): pointer events, порог начала движения, замер геометрии уровней не чаще 60 мс, подсветка запрещённого дропа и… |
| `src/components/editor/document/hooks/useBlockResize.ts` | Изменение ширины блока (TASK-doc-03): ручка справа, шаг — одна колонка сетки, живое превью до pointerup (один шаг истории), кламп контейнера по содер… |
| `src/components/editor/document/hooks/useContainerHeightResize.ts` | Высота контейнера-«Заполнителя» (ADR-0015): нижняя ручка, живое превью до pointerup и один шаг истории. Высота хранится в процентах от собственной ши… |
| `src/components/editor/document/hooks/useDocumentAutosave.ts` | Автосохранение документа в SQLite: дебаунс после правки, статус — в футере (ADR-0003). Таймер снимается при закрытии редактора и размонтировании. |
| `src/components/editor/document/hooks/useDocumentEditor/blockPatches.ts` | Правки одного блока документа: чистые функции «дерево + патч → новое дерево», чтобы хук действий оставался механикой истории, а правила слияния полей… |
| `src/components/editor/document/hooks/useDocumentEditor/index.ts` | Публичный контракт слоя действий документа: типы правок и хук единственной точки мутации дерева. Каталог сохранён барьелем, поэтому внешние импорты п… |
| `src/components/editor/document/hooks/useDocumentEditor/tableActions.ts` | Действия таблицы документа (ADR-0037): строки, столбцы, объединение, зазор, размеры и содержимое ячеек. Вынесены из useDocumentEditor, чтобы файл дей… |
| `src/components/editor/document/hooks/useDocumentEditor/tablePatches.ts` | Правки таблицы документа (ADR-0037): строки, столбцы, объединение регионов, зазор и содержимое ячеек. Чистые функции «дерево + правка → новое дерево»… |
| `src/components/editor/document/hooks/useDocumentEditor/types.ts` | Контракт действий редактора документа (TASK-doc-03…07): типы правок блоков и сигнатуры единственной точки изменения дерева. Вынесены из хука, чтобы ф… |
| `src/components/editor/document/hooks/useDocumentEditor/useDocumentEditor.ts` | Действия редактора документа (TASK-doc-03…07): добавление, удаление, дублирование, перенос, ширина и выравнивание блоков, правки содержимого блоков,… |
| `src/components/editor/document/hooks/useDocumentHistory.ts` | Локальная история документа (ADR-0003): снимки дерева в сторе, глубина 50. В глобальный operation_log не пишется: undo документа не трогает дерево кн… |
| `src/components/editor/document/hooks/useDocumentHotkeys.ts` | Горячие клавиши открытого редактора документа: Esc (закрыть с подтверждением), Ctrl+Shift+E (закрыть), Ctrl+Z / Ctrl+Y / Ctrl+Shift+Z — локальная ист… |
| `src/components/editor/document/hooks/useDocumentImageEditor.ts` | Контекст графического редактора для блока изображения (TASK-doc-05): узел-владелец ассета, сущности его сцены и предпросмотр вычисляются по дереву пр… |
| `src/components/editor/document/hooks/useDocumentMetrics.ts` | Метрики футера (ADR-0006): блоки, изображения, слова и знаки, покрытие актов и сцен. Тяжёлый обход дерева мемоизирован: в теле компонента считаются т… |
| `src/components/editor/document/hooks/useDocumentPan.ts` | Панорама окна документа (ADR-0022): зажатый пробел или средняя кнопка мыши превращают перетаскивание в движение содержимого — как «рука» в Photoshop.… |
| `src/components/editor/document/hooks/useDocumentViewport.ts` | Масштаб и панорама окна документа (ADR-0022): свободный холст без собственной прокрутки. Содержимое позиционируется смещением и масштабируется transf… |
| `src/components/editor/document/hooks/useFillPanelResize.ts` | Ручной размер панели мозаики контейнера (ADR-0017): ручки ширины и высоты ячейки, живое превью до pointerup и один шаг истории. Жест переводит авто-р… |
| `src/components/editor/document/hooks/useFillTextMinHeight.ts` | Автоподгон высоты frame «Заполнителя» под текст (ADR-0041): мозаика планирует ячейки по форме картинок и не знает, сколько места займут строки, поэто… |
| `src/components/editor/document/hooks/useFloatingPlateAnchor.ts` | Плавающая плашка контейнера (ADR-0017): плашка «Мозаика» и подпись пустого заголовка не должны уезжать за экран, когда контейнер выше окна. Позиция с… |
| `src/components/editor/document/hooks/useImageAspect.ts` | Размеры картинок для документа: мозаике «Заполнителя» нужна пропорция (ADR-0015), а кадру кадрирования — ещё и пиксели видимой области, поэтому кеш х… |
| `src/components/editor/document/hooks/useImageCropEdit.ts` | Кадрирование картинки в блоке: сдвиг картинки под окном, шаг колеса, живое превью до отпускания и один шаг истории. Ручки краёв не участвуют: видимую… |
| `src/components/editor/document/hooks/useImageCropMode.ts` | Режим кадрирования изображения: состояние кадра и действия режима. Живёт отдельным хуком, потому что блок изображения уже большой: модель кадрировани… |
| `src/components/editor/document/hooks/useImageWidthResize.ts` | Изменение ширины картинки внутри блока (TASK-doc-05): ручка в правом нижнем углу картинки, живое превью до pointerup и один шаг истории. Размер карти… |
| `src/components/editor/document/hooks/useNumberFieldWheel.ts` | Колесо над числовым полем меняет значение шагом поля: один жест для всех числовых параметров документа (кегль, зазоры таблицы, высота контейнера). Ре… |
| `src/components/editor/document/index.ts` | Публичный контракт модуля «текстовый редактор документа». Фундамент домена (типы, Zod-схемы, геометрия, упаковка полос) живёт в слое shared: его испо… |
| `src/components/editor/document/sources/documentSources.ts` | Сборка дерева источников для правой панели (TASK-doc-07) и признаков вставки. Модуль чистый: ни React, ни стор, ни слой db — структуры узла и ассета… |
| `src/components/editor/document/sources/sourceDrag.ts` | Контракт перетаскивания источника из правой панели в документ (TASK-doc-07). payload кладётся в dataTransfer под собственным MIME: так зона блоков от… |
| `src/components/editor/document/sources/SourceImageRow.tsx` | Строка изображения источника (TASK-doc-07): миниатюра ассета карточки «Концепт-арты» события или сцены с тем же object-cover поведением, что и в гале… |
| `src/components/editor/document/sources/SourcesPanel.tsx` | Правая зона редактора документа (TASK-doc-07): дерево источников акт → сцена → событие, поиск по названиям, счётчики «вставлено / всего», ресайз шири… |
| `src/components/editor/document/sources/SourcesTree.tsx` | Дерево источников (TASK-doc-07): акт → сцена → событие, свёрнутость узлов хранится в settings.collapsedSources, поиск подсвечивает названия, пустые с… |
| `src/components/editor/document/sources/SourceTextRow.tsx` | Строка текста источника (TASK-doc-07): превью поля «Литературное описание события», «+» в конец выбранного контейнера и drag-хэндл для вставки в пози… |
| `src/components/editor/document/sources/sourceTypes.ts` | Контракты правой панели источников (TASK-doc-07): тексты поля «Литературное описание события» и изображения карточек «Концепт-арты» — события и самой… |
| `src/components/editor/document/sources/useDocumentSources.ts` | Хук правой панели источников (TASK-doc-07): дерево акт → сцена → событие из узлов дерева проекта и ассетов карточки «Концепт-арты», плюс признаки уже… |
| `src/components/editor/document/sources/useSourceDrop.ts` | Приём источника из правой панели в документ (TASK-doc-07): зона блоков читает собственный MIME перетаскивания, считает позицию вставки по геометрии у… |
| `src/components/editor/document/sources/useSourceInsert.ts` | Действия вставки источника в документ (TASK-doc-07): «+» добавляет в конец выбранного контейнера (ADR-0006), перетаскивание — в позицию под курсором.… |
| `src/components/editor/document/sources/useSourcePanelResize.ts` | Ширина правой панели источников (TASK-doc-07): ручка на левом краю, живое превью до pointerup и одна запись в settings.sourcesPanelWidth по завершени… |
| `src/db/document.ts` | Репозиторий документа проекта: единственный владелец SQL-доступа к таблице documents (ADR-0003). RPC-контракт слоя: document_get / document_save / do… |
| `src/shared/document/index.ts` | Публичный контракт домена документа: типы, Zod-схемы, геометрия и упаковка полос. |
| `src/shared/document/layout/blockConstraints.ts` | Геометрия документа (ADR-0002): лимит вложенности контейнеров, кламп ширины блока и санитарная обработка порядка (циклы, дубли, осиротевшие ссылки). |
| `src/shared/document/layout/documentViewport.ts` | Окно документа: свободный холст, масштаб и точка, вокруг которой он меняется (ADR-0022). Чистая геометрия: DOM, React и стор модулю недоступны, поэто… |
| `src/shared/document/layout/fillMosaicPlan.ts` | Планирование полос мозаики «Заполнителя» (ADR-0015): разбиение детей на полосы и стоимость варианта. Модуль чистый и внутренний для layout: он знает… |
| `src/shared/document/layout/fillPanelPlacement.ts` | Размещение панели в ручной раскладке «Заполнителя» (ADR-0018): объект, попавший в контейнер с ручными размерами, встаёт в полосу рядом с соседями, а… |
| `src/shared/document/layout/imageCrop.ts` | Геометрия неразрушающего кадрирования изображения: модель — «картинка под окном». Края подрезки не хранятся, а выводятся из масштаба и сдвига: видима… |
| `src/shared/document/layout/imageCropZoom.ts` | Масштаб кадрирования: приведение значения и шаг колеса с опорой на точку кадра под курсором. Модуль чистый: видимая доля исходника, запас сдвига и до… |
| `src/shared/document/layout/imageRowFit.ts` | Подгонка изображений под полосу сетки (ADR-0035): при добавлении картинки в корневую полосу, где уже есть изображения, ширины всех изображений полосы… |
| `src/shared/document/layout/packDocumentRows.ts` | Упаковка блоков в полосы сетки (ADR-0002). Чистый модуль без DOM. Семантика: блоки идут в порядке массива order; полоса набирается подряд идущими бло… |
| `src/shared/document/layout/packFillMosaic.ts` | Мозаика «Заполнителя» (ADR-0015): дети контейнера укладываются полосами, как панели комикса, и заполняют его прямоугольник целиком. Модуль чистый, бе… |
| `src/shared/document/layout/rowAlignment.ts` | Выравнивание полосы сетки документа (ADR-0002, ADR-0021). Блок всегда занимает свои колонки: `justify-self` не используется, иначе ячейка сужалась до… |
| `src/shared/document/layout/tableModel.ts` | Модель таблицы документа (ADR-0037): слот-сетка ячеек, объединение регионов, строки и столбцы. Чистые функции без React и стора: ими пользуются схема… |
| `src/shared/document/layout/tableStructure.ts` | Структура таблицы документа (ADR-0037): строки, столбцы, их размеры, зазор и содержимое ячеек. Отделено от модели слот-сетки: модель отвечает за норм… |
| `src/shared/document/schema.ts` | Zod-схемы документа: ACL-граница JSON из SQLite и любых внешних payload. Невалидное поле заменяется безопасным дефолтом, невалидный блок отбрасываетс… |
| `src/shared/document/sourceHash.ts` | Хэш снимка источника (ADR-0004): нужен только для ответа «источник изменился», поэтому детерминированный, синхронный и без Web Crypto. |
| `src/shared/document/types.ts` | Доменные типы документа (полноэкранный текстовый редактор). Живут в листовом слое shared: их используют и стор, и слой db (JSON-граница), поэтому тип… |
| `src/store/useDocumentStore.ts` | Стор полноэкранного редактора документа: открытое дерево блоков, локальная история действий (ADR-0003) и статус записи в SQLite для футера. |
<!-- GEN:BASE:END -->

Слои: `components → store → db → shared`; `shared` листовой (React, стор и db ему недоступны).
Домен обязан жить в `src/shared/document`, потому что стор и db импортируют его.

## 2. Модель данных (`@/shared/document`)

<!-- GEN:DATA:START -->
### Союзы типов

| Тип | Значения |
| --- | --- |
| `BlockAlign` | 'left' \\| 'center' \\| 'right' \\| 'stretch' |
| `BlockKind` | 'text' \\| 'image' \\| 'container' \\| 'table' |
| `BlockLevel` | 0 \\| ContainerDepth |
| `ContainerDepth` | 1 \\| 2 \\| 3 \\| 4 \\| 5 |
| `DocumentSaveStatus` | 'saved' \\| 'saving' \\| 'error' |
| `DocumentWidth` | 'narrow' \\| 'medium' \\| 'wide' |

### Константы контракта

| Константа | Значение |
| --- | --- |
| `BLOCK_COLS` | 12 |
| `BLOCK_TRACKS_PER_COL` | 2 |
| `CONTAINER_HEIGHT_MIN` | 5 |
| `DEFAULT_CONTAINER_HEIGHT` | 60 |
| `DEFAULT_DOCUMENT_FONT_PX` | 14 |
| `DEFAULT_FILL_PANEL_HEIGHT` | 50 |
| `DEFAULT_FILL_PANEL_WIDTH` | 100 |
| `DEFAULT_IMAGE_CROP_PAN` | 0.5 |
| `DEFAULT_IMAGE_WIDTH` | 100 |
| `DEFAULT_SOURCES_PANEL_WIDTH` | 320 |
| `DEFAULT_TABLE_COLS` | 2 |
| `DEFAULT_TABLE_COLUMN_WIDTH` | 50 |
| `DEFAULT_TABLE_GAP` | 0.6 |
| `DEFAULT_TABLE_PADDING` | 0.5 |
| `DEFAULT_TABLE_RADIUS` | 0.25 |
| `DEFAULT_TABLE_ROW_HEIGHT` | 25 |
| `DEFAULT_TABLE_ROWS` | 2 |
| `DOCUMENT_AUTOSAVE_DELAY_MS` | 2500 |
| `DOCUMENT_FONT_MAX_PX` | 24 |
| `DOCUMENT_FONT_MIN_PX` | 10 |
<!-- GEN:DATA:END -->

- Провенанс: `BlockSourceRef` хранит `nodeId`, `fieldKey`, `capturedAt` и `capturedHash`; удалённый узел — «источник удалён», изменённый хэш — «источник изменён».
- Граница валидации: `documentTreeSchema`, `assertDocumentTree`, `parseDocumentTree` (битый JSON → `null`), `serializeDocumentTree`, `createEmptyDocumentTree`.
- Геометрия: `packDocumentRows` — упаковка полос с частично заполненной последней; `packFillMosaic` — мозаика «Заполнителя» (полосы, общий масштаб, допуск обрезки; ветка явных панелей по `size`); `clampSpan`; `clampContainerHeight`; `clampFillPanelWidth`; `clampFillPanelHeight`; `clampBlockFillSize`; `canNestContainer`; `childContainerDepth`; `containerSpanFloor`; `clampContainerSpan`; `normalizeDocumentTree`.

## 3. Стор (`@/store`)

<!-- GEN:STORE:START -->
- Состояние: `isOpen`, `projectId`, `tree`, `selectionId`, `selectedIds`, `cropEditingId`, `tableSelection`, `history`, `historyIndex`, `saveStatus`, `lastSavedAt`, `savedTree`, `sourcesPanelWidth`, `sourceFocus`.
- Действия: `open`, `close`, `load`, `save`, `setTree`, `undo`, `redo`, `selectBlock`, `selectBlocks`, `toggleBlockSelection`, `setCropEditing`, `setTableSelection`, `focusSource`, `setSourcesPanelWidth`.
- Селекторы: `selectCanRedo`, `selectCanUndo`, `selectHasUnsavedChanges`.
<!-- GEN:STORE:END -->

- `savedTree` — снимок, лежащий в SQLite: сравнение по ссылке, поэтому каждая правка обязана давать новое дерево.
- Локальная история в `operation_log` не пишется; `setTree(tree, { history: false })` меняет дерево без шага истории.

## 4. db (`@/db`)

<!-- GEN:DB:START -->
### RPC слоя db

| Функция | Файл |
| --- | --- |
| `documentGet` | `src/db/document.ts` |
| `documentSave` | `src/db/document.ts` |
| `documentReset` | `src/db/document.ts` |

### Таблица `documents`

| Колонка | Тип |
| --- | --- |
| `id` | TEXT |
| `project_id` | TEXT |
| `title` | TEXT |
| `blocks_json` | TEXT |
| `updated_at` | INTEGER |
<!-- GEN:DB:END -->

- Документ один на проект: upsert по `doc_<projectId>`, `updated_at` — время записи.
- `documentGet` отдаёт `null` при отсутствии записи и пустое дерево при битом `blocks_json`.

## 5. Публичные точки входа

<!-- GEN:API:START -->
### Домен: `src/shared/document`

- `layout/blockConstraints.ts`: `canNestContainer`, `childContainerDepth`, `clampBlockFillSize`, `clampContainerHeight`, `clampContainerSpan`, `clampFillPanelHeight`, `clampFillPanelWidth`, `clampImageWidth`, `clampSpan`, `containerSpanFloor` …
- `layout/documentViewport.ts`: `DOCUMENT_PAN_MIN_VISIBLE`, `DOCUMENT_ZOOM_DEFAULT`, `DOCUMENT_ZOOM_MAX`, `DOCUMENT_ZOOM_MIN`, `DOCUMENT_ZOOM_STEP`, `DOCUMENT_ZOOM_WHEEL_SENSITIVITY`, `DocumentPanOffset`, `DocumentZoomAtPointArgs`, `DocumentZoomResult`, `clampDocumentPan` …
- `layout/fillMosaicPlan.ts`: `FRAME_WIDTH`, `LayoutPlan`, `RatioItem`, `RowPlan`, `bestPlan`, `orderVariants`
- `layout/fillPanelPlacement.ts`: `FillPanelPlacement`, `placeFillPanel`
- `layout/imageCrop.ts`: `CropVisibleBase`, `FULL_IMAGE_CROP_BASE`, `FULL_IMAGE_CROP_BOX`, `ImageCropBox`, `ImageCropFitBox`, `ImageCropFrame`, `ImageCropShade`, `ImageCropShades`, `ImageCropSize`, `ImageCropSourceBox` …
- `layout/imageCropZoom.ts`: `ImageCropZoomAnchor`, `setImageCropZoom`, `zoomImageCrop`
- `layout/imageRowFit.ts`: `ImageRowSpans`, `fitImageRowSpans`
- `layout/packDocumentRows.ts`: `packDocumentRows`
- `layout/packFillMosaic.ts`: `FillMosaicCell`, `FillMosaicFit`, `FillMosaicItem`, `FillMosaicLayout`, `FillMosaicOptions`, `FillPanelRow`, `packFillMosaic`, `packFillPanelRows`, `swapFillPanelSize`
- `layout/rowAlignment.ts`: `BLOCK_TRACKS_PER_COL`, `rowAlignOffset`
- `layout/tableModel.ts`: `TableAnchor`, `TableCellAddress`, `TableRect`, `buildTableRows`, `clampTableCellGap`, `clampTableCellPadding`, `clampTableCellRadius`, `clampTableColumnWidth`, `clampTableRowHeight`, `createTableModel` …
- `layout/tableStructure.ts`: `deleteTableColumn`, `deleteTableRow`, `findTableCellOf`, `firstEmptyTableCell`, `insertTableColumn`, `insertTableRow`, `resizeTableColumn`, `resizeTableRow`, `scaleTableRows`, `setTableCellBlock` …
- `schema.ts`: `assertDocumentTree`, `blockSchema`, `blockSourceRefSchema`, `clampDocumentFontSize`, `clampSourcesPanelWidth`, `containerBlockSchema`, `createEmptyDocumentSettings`, `createEmptyDocumentTree`, `documentSettingsSchema`, `documentTreeSchema` …
- `sourceHash.ts`: `hashSourceText`
- `types.ts`: `BLOCK_COLS`, `BLOCK_KIND_LABELS`, `Block`, `BlockAlign`, `BlockFillSize`, `BlockKind`, `BlockLevel`, `BlockSourceRef`, `CONTAINER_FILL_FLOW_LABELS`, `CONTAINER_FILL_FLOW_TITLES` …

### Модуль: `src/components/editor/document`

| Каталог | Файлов | Экспорты |
| --- | --- | --- |
| `.` | 2 | `DocumentEditorModal`, `ImageBlockView`, `TextBlockView` |
| `blocks` | 36 | `BlockCell`, `BlockCellProps`, `BlockHeightResizeHandle`, `BlockHeightResizeHandleProps`, `BlockList`, `BlockListProps` … |
| `build` | 2 | `BuildFromTreeResult`, `BuildFromTreeActions`, `UseBuildFromTreeArgs` |
| `export` | 8 | `DocumentOutlineItem`, `DocumentExportFormat`, `DocumentExportActions` |
| `footer` | 2 | `DocumentFooter`, `DocumentFooterProps`, `DocumentZoomControl`, `DocumentZoomControlProps` |
| `header` | 5 | `AddBlockButtons`, `AddBlockButtonsProps`, `DocumentHeader`, `DocumentHeaderProps`, `DocumentSettingsModal`, `DocumentSettingsModalProps` … |
| `hooks` | 32 | `BLOCK_CELL_SELECTOR`, `BlockDropTarget`, `DOCUMENT_LEVEL_SELECTOR`, `DOCUMENT_ROOT_LEVEL_SELECTOR`, `LevelChild`, `LevelGeometry` … |
| `sources` | 11 | `DocumentSourceAsset`, `DocumentSourceNode`, `DocumentSourcesSnapshot`, `InsertedSourcesSnapshot`, `SourceTextLocation`, `SOURCE_DRAG_MIME` … |
<!-- GEN:API:END -->

- `DocumentEditorModal` — хост модалки: лениво монтируется в `App.tsx`, открывается `useDocumentStore.getState().open()`, кнопка `PenLine` в `AppHeader` (`onOpenTextEditor`), хоткей Ctrl+Shift+E.
- `useDocumentEditor({ isReadOnly })` — единственная точка мутации дерева, одно действие = один шаг истории.
- `useDocumentSources()` — единственный источник правды панели и сборки: `{ groups, totalTexts, totalImages, insertedNodeIds, insertedAssetIds }`.
- `buildDocumentFromTree(groups, existing): { tree; added; skipped }` — чистая функция без React и стора.
- `exportMarkdown(tree, assets): Promise<Blob>` — ZIP с `document.md` и `images/`; `exportHtml(tree, assets): Blob` — один офлайн-файл с data URL; имя `<slug>-<YYYY-MM-DD>.zip|html`.
- `markdownToHtml` + `escapeHtml` экранируют текст и атрибуты; `dangerouslySetInnerHTML` не используется.

## 6. Жёсткие инварианты

1. Слои: компонент не импортирует `@/db` напрямую; домен — только в `shared`; `shared` не импортирует стор и React.
2. Дерево мутируется только через `useDocumentEditor`; сборка и экспорт стор не пишут; целая сборка — один шаг истории через `replaceTree`.
3. Вложенность `ContainerDepth` 1…`MAX_CONTAINER_DEPTH`; предельный уровень — только текст и изображение; перенос проверяет `parent.depth + уровни ≤ MAX_CONTAINER_DEPTH`; ширина контейнера ≥ `max(span детей)` и ≥ `MIN_CONTAINER_SPAN`.
4. Пользовательский текст не попадает в HTML как разметка; ассеты — только data URL.
5. Источники вставки — текст события и ассеты «Концепт-артов». Текст читается из карточки «Литературное описание события»; при пустом литературном описании — краткое «Событие», затем собственное поле бита, и строка помечается жёлтой точкой частичного заполнения. Снимок провенанса ссылается на прочитанную карточку, `isEventTextInserted` принимает и старый снимок на бит, поэтому уже вставленные `nodeId` не задваиваются.
6. Битый `blocks_json` не запирает редактор: пустое дерево, сохранённое название остаётся.
7. Read-only запрещает мутации дерева, сборку и инлайн-правку; lightbox и копирование работают.
8. Документ один на проект (`doc_<projectId>`); история — `DOCUMENT_HISTORY_LIMIT` шагов и только локально.
9. «Заполнитель»: `packFillMosaic` — единственный расчёт прямоугольников (проценты от frame), `auto`-порядок не мутирует `order`, `heightPercent` — единственная высота контейнера (% от ширины); других режимов раскладки у контейнера нет, старые записи с `mode: 'grid' | 'flex'` открываются мозаикой. Ручной размер панели (`fillSize`, есть хотя бы у одного ребёнка) переводит уровень в явную раскладку того же домена: ширины панелей держатся как заданы (зазор справа допустим), высоты строк заполняют frame; первый жест замораживает авто-ячейки всего уровня, «Собрать мозаику заново» снимает размеры. Текст не имеет пропорции: обрезка считается только по картинкам и контейнерам, форма текстовой ячейки держится в коридоре читаемости, поэтому в строку помещается больше двух панелей; объект, попавший в ручную раскладку, размещает `placeFillPanel` (равная доля строки, соседи дотягиваются до края), и это тот же шаг истории, что вставка (ADR-0018).
10. Плашка контейнера — `fixed`, позиция считается только по пересечению прямоугольника контейнера с `[data-document-scroll]`; она не занимает места в потоке и видна, пока курсор наведён на контейнер или контейнер выбран.

11. Окно документа — свободный холст: нативной прокрутки нет, содержимое двигается смещением + transform вокруг левого верхнего угла, поэтому панорама работает и когда документ помещается в окно, а `zoomAtPoint` держит точку под курсором без клампа прокрутки. Смещение и масштаб — CSS-переменные содержимого, не React-состояние; Alt+Shift+F — 100 % и выравнивание, Ctrl+0 — 100 % вокруг центра, панораму ограничивает `DOCUMENT_PAN_MIN_VISIBLE` (ADR-0022).
12. Fixed-хром вне transform: плашка контейнера монтируется порталом в `overlayRoot` редактора (иначе transform предка делает её своей системой координат) и пересчитывается по событию `document-viewport-change`, потому что окно больше не прокручивается нативно; жесты, смешивающие экранные пиксели с layout-размерами, идут через прямоугольники или `visualScale` (ADR-0022).
13. Кадрирование неразрушающее и без ручек краёв: в блоке три числа (`crop`: `zoom` + `panX`/`panY`), края не хранятся, а выводятся доменом (`imageCropSourceBox`, `imageCropShades`). Кадр считает `imageCropFrame`, вписывание в чужую пропорцию — `fitImageCropBox`, экспорт запекает видимую область. Видимую часть задают колесо (`zoomImageCrop`, серия шагов — один шаг истории через `zoomBy`/`flushZoom`) и перетаскивание картинки под неподвижным окном (`panImageCrop`); масштаб не ниже 100 %, поэтому полос фона не бывает по построению, а опора шага — точка кадра под курсором. Пропорция кадра равна пропорции ассета и от масштаба не зависит, Ctrl/⌘+колесо остаётся масштабом документа, а состояние режима живёт в сторе (`cropEditingId`) и гасит ручки размера блока (ADR-0036, ADR-0039). Режим правки сразу применяет результат и в корне, и в ячейке «Заполнителя», а жест читает прямоугольник наложения и домножает его на доли исходника (`sourceScale`). Итоговый размер в пикселях — `imageCropSize`, полосы срезанного — `imageCropShades` (с переносом в систему координат наложения), измерение исходника одно (`useImageSizeMap`).

### 6.1 Статус проверок

<!-- GEN:CHECKS:START -->
| Инвариант | Статус | Свидетельство |
| --- | --- | --- |
| `dag-shared` | ✓ | — |
| `dag-components-db` | ✓ | — |
| `dag-upward` | ✓ | — |
| `depth-consistency` | ✓ | — |
| `cols-declared` | ✓ | — |
| `history-limit` | ✓ | — |
| `saved-by-reference` | ✓ | — |
| `broken-json-fallback` | ✓ | — |
| `export-escapes` | ✓ | — |
| `single-mutation-point` | ✓ | — |
| `read-only-guard` | ✓ | — |
| `barrels` | ✓ | — |
| `no-todo` | ✓ | — |
| `db-rpc` | ✓ | — |
| `schema-documents` | ✓ | — |
<!-- GEN:CHECKS:END -->

Красный статус пишется в `state/deviations.json` и требует одного вопроса по разделу эскалации.

## 7. Ловушки

- Превью ресайза живёт отдельно от модели (`previewSpan`): без явной передачи превью ширина не следует за ручкой до pointerup.
- Мутация дерева на месте ломает `selectHasUnsavedChanges` и подтверждение закрытия — только новые объекты дерева.
- Текст события лежит в карточках бита (`event_item_art` — литературное описание, `event_item_desc` — «Событие»), а не в `content` бита: чтение одного поля бита теряет литературное описание, а невидимый фолбэк выдаёт сводку за литературный текст.
- `track.cjs --audit` требует `index.ts` в каждом каталоге базы под `src/`.
- Vite dev при правке `src/**` → EBUSY и падение watcher: сначала остановить dev-сервер.
- `guide.md` — статический контекст: ссылка с префиксом `--` запрещает изменение модуля.
- Состояние панели источников (свёрнутость, ширина) хранится в `tree.settings`, иначе теряется при перезагрузке.
- Журнал инцидентов модуля — `src/components/editor/document/TROUBLESHOOTING.md`, append-only: симптом → причина → решение.
- «Заполнитель» — не flex-линия: ячейки абсолютны в процентах от frame, `span`/`widthPercent` внутри контейнера не действуют; `auto`-порядок меняет только показ, модель `order` остаётся прежней.
- Ручной размер панели — `fillSize` блока, а не поле контейнера: клон и перенос сохраняют размер. Значения не округляются — заморозка текущей авто-ячейки обязана воспроизвести её один в один, иначе первый жест сдвигает соседей. Ручной режим отключает `auto`-порядок до «Собрать мозаику заново».
- Высота панели принадлежит полосе: жест меняет высоту у всех ячеек строки, а ширина делит остаток строки с соседями. При одной полосе ручка высоты правит `heightPercent` контейнера (низ панели = низ frame, превью в контексте).
- Ручка ширины панели видна всегда; одинокая панель меняет только свою ширину и может оставить зазор справа (ручной размер, не дефект), высоты строк заполняют frame, а «Собрать мозаику заново» возвращает авто без пустот. Вставка нового объекта в такую строку зазор закрывает: размеры строки пересобирает `placeFillPanel`, и третий объект встаёт рядом с соседями.
- Текст нельзя считать картинкой с запасной пропорцией: штраф за «обрезку» делал строку из трёх панелей дороже двух, поэтому третий объект не помещался. Форму текстовой ячейки держит `flexAspectPenalty` (коридор 0,55…2,5), ровность полос — `ROW_BALANCE_WEIGHT`, а пропорция текста остаётся только весом ширины.
- Размещение панели — часть шага вставки, а не отдельное действие и не рендер: перестановка внутри уровня (`moveBlock` в того же родителя) размеры не трогает, авто-уровень размещение не вызывает.
- У области разметки текста нет потолка высоты: прокрутка внутри появляется только когда ручная высота меньше содержимого; в ячейке «Заполнителя» высоту задаёт мозаика.
- Плашка контейнера — `fixed`: её позиция считается по `[data-document-scroll]` и обновляется на scroll/resize; hover-состояние живёт на секции контейнера, а выпадающая панель — её потомок. Без якоря на скролл-окно плашка уезжает вместе с верхом высокого контейнера.
- `heightPercent` — процент от ширины, а не пиксели; это единственная высота контейнера, поэтому маленькое значение обрезает текст ячейки, а слайдер коммитит на отпускание, чтобы не забивать историю.
- Порог обрезки (15 %) и `cover`/`contain` решает домен по измеренной пропорции: до загрузки картинки берётся запасная, по пикселям ячейки это правило не пересчитывается. Подрезанная картинка участвует в упаковке пропорцией видимой области, а `fitImageCropBox` вписывает её в ячейку.
- Ячейка блока всегда занимает свои колонки: выравнивание применяется содержимым. `justify-self` сужал ячейку → ресайз ширины не менял видимый блок, а выравнивание зависело от размера.
- Размер изображения — `widthPercent` отдельно от `align`; `stretch` игнорирует процент, а ручка размера снимает stretch тем же шагом истории. Пресеты ширины в корне меняют ширину блока (`span` 3/6/9/12) и ставят картинке 100 % одной правкой, а в ячейке «Заполнителя» — по-прежнему `widthPercent` (ADR-0034). Кнопки «на всю ширину» в тулбаре нет: ширину задают пресеты и ручка колонок, legacy `align: 'stretch'` остаётся моделью и означает заполнение.
- Раскладка контейнера живёт в блоке (`layout`, одно поле `fillOrder`), не в `settings`; в ячейке мозаики ручка колонок скрыта (ширину задаёт прямоугольник ячейки).
- Бейдж провенанса ведёт к прочитанной карточке поля по `nodeId` снимка (`findTextSourceLocation`), а не по биту-владельцу: одиночный клик — `focusSource` (сброс поиска, раскрытие веток, подсветка строки, редактор открыт), двойной — закрытие редактора и выбор карточки в дереве проекта (`selectNode`). Иначе переход промахивается мимо строки или закрывает редактор первым кликом.
- Разметка текста открывается двойным кликом (или Enter на выбранном блоке), а одиночный клик остаётся выбором блока и входом в перенос: `onClick` на просмотре Markdown одновременно запускал жест выбора и правку, из-за чего текст нельзя было перетащить и выделить. `select-none` на просмотре недопустим — при просмотре документа (read-only) двойной жест не открывает разметку и выделение текста остаётся единственным способом его скопировать.
- Высота textarea зависит и от содержимого, и от ширины: без `ResizeObserver` текст обрезается после ресайза блока. Выход из разметки — по `pointerdown` вне области, а не по blur: иначе ручка высоты схлопывает область до начала перетаскивания.
- Вложенные модалки стекаются через `useModalStack`: внешний полноэкранный модал отключает свои Esc и клик по оверлею, иначе внутреннее окно настроек закрывается вместе с документом.
- `useDocumentHotkeys` глушит хоткеи при постороннем `[role="dialog"]`: внутренняя модалка открывается без риска закрыть документ по Esc.
- Dev-сервер в среде агента сам не стартует (`esbuild` → `spawn EPERM`): если человек уже поднял Vite, UI проверяется headless Chrome по CDP (действия масштаба, панорамы, жестов, диалогов), иначе — зондом домена; непроверенное UI называется прямо.
- Окно документа — свободный холст без нативной прокрутки: содержимое двигается смещением и масштабируется transform вокруг левого верхнего угла. `zoomAtPoint` не клампит смещение (иначе точка под курсором уезжает), `clampDocumentPan` ограничивает только жест панорамы допуском 48 px. Alt+Shift+F — 100 % и выравнивание, Ctrl+0 — 100 % вокруг центра (ADR-0022).
- Смещение и масштаб живут в CSS-переменных содержимого, а не в React-состоянии: иначе панорама перерисовывала бы дерево блоков каждый кадр. Fixed-плашки не получают scroll — их пересчитывает событие `document-viewport-change`; при переносе жестового слоя на состояние плашки обязаны получить новый триггер (ADR-0022).
- Колесо над вложенной прокруткой (текст в ячейке) сначала принадлежит ей: документ едет только когда внутренней прокрутке некуда двигаться, иначе длинный текст в ячейке перестаёт прокручиваться колесом (ADR-0022).
- Сильное кадрирование показано в подписи как есть, вместе с пикселями видимой области; до измерения исходника подпись живёт только масштабом и после загрузки заменяется на `W × H px` — ожидаемое поведение, а не скачок размера блока (форма кадра от кадрирования не зависит).
- Подпись кадрирования берёт значения из превью, а не из модели блока: с `block.crop` цифра итогового размера отстаёт от картинки на весь жест и прыгает на отпускании. Пиксели считает `imageCropSize`, а не компонент — иначе подпись и кадр разойдутся при смене формулы.
- Колесо масштаба в режиме кадрирования — нативное и non-passive на кадре кадрирования (`[data-image-crop-box]`), а не на внутренней рамке видимой области: в ячейке «Заполнителя» рамка вписана в панель, и колесо над полосами вписывания иначе не масштабирует. Срабатывает оно только над картинкой (рамка видимой области, допуск 1 px): над полосой доля выходит за 0…1, зажимается в край и картинка прыгает к краю вместо роста под курсором: `wheel` React пассивен, иначе событие достаётся окну документа и вместо приближения картинки едет панорама.
- Серия шагов колеса — одно превью и один шаг истории: `flushZoom` дописывает накопленный масштаб при выходе из режима, сбросе, смене выбора и размонтировании; накопленный масштаб переходит и в жест края (`beginGesture`), иначе отпускание ручки откатило бы его к модели.
- Пропорция кадра и упаковка мозаики от масштаба не зависят: `aspectRatio` равен пропорции ассета, а не масштабированному исходнику — иначе каждое колесо дёргало бы высоту блока и ячейки.
- Пустоты в режиме кадрирования запрещены по построению: нижняя граница масштаба — `IMAGE_CROP_ZOOM_MIN` = 100 % (исходник целиком), а запись мимо схемы подтягивает `clampImageCrop`. Порога «заполнения» (`minImageCropZoom`) как правила больше нет: окно кадрирования уже исходника не бывает.
- Сравнение кадрирования — только `sameImageCrop` (`zoom` + `panX`/`panY`): сравнение одного поля отбрасывает превью сдвига и масштаба, поэтому жест молча не работает, а отпускание не коммитит.
- Колесо масштабирует вокруг точки под курсором: шаг меняет `zoom` и `panX`/`panY` — иначе приближение «уезжает» от курсора. Сдвиг картинки живёт в `panX`/`panY` (доля запаса `cropPanSlack` = 1 − 1 / zoom), а не в краях, поэтому приближённую картинку тоже можно двигать. Ручки ширины и высоты блока в режиме кадрирования не рисуются (`cropEditingId`). Режим кадрирования не перекладывает ячейку «Заполнителя» Режим гасит только его владелец (`isCropEditing`), а содержимое ячейки таблицы считается выбранным через `ownerSelected`: иначе соседний блок или выбор таблицы гасят чужое кадрирование. Кадр видимой области включается по `isImageCropped`, вписывается целиком (`contain`) и обрезается по панели — иначе вход в режим меняет пропорции картинки (12/2026). Хром режима (подпись размера, «Сбросить», «Готово») стоит на рамке кадра, а не в видимой области: в мелкой ячейке кнопки внутри области забирают жест сдвига, и нажатие попадает в «Готово» (12/2026). Кадр видимой области обрезан по панели (`clipBoxToPanel`): иначе `cover`-кадр шире панели и сдвиг упирается в его край раньше края снимка.: `fit`, рамка и видимая область те же, что вне режима, иначе картинка меняет размер от одного включения режима (12/2026).
- Кадр в режиме кадрирования — уже результат: в корне срезанное выходит за кадр, в ячейке видимая область вписана в панель `contain`, а наложение считается по её прямоугольнику (`ImageCropBox`). Жест обязан домножать прямоугольник на доли исходника (`sourceScale`): без этого проценты считаются от рамки результата и картинка едет быстрее курсора. Подпись и кнопки живут внутри видимой области: в блоке исходника при сильном кадрировании они вне кадра.

### 7.1 Автонаблюдения

<!-- GEN:TRAPS:START -->
- Повторяющихся отклонений нет: наблюдения появятся после двух одинаковых провалов проверки.
<!-- GEN:TRAPS:END -->

## 8. Рецепты расширения

1. Новый вид блока: `BlockKind` → тип в `types.ts` → ветка discriminated union в `schema.ts` с безопасными дефолтами → `BLOCK_KIND_LABELS` → `BlockRenderer` → `AddBlockButtons` → упаковка полос (`span`) → провенанс, если блок приходит из источника → `selfupdate.cjs`.
2. Новое поле настроек: `DocumentSettings` → `schema.ts` с дефолтом → нормализация → `DocumentSettingsModal` (открывается из `DocumentHeader`) → чтение через стор.
3. Новый пункт экспорта: `DocumentExportFormat` → `documentOutline` → модуль `export/export*.ts` → `ExportMenu` → `useDocumentExport` (ошибки только через `dialogService`).
4. Новый источник провенанса: `BlockSourceRef` + `sourceHash` → `sourceState` → `SourceBadge` → вставка через `insertTextBlock`/`insertImageBlock`.
5. Новое действие редактора: чистая операция в `hooks/documentTreeOps.ts` → поле в `DocumentEditorActions` → вызов из компонента.
5.1. Новая геометрия раскладки контейнера: чистая функция в `shared/document/layout` → поле в `ContainerLayout` (или блока) → Zod-схема и нормализация → `BlockList`/вид → панель раскладки → `selfupdate.cjs`. Ручной размер панели — образец: поле `fillSize` блока, ветка `size` в `packFillMosaic`, действие `resizeFillPanels`, сброс `resetFillPanels`.
5.2. Новое правило размещения в ручной раскладке: чистая функция в `shared/document/layout` → вызов из `blockPatches` → применение во всех действиях вставки (`addBlock`, `duplicateBlock`, `insertTextBlock`, `insertImageBlock`, перенос к другому родителю) → зонд домена на полную строку без зазора → `selfupdate.cjs`. Размещение панели — образец: `placeFillPanel` и `withFillPanelPlacement`.
6. Новый подкаталог домена: `src/shared/document` + баррель `index.ts` → `track.cjs --update` → реестр эволюции.
7. Регрессия движка: положить в базу временный файл с нарушением слоя → `selfupdate.cjs --check` обязан вернуть exit 2 и назвать файл, нарушивший инвариант → `selfupdate.cjs` записывает отклонение и наблюдение после второго провала → удалить файл → статус и наблюдения возвращаются в норму.

## 9. Definition of done

- `selfupdate.cjs --check` без дрейфа, `track.cjs --check` без дрейфа, `forge check` зелёный.
- `npx tsc --noEmit` и `npm run arch:check` зелёные при правке кода.
- `guide.md` затронутых модулей отражает контракт; новый класс поломки — в `TROUBLESHOOTING.md` модуля и в «Ловушках» выше.
- Контракт отражает фактическое поведение; расхождение — дефект, а не долг.
