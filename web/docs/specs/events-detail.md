# 活動詳情頁規格

## 目標與範圍

`/events/[slug]` 協助已從活動總覽進入的訪客，在同一頁理解活動內容、確認時間／地點／費用與報名狀態，再前往外部表單。頁面採 Persuade 模式，但不得虛構成效、師資資格、價格或名額。目前狀態為 `verified`：前端保留已驗證的固定邊欄版型，並由 published-only Sanity API 提供內容；未查到、格式無效或讀取失敗時不會回退到示範資料。

舊網站只用來辨認可能欄位：標題、摘要、介紹、主視覺、帶領者、日期、時段流程、費用與報名入口；舊文案、圖片、順序及樣式均不沿用。設計稿使用明確標示的示意內容，不能視為發布素材。

## 內容契約

既有活動總覽欄位繼續作為共用事實來源：`title`、`slug`、`eventType`、`summary`、`startAt`、`endAt`、`timezone`、`scheduleNote`、`deliveryMode`、`city`、`venue`、`image`、`registrationStatus`、`registrationUrl`、`relatedCourse`、`archiveVisible` 與 `isPublished`。活動總覽與詳情頁共用這個公開開關；詳情未完成時不得將活動設為公開。

建議新增詳情欄位：

| 欄位 | 型態與範圍 | 規則 |
|---|---|---|
| `intro` | text，40–240 字 | 活動緣起與核心內容；必填 |
| `body` | 可排序區塊陣列 | 可混排介紹、文字、引言、單圖、雙圖、帶領者、學員心得、適合對象、準備事項；至少一個 |
| `agenda` | 2–12 筆 | 每筆含時間標示、標題與選填說明；不可取代 `startAt/endAt` |
| `facilitators` | 1–6 筆 | 姓名、簡介、選填圖片與替代文字；資格需經核准 |
| `audience` | 1–8 筆 | 適合對象；不得寫成療效保證 |
| `preparation` | 0–8 筆 | 攜帶物品、服裝、行前提醒 |
| `feeLabel` | 2–40 字 | 由內容負責人確認；未確認時整區省略 |
| `registrationNote` | 0–240 字 | 付款、候補或取消說明；不得含敏感資訊 |
| `seoTitle/seoDescription` | 選填 | 不得超出頁面已核准內容 |

主視覺為選填；無圖時版型以品牌色塊、排版與細線成立，不顯示空白圖片框。`registrationStatus` 為 `open` 且外部網址通過 HTTPS 驗證時才顯示「前往報名」；其他狀態顯示清楚文字，不建立失效連結。活動開始後由前台時間推導截止，結束後仍可依 `archiveVisible` 顯示歷史內容，但移除報名操作。

## 共用元件與樣式邊界

正式實作以內容型元件命名，不使用活動專屬視覺命名，讓未來 `session-detail` 共用：

- `DetailHero`：標題、摘要、狀態與選填影像；每頁只輸出一個 `h1`。
- `DetailFacts`：日期、時間、形式、地點、費用；接受任意 label/value 陣列。
- `DetailSection`：標準章節容器，管理標題層級、閱讀寬度與留白。
- `DetailSchedule`：時間流程；使用 list 與 `time`，支援缺少精確時間的文字標示。
- `DetailFacilitator`、`DetailList`、`DetailMedia`：帶領者、清單與圖文內容。
- `SharedTestimonials`：文字與分享者名稱的可重複心得區塊；活動詳情與課程詳情共用相同資料契約。
- `DetailAction`：報名狀態、補充說明與主要行動；只接受已驗證 URL。
- `DetailAnchorNav`：內容較長時選配；DOM 順序不得因視覺位置改變。

共用 CSS 只定義 `.detail-*` 的排版、字級角色、1px 分隔線、焦點與狀態；各頁以 modifier 或 CSS custom properties 決定構圖。沿用 `main.css` 的 paper、sand、ink、clay、saffron、persimmon、night、字體與控制項 token，不把三款決策稿的特殊構圖升格為全站規則。

活動、執行師與文章等內容詳情頁依 [`DESIGN.md`](../../DESIGN.md) 沿用固定閱讀字級：桌機 `h1` 為 `72px`、摘要 `17px / 2`、章節 `h2` 為 `38px / 1.4`、正文 `16px / 2.1`；`<= 1023px` 的 `h1` 為 `42px`、摘要與正文為 `16px`、內容章節 `h2` 為 `26px`，正文最寬約 `68ch`。課程桌機保留已核准的展示尺寸，但手機同樣使用 26px。桌機 fixed／sticky facts rail 不使用 `border-right`，只以表面色、留白及欄內分隔建立層級。活動與執行師詳情共用 `1500px` 置中 hero 外框與 `1500px` 雙欄起點；執行師詳情不限制最外層右界，且其桌機 banner 不使用活動詳情的水平 padding，手機則同為 `20px`。單欄斷點仍可保留底線與項目分隔。

相似詳情元件也沿用同一 rail spacing：桌機資料列 `26px clamp(28px, 3.2vw, 50px)`、操作區 `34px clamp(28px, 3.2vw, 50px)`；`<= 1023px` 資料列 `22px 20px`、操作區 `24px 20px`。活動詳情的標準 section、quote 與共用心得外層統一使用 `--detail-content-padding-block`／`--detail-content-padding-inline`，桌機為 `76px clamp(48px, 7vw, 104px)`、`<= 1023px` 為 `64px 20px`。連續閱讀章節可依內容使用 margin 分段，不以 `border-top` 或額外 `padding-top` 重複切割視覺。

## 三款設計方向

前三輪不再是完整實作候選。第四輪只繼承第三輪 B「留白書頁」的 Banner 語言與「這一天，會怎麼進行」流程元件：展示標題最大值由 96px 降為 72px，主視覺改成選填的獨立圖片欄，不使用滿版背景。三案都移除原本的口號式結尾，並把課程介紹、帶領者、日期、時間、地點、費用及單一報名行動放回主要內容路徑。

- A「雙頁編輯」：Banner 與決策資訊列之後，以雜誌雙頁並置課程文字、情境圖片及帶領者，適合內容與照片品質相當的活動。
- B「固定邊欄」（已選定）：桌機把日期、時間、地點、費用與報名常駐左側，右側沿單一閱讀欄展開課程、純文字帶領者介紹及流程；手機依語意順序回到單欄。帶領者不使用照片或深色背景，章節上下留白採桌機 `70–108px`、手機 `64px`，讓閱讀節奏更連續。
- C「章節展頁」：以 paper、sand、night 三種大片段表面區分課程、人物與流程，圖片不做背景，也不把內容切成卡片。

三案共用 `DetailHero`、`DetailFacts`、`DetailSection`、`DetailFacilitator`、`DetailSchedule` 與 `DetailAction` 的內容契約，不把特殊構圖寫進 schema。`agenda` 為後台可新增、刪除與排序的重複欄位；每筆包含時間標示、標題與選填說明。第四輪互動稿位於 `docs/design/events-detail-concepts.html`，驗證證據位於 `docs/design/review/events-detail-concepts-round-4/`。

## 響應式、狀態與無障礙

桌面可採分欄、sticky 摘要或跨欄流程；活動詳情在 `<= 1024px` 將 facts rail 展開為滿寬單欄，資訊列不使用欄間右框線，主要操作維持全寬；同一斷點下 `.event-detail__section > p` 取消 `68ch` 最大寬度，使用內容區完整可用寬度。`<= 1023px` 再套用窄版字級與 padding。`320–390px` 不得水平捲動。桌機正文約 65–75ch，操作目標至少 44×44px，焦點在 paper、sand、night 與 persimmon 表面均需可見。支援 ready、loading、error、not-found、open、scheduled、full、closed、cancelled、completed、缺圖、缺帶領者、缺流程與長內容；reduced-motion 下移除平滑捲動與位移。

學員心得採 `sharedTestimonialBlock`，詳細後台欄位與桌機三款比較見 [學員心得分享共用元件規格](shared-testimonials.md)。桌機已選定內容頁內嵌單欄長文，手機首版已完成 390px／320px 模擬；目前已納入活動詳情 schema、查詢、parser 與 production 內容流驗收。

考量心得可能為長文，已確認採單欄連續閱讀，作為 B「固定邊欄」右側內容欄中的可排序區塊。接續課程介紹、帶領者與流程的桌機情境稿位於 `docs/design/student-testimonial-in-context.html`；前台不顯示版型說明文字，內容區大標統一縮小為 38px。

## 目前狀態與後續工作

- 目前狀態：既有 production 版本為 `verified`；2026-10-25 已讓活動流程最後一筆不顯示下分隔線並加入回歸測試，尚待瀏覽器驗收且未部署。
- 已完成：舊頁欄位盤點、資料契約、共用元件邊界、前三輪歷史紀錄、第四輪三款互動原型、B「固定邊欄」選案精修，以及 `/events/[slug]` fixture 路由、詳情元件、共用心得元件與 ready／loading／error／not-found 狀態。
- 已驗證：2026-10-13 以 Chrome 檢查第四輪三案的 320、390、768、1023、1024 與 1440 寬度。18 組均無水平溢位、只有一個可見 `h1`、標題與 Banner 圖片位於 viewport 內、自託管字體載入，且非停用操作項目最小高度為 48px；真實 `ArrowRight` 鍵可同步移動 tab 選取與焦點。另檢查六張完整頁面截圖。
- 品質檢查：Impeccable detector 第四輪執行一次；已修正概念說明文字對比。首輪畫面檢查修正 B 的平板圖片比例及焦點證據；選案後再移除帶領者照片與深色背景、縮短章節間距，並重拍 18 組驗證證據。2026-10-14 起，既有實作字級已提升為全站內容詳情頁共用契約並記錄於 `DESIGN.md`。
- 心得元件驗證：2026-10-13 以 Chrome 檢查 A／B／C 的 1280px、1440px 桌機畫面；六組均無水平溢位，C 案方向鍵、焦點與內容切換同步。證據位於 `docs/design/review/student-testimonial-concepts-desktop/`；桌機最終選用內容頁內嵌單欄長文，並已建立 Vue 共用元件原型。
- 長文接續示意：2026-10-13 以 Chrome 於 1440px 驗證 B「固定邊欄」的內嵌單欄心得，無水平溢位，兩則長文與名稱完整，心得區不含圖片；完整頁證據位於 `docs/design/review/student-testimonial-in-context-desktop/`。
- 前端實作驗證：2026-10-13 以 Chrome 檢查 1440×1000、390×844 與 320×720。三組 `scrollWidth` 均等於 `clientWidth`；皆只有一個可見 `h1`、4 筆活動資訊、3 筆流程、2 則心得、0 張心得圖片及 0 個啟用報名連結。桌機為 grid／sticky，介紹與心得正文均為 16px，操作高度 76px。2026-10-16 共用手機內容標題 token 由 32px 更新為 26px；另以 390px fixture 頁確認活動與心得標題皆為 26px、右界 366px、無水平溢位或遮擋，最新證據位於 [`review/detail-heading-token-mobile/`](../design/review/detail-heading-token-mobile/README.md)。
- 自動驗證：活動詳情新增 6 項行為測試；全站 22 個測試檔、133 項測試通過，`nuxt typecheck` 與 production build 完成。typecheck 仍輸出既有 `vue-router/volar/sfc-route-blocks` 套件相容性警告，但命令成功結束。
- 品質檢測：Impeccable detector 執行一次，當時只回報本頁已核准字級；該字級已於 2026-10-14 納入全站內容詳情頁共用契約。
- CMS 整合：2026-10-13 在既有 `event` 集合新增語意化詳情物件。內容編排支援文字、帶領者、流程、心得、清單、引言與單／雙圖。GROQ 以單一 `isPublished` 控制總覽與詳情，server API 使用 `published` perspective 與安全轉換層；活動開始後自動移除報名操作，只有開放報名且 HTTPS 網址有效時才輸出連結。
- CMS 自動驗證：Web 24 個測試檔、140 項測試全數通過；Studio 17 項 schema／structure 測試通過。Web 與 Studio typecheck、production build 均完成。Web typecheck 仍輸出既有 `vue-router/volar/sfc-route-blocks` 套件相容性警告，但命令成功結束；Web build 仍有既有 sourcemap 與字體 runtime resolve 警告。
- Production 內容流驗收：2026-10-13 18:37–18:50（Asia/Taipei）完成 production schema 1/1 部署。以明確標示的測試活動驗證初始草稿隔離、首次發布、完整更新草稿隔離、再次發布、匿名 Data API、published-only 本機 API、圖片 asset 解參照、區塊排序與安全報名連結。
- Production 畫面驗收：完整發布版於 Chrome headless 以 1440×1000、390×844 與加長 viewport 檢查，未見水平溢位、遮擋或裁切；證據位於 `docs/design/review/events-detail-content-flow/`。瀏覽器控制程序無法啟動，因此未以該程序重複互動量測。
- 還原與資料健康：驗收用 published／draft 文件均已刪除，匿名 Data API 與本機 API 分別回到查無內容與 `empty`。production 文件驗證為 15 valid、0 errors；另有 2 項既有且與本功能無關的 `eventsPage.pastIntro`、`homeBanner.slides` stale-field warnings。
- 公開設定簡化：2026-10-13 依使用者決策移除第二個詳情公開開關。活動只保留 `isPublished`；公開時 Studio 同步要求完整詳情，總覽、詳情 API 及關聯課程篩選均使用相同公開狀態。production schema 已部署，published 與 draft 文件中的舊欄位均已清除。
- 資料健康：改善驗證定位並移除舊心得同意欄位後，production 最終檢查為 14 valid、0 errors、2 warnings。剩餘兩項為既有 `eventsPage.pastIntro`、`homeBanner.slides` stale-field warnings，與活動草稿發布無關。
- Studio 簡化：2026-10-13 依使用者決策移除逐筆心得公開同意欄位與相關發布驗證，內容負責人在輸入 CMS 前完成公開授權。活動起訖時間、城市、報名網址、詳情，以及課程代表圖、詳情與梯次報名網址仍以可點擊提示定位到對應欄位。
- 視覺調整：移除桌機 `.event-detail__facts` 的右框線；平板／手機既有資訊項目分隔與底線維持不變。2026-10-14 起此行為列為相似內容詳情頁共用規則。production preview 可啟動且 build 通過；本次瀏覽器控制程序因本機 sandbox 錯誤無法啟動，因此未新增畫面截圖。
- 麵包屑：2026-10-18 加入共用 `DetailBreadcrumb`，呈現「首頁／近期活動／目前活動」；目前頁為帶有 `aria-current="page"` 的純文字。Chrome 以 production 內容 `/events/test` 檢查 1440 × 900 與 390 × 844，無水平溢位或錯位；截圖位於 `/private/tmp/event-*-breadcrumb.png`。相關四組詳情測試 37 項、Web 全套 37 檔共 211 項、typecheck 與 production build 均通過；typecheck 僅保留既有 Volar 套件警告。
- 2026-10-22 修正實作：移除心得標題與最後一筆心得的下分隔線、將活動詳情報名操作改為暖白字與 SVG 箭頭並加入 hover／鍵盤焦點位移、移除流程上框線與 Banner 圖片最小高度、活動列表標題 hover 不再顯示底線，並將手機活動資訊值縮為 16px。新增 5 項回歸測試；Web 全套 41 檔共 242 項測試、typecheck 與 production build 通過。typecheck 僅輸出既有 Volar 套件警告，build 僅輸出既有 sourcemap 與字體 runtime resolve 警告。
- 2026-10-25 流程分隔線修正：`.event-detail__agenda li:last-child` 移除 `border-bottom`，並補上樣式回歸測試；瀏覽器畫面驗收尚未執行。
- 本輪畫面驗收：Computer Use 服務無法啟動且沒有可用瀏覽器，未能執行桌機／手機 hover、鍵盤焦點、溢位與截圖檢查；不得用自動測試取代此項，清單維持待驗證。
- 待處理：正式活動素材審核與發布；課程詳情尚未接入共用心得 schema 與 renderer。
- 未執行：本輪桌機／手機瀏覽器回歸，以及 Safari／Firefox、實體觸控裝置與螢幕閱讀器驗收。

### 2026-10-24 Typography 第一階段

- 已將 hero、摘要、章節標題、正文、流程小標、欄位標籤、圖說與狀態文字改用全站 `.type-*` 語意角色；共用 `SharedTestimonials` 同步遷移。
- 手機活動資訊值保留窄欄密度例外，但改引用 `--type-body-size`，不再硬編 `16px`。
- 相關元件與樣式回歸測試已通過；完整 typecheck、build、detector 與瀏覽器桌機／手機畫面驗收結果記錄於全站設計系統階段紀錄。
- 尚未處理總覽頁及首頁字級；既有內容 padding 待修正項目不在本階段範圍，維持未完成。


#### 筆記，不需要執行，可忽略
- 使用 `$develop-feature` 從 `docs/specs/events-detail.md` 接續下一個流程

#### 待修正項目
- [x] 最上方補上麵包屑導覽列；2026-10-18 已使用共用 `DetailBreadcrumb` 完成
- [x] 學員心得分享區塊：標題移除下底線，blockquote 最後一個不要 border-bottom；2026-10-22 已實作並通過回歸測試，待桌機／手機畫面驗證
- [x] 報名按鈕：改成白色的字，右邊的icon是一個箭頭，此按鈕需要使用者互動；2026-10-22 已改用共用主要按鈕、SVG 箭頭及 hover／focus-visible 位移並通過回歸測試，待互動與畫面驗證
- [x] 活動流程:event-detail__agenda 移除 border-top；2026-10-22 已實作並通過回歸測試，待畫面驗證
- [x] 活動流程最後一個 `.event-detail__agenda li` 不顯示下底線；2026-10-25 已實作並加入回歸測試，待畫面驗證
- [x] event-row__copy ，hover效果 標題不要出現下底線；2026-10-22 已保留統一陶土色回饋並移除底線，通過回歸測試，待滑鼠與鍵盤畫面驗證
- [x] banner 裡的圖片 移除 min-height；2026-10-22 已改為圖片自然高度並通過回歸測試，待桌機／手機比例與版面位移驗證
- [x] .event-detail__fact dd 手機 font-size: 16px；2026-10-22 已於 `<= 560px` 實作並通過回歸測試，待手機畫面驗證
- [x] 內容區塊 例如： event-detail__section event-detail__quote .shared-testimonials ... 希望 padding 統一，請再檢查電腦和手機版（2026-10-28：已統一改用詳情內容 padding token，待瀏覽器驗證。）
- [x] 斷點1024px event-detail__fact 的框線 需要調整,或是該區塊不要設置最大寬度（2026-10-28：已確認移除 `1500px` 上限在此寬度不會改變結果；依手動調整改為 `<= 1024px` 將 facts rail 展開成滿寬單欄並移除欄間右框線。）

### 2026-10-28 內容間距與 1024px 修正紀錄

目前兩項待辦皆已實作並由使用者手動勾選。一般內容 section、quote 與共用心得外層已統一引用詳情內容 padding token，因此桌機及手機會由同一契約切換；1024px 的活動資訊不再維持窄幅 sticky rail，依手動調整改為滿寬單欄並移除欄間右框線，且 section 直屬段落在此斷點以下取消 `68ch` 上限。1023px 以下沿用窄版 token。樣式回歸測試保護三類內容 padding、1024px facts 結構及段落寬度。Event detail 與手機 gutter 相關 3 檔／35 項測試、typecheck、production build 及 `git diff --check` 通過；Web 全套 52 檔／339 項有 337 項通過，兩項既有／其他本機變更失敗分別是 `CourseDetail.vue` 圖片缺少 `loading`／`decoding`，以及 Session detail 經歷 padding 測試與目前實作值不一致，皆不在本次範圍。Computer Use 無可用瀏覽器且原生服務啟動失敗，因此本次未另存自動化瀏覽器截圖；本次未修改 CMS 或遠端內容。
