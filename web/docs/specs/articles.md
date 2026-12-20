# 文章分享總覽頁規格

**狀態：** verified
**路由：** `/articles`  
**頁面模式：** Browse；依主要分類與相關標籤篩選並分頁瀏覽文章  
**設計依據：** [`PRODUCT.md`](../../PRODUCT.md)、[`DESIGN.md`](../../DESIGN.md)、[`course.md`](course.md)，以及已核准的 C「文章地層長譜」[桌機稿](../design/review/articles-page-concepts-desktop/articles-strata-score.webp)與[手機稿](../design/review/articles-page-concepts-desktop/articles-strata-score-mobile.webp)

## 目標與受眾

主要受眾是想先透過文章理解身心主題、課程背景或帶領經驗，再判斷是否繼續探索課程的訪客。頁面需讓訪客快速看懂有哪些文章主題、目前篩選條件與文章重點，並能進入單篇文章閱讀。

成功標準是訪客可在不搜尋的情況下，先以四個主要分類理解文章方向，再用可多選的相關標籤縮小文章集合、透過頁碼繼續瀏覽，且重新整理、分享網址或使用瀏覽器上一頁後仍保留相同篩選與頁碼。

## 範圍與非目標

第一版包含共用 Header／Footer、頁面標題與導讀、全部文章與四個主要分類的單選篩選、可多選的相關標籤篩選、已發布文章列表、URL 可還原的分頁，以及 loading、empty、error、缺圖與長內容狀態。主要分類固定為「愛身體、撫慰心、究生命、展現美」，沿用既有課程分類定義；後台不得新增第五個主要分類。相關標籤則是可由後台新增、命名及排序的獨立 taxonomy，可使用「頭薦骨」、「人類圖」等課程主題，也可新增「家族系統排列」等非課程主題。

第一版不包含關鍵字搜尋、多個主要分類同時篩選、熱門排序、收藏、留言、會員、社群分享統計、推薦演算法、站內文章編輯預覽流程，以及標籤與課程文件的自動同步。單篇文章頁 `/articles/[slug]` 的內容版型、正文模型與延伸閱讀不在本規格內；總覽只定義進入該路由所需的摘要資料。

## 已確認事實、工作假設與示範內容

- 已確認：公開總覽路由為 `/articles`，全站導覽已有「文章分享」入口。
- 已確認：主要分類固定為四個，分別是「愛身體、撫慰心、究生命、展現美」；訪客一次可選一個主要分類。
- 已確認：另有「相關標籤」篩選區，訪客可同時選擇多個標籤。標籤可使用主題課程名稱，也可由後台自行新增，例如「家族系統排列」。
- 已確認：每篇文章屬於一個主要分類，並可關聯多個相關標籤。
- 已確認：Sanity 是正式內容來源；既有四個課程分類 schema 可供共用，但目前尚無文章、文章標籤 schema、公開頁面或核准正式文章內容。
- 工作假設：主要分類直接 reference 既有固定 `courseCategory`，不建立第二套名稱相同的文章分類文件。
- 工作假設：`articleTag` 是獨立 taxonomy；使用課程名稱不代表自動 reference 或同步該課程。若日後需要從標籤直接導向課程，再新增明確的選填課程關聯。
- 工作假設：多選標籤採 OR 聯集，文章符合任一已選標籤即可；主要分類與標籤之間採 AND 交集。若同時選擇「愛身體」及「頭薦骨、人類圖」，結果需屬於愛身體，且至少具有頭薦骨或人類圖其中一個標籤。
- 工作假設：公開文章預設依 `publishedAt` 由新到舊排列，同時間再以穩定文件 ID 排序；不提供人工置頂或自訂排序。
- 工作假設：每頁固定顯示 8 篇；分類切換會回到第 1 頁。
- 示範內容：設計或測試階段可使用明確標示的 fixture 驗證長度與狀態，但不得把文章標題、摘要、日期、作者或圖片視為正式內容。

## 資訊架構與顯示規則

1. `SiteHeader` 從載入起顯示並標示 `/articles` 為目前頁面，主內容只有一個 `h1`。
2. 頁面先呈現標題與導讀，再依序提供主要分類、相關標籤及文章結果。主要分類固定依既有 `courseCategory.order` 顯示；標籤依 `articleTag.order` 升冪排列，同序時以名稱及穩定文件 ID 排序。
3. 「全部文章」為主要分類預設條件；選擇分類後只顯示該分類的已發布文章。四個主要分類入口固定保留，即使某分類暫無文章也顯示可理解的空狀態，不因內容數量改變產品架構。
4. 相關標籤可選 0–8 個；只有已發布且至少被一篇公開文章使用的標籤出現在前台。選取多個標籤時採 OR 聯集；若另選主要分類，再與分類條件做 AND 交集。提供一次清除全部標籤的操作，清除標籤不改變目前主要分類。
5. URL 使用 `category=<category.key>`、可重複的 `tag=<tag.slug>` 與 `page=<正整數>`，例如 `/articles?category=body&tag=craniosacral&tag=family-constellations&page=2`。全部文章、未選標籤及第 1 頁省略相應 query。任何分類或標籤變更都將 `page` 重設為 1；重新整理、分享連結及瀏覽器上一頁／下一頁需還原狀態。
6. 無效 `category` 回到全部文章；無效、重複或超過 8 個的 `tag` 值會被忽略或去重；非正整數或超出範圍的 `page` 正規化至目前結果的有效頁，不呈現空白頁。canonical URL 依主要分類、標籤排序及頁碼產生一致參數順序。
7. 完成主要分類與標籤過濾後，再依發布日期排序並分頁。每頁 8 篇；只有一頁時不顯示頁碼控制。文章新增、下架、改分類、改標籤或發布日期變更後，頁數及項目位置依公開資料重新計算。
8. 每筆文章顯示主要分類、相關標籤、標題、摘要、發布日期與選填代表圖，整筆主要入口連到 `/articles/{slug}`。列表不顯示不存在的作者、閱讀時間或未定義的課程關聯。

## 內容契約

### 頁面內容

| 欄位 | 語意與型別 | 必填與合理範圍 | 編輯責任／預定來源 |
| --- | --- | --- | --- |
| `pageTitle` | 頁面唯一主標題，純文字 | 必填，4–20 字 | 編輯者／Sanity page singleton |
| `intro` | 說明文章分享用途的導讀，純文字 | 必填，20–120 字 | 編輯者／Sanity page singleton |
| `allLabel` | 未套用分類時的控制項名稱 | 必填，2–8 字 | 編輯者／Sanity page singleton |
| `tagFilterLabel` | 相關標籤篩選區名稱 | 必填，2–12 字 | 編輯者／Sanity page singleton |
| `emptyMessage` | 完全沒有公開文章時的說明 | 必填，4–80 字；不得承諾未確認的發布時間 | 編輯者／Sanity page singleton |
| `articles` | 篩選、排序後的已發布文章集合 | 可為 0；典型 8–32，需支援至少 200 篇 | 系統／Sanity query |
| `pageSize` | 單頁文章數 | 固定 8；不存入 CMS | 系統／前端常數 |

### 主要分類

| 欄位 | 語意與型別 | 必填與合理範圍 | 編輯責任／預定來源 |
| --- | --- | --- | --- |
| `key` | 不受顯示名稱影響的穩定識別碼 | 必填且唯一，固定 `body`、`heart`、`life`、`beauty` | 既有課程分類定義／Sanity `courseCategory` |
| `name` | 對外顯示的主要分類名稱 | 必填且固定為愛身體、撫慰心、究生命、展現美 | 既有課程分類定義／Sanity |
| `order` | 主要分類顯示順序 | 必填且固定為 1–4 | 既有課程分類定義／Sanity |
| `summary` | 課程分類的學習方向摘要 | 既有必填欄位；文章總覽第一版不顯示 | 課程編輯者／Sanity |

文章不建立獨立 `articleCategory`，而是以 reference 沿用既有四個 `courseCategory` 文件。分類 identity、名稱及順序依既有 schema 鎖定，文章編輯器不得建立新分類。此關聯只共用四個學習方向，不代表文章必須關聯某一門課程。

### 相關標籤

| 欄位 | 語意與型別 | 必填與合理範圍 | 編輯責任／預定來源 |
| --- | --- | --- | --- |
| `name` | 對外顯示的標籤名稱，例如頭薦骨、人類圖、家族系統排列 | 必填，2–20 字；全體標籤名稱不可重複 | 編輯者／Sanity `articleTag` document |
| `slug` | URL 與 reference 使用的穩定識別碼 | 必填且全體標籤唯一，1–60 個小寫英數與連字號；建立後不應任意更改 | 編輯者／Sanity |
| `order` | 標籤篩選器顯示順序 | 必填，正整數；同一值仍有穩定次排序 | 編輯者／Sanity |
| `description` | 標籤涵蓋範圍的編輯說明 | 選填，10–100 字；第一版總覽不顯示 | 編輯者／Sanity |

標籤以 Sanity 文件的 draft／published 狀態管理公開性，不另設 `isPublished`。課程名稱與自行新增的主題使用相同 `articleTag` 模型，不以標籤型別改變前台行為，也不自動複製或同步 `course` 文件。已被文章引用的標籤不得直接刪除；編輯者需先移除文章 reference 或下架相關文章。更名不改變 slug；若必須修改 slug，需另定重新導向策略。

### 文章摘要資料

| 欄位 | 語意與型別 | 必填與合理範圍 | 編輯責任／預定來源 |
| --- | --- | --- | --- |
| `title` | 文章正式標題，純文字 | 必填，4–50 字 | 編輯者／Sanity `article` document |
| `slug` | 單篇文章穩定識別碼 | 必填且文章內唯一，1–80 個小寫英數與連字號 | 編輯者／Sanity |
| `category` | 文章主要分類 reference | 必填且僅 1 個；只可選既有四個 `courseCategory` | 編輯者／Sanity |
| `tags` | 文章相關標籤 references | 必填且不可重複；最少 1、典型 1–3、最多 8 個 `articleTag` | 編輯者／Sanity |
| `excerpt` | 協助訪客判斷是否閱讀的摘要，純文字 | 必填，30–140 字；不得只複製標題 | 編輯者／Sanity |
| `publishedAt` | 對外發布日期時間 | 必填，ISO datetime；不可晚於實際首次公開時間 | 編輯者／Sanity |
| `coverImage` | 選填代表圖，含裁切焦點 | 選填；有內容意義時 `alt` 必填 2–120 字 | 編輯者／Sanity image |
| `body` | 單篇文章正文 | 總覽不查詢、不顯示；正式型別與必填規則由文章詳情規格定義 | 編輯者／Sanity |

文章同樣依 Sanity draft／published 狀態決定是否公開，不另設第二個公開開關。只有文章、主要分類及至少一個標籤皆已發布，且 slug、標題、摘要與日期完整的資料可進入列表；未發布的個別標籤不顯示也不參與篩選，但文章仍可由其他已發布標籤被找到。資料不完整時不以 fixture 補位。日期由 `publishedAt` 格式化，不另存顯示字串。

## 狀態與行為

- **一般：** 預設顯示全部文章第 1 頁且不選標籤；目前主要分類、已選標籤及頁碼有文字或語意標示，不只依賴顏色。
- **Loading：** 保留頁面身份與篩選區輪廓，文章區使用低對比骨架並設 `aria-busy="true"`；不朗讀每個骨架項目。
- **完全空：** 顯示 `emptyMessage`，保留四個主要分類作為產品方向，但不顯示無資料標籤、0 筆計數、空頁碼或示範文章。
- **篩選結果空：** 保留目前主要分類與標籤選取狀態，說明沒有符合條件的文章，並提供清除標籤及返回「全部文章」的操作。
- **Error：** 保留 Header、頁面標題與 Footer，說明文章暫時無法載入並提供重新載入；不得回退成 fixture。
- **缺少選填內容：** 無代表圖時使用不含文字的品牌平面表面或讓文字自然擴展，不顯示破圖；不渲染空 alt 以外的虛構描述。
- **長內容：** 50 字標題、20 字標籤、單篇 8 個標籤及 200% 文字放大不得造成重疊或水平捲動。列表摘要視覺上最多顯示兩行，超出時以省略號收合；完整摘要仍保留在資料與文章內頁，不使用字串裁切。
- **篩選：** 分類或標籤操作後更新 URL、回到第 1 頁，並將焦點移至結果標題；選取或取消單一標籤不清除其他標籤，切換主要分類也保留已選標籤。若需重新請求，保留篩選器與既有結果至新資料完成，失敗時維持原狀並說明。
- **分頁：** 提供上一頁、下一頁與可辨識的頁碼；五頁以內顯示全部頁碼，超過五頁保留首尾與目前頁附近頁碼。不可用控制項使用原生 disabled 語意；切頁後更新 URL、捲回文章結果最上方，並將焦點移至結果標題。
- **互動回饋：** 文章入口、主要分類、標籤與頁碼都有等價的 hover／`focus-visible` 狀態；標籤選取狀態需可直接辨認，不得將多個連結互相巢狀。

## 響應式與視覺約束

- 延續 `DESIGN.md` 的暖紙、淺砂、深赭色域、繁中襯線標題、無襯線內文、直角與平面表面；不新增圓角卡片、陰影、柔焦療癒圖或大面積柿橘背景。
- 桌面採 C「文章地層長譜」：標題、導讀、主要分類與標籤帶之後，以中央細線將文章依發布日期交錯安置在兩側；日期、分類、標籤、標題與摘要保持可比較的位置。構圖不得改回通用等寬卡片網格或無限捲動。
- `<= 1023px` 使用單欄閱讀，地層線移至左側內容 rail，文章不再左右交錯；資訊順序固定為頁面身份、主要分類、標籤、結果、文章、分頁。四個主要分類與動態增加的標籤允許自然換行；標籤過多時可使用具可見狀態的展開／收合控制，不得只提供無提示的橫向滑動，也不得截掉標籤名稱。
- 主要內容左右留白沿用 `clamp(28px, 6vw, 116px)`；所有互動目標至少 44 × 44px。
- 至少驗證 1440、1023、768、390、320px 及 200% 文字放大。動態只用於狀態提示，且遵守 `prefers-reduced-motion`。

## 語意、鍵盤與替代文字

`main` 內只有一個 `h1`；主要分類與相關標籤為兩組有可理解名稱的篩選控制，標籤多選使用 checkbox 等原生多選語意，不假裝成單選 tab。文章結果為具可見標題的 `section`，文章集合使用 `<ul>`／`<ol>`，每篇標題使用一致的下一層 heading。發布日期使用 `<time datetime>`。主要分類若導向可分享網址使用原生連結；清除標籤與重新載入使用 `<button>`。鍵盤、視覺及 DOM 順序一致，焦點不得因資料更新而遺失。

代表圖若補充文章內容，alt 描述畫面提供的資訊且不重複標題；純裝飾圖使用空 alt。結果更新以簡短 live region 通知分類與結果狀態，不重讀整份列表。頁碼需有可理解的無障礙名稱，省略號不是可聚焦控制項。

## 驗收條件

1. `/articles` 使用共用 Header／Footer，Header 正確標示目前頁，主內容只有一個 `h1`。
2. 主要分類固定沿用四個 `courseCategory`：愛身體、撫慰心、究生命、展現美；文章後台只能選擇其中一個，不能新增第五個主要分類。
3. 後台可新增 `articleTag`，課程名稱標籤與「家族系統排列」等自訂標籤使用同一模型；發布後無需前端改碼即可出現在相關標籤篩選器。
4. 每篇文章必須有一個主要分類及 1–8 個不重複標籤。只有文章與主要分類皆已發布且必要摘要資料完整的文章出現在列表；draft、孤立 reference 或不完整資料不顯示。
5. 選取多個標籤時結果符合任一標籤；同時選擇主要分類時，結果還必須屬於該分類。切換分類保留標籤，任何篩選變更都回到第 1 頁。
6. `category`／重複 `tag`／`page` query 可分享、重新整理及由瀏覽器歷史還原；無效、重複或超量值會正規化且不產生空白頁。
7. 預設依 `publishedAt` 新到舊排序；相同日期仍有穩定順序。完成分類與標籤過濾後，再以每頁 8 篇分頁。
8. 完全空、篩選結果空、loading、error、缺圖及長內容都有清楚呈現，不以 fixture 或破圖補位；空結果可清除標籤或返回全部文章。
9. 只有一頁時不顯示頁碼；多頁可用滑鼠、觸控與鍵盤操作，切頁後回到文章結果最上方，且焦點與結果更新通知正確。
10. 每篇文章顯示主要分類、相關標籤、標題、摘要與發布日期，並以有效 slug 連到 `/articles/[slug]`；列表摘要最多顯示兩行並在溢出時呈現省略號，不顯示未定義的作者、閱讀時間或課程關聯。
11. 320–1440px 與 200% 文字放大無水平溢位或內容裁切，8 個文章標籤及大量篩選標籤可換行或存取，互動目標至少 44px，焦點與選取狀態不只依顏色。
12. heading、list、link、button、checkbox 與 `time` 語意正確；有意義圖片具有合適 alt，裝飾圖為空 alt，reduced-motion 設定受到尊重。
13. 標籤名稱更改不會變動 slug；使用中的標籤不可未經移除 reference 或下架文章直接刪除。未發布標籤不顯示且不參與篩選。
14. 正文未被總覽查詢或載入；文章詳情尚未完成時，不得把總覽標記為可正式發布的完整文章流程。

## 待決事項、依賴與下一階段

- 已確認：每篇文章只有一個主要分類，主要分類固定為既有四個 `courseCategory`；每篇可關聯多個 `articleTag`，且後台可新增標籤。
- 2026-10-15 已完成 [桌機三案](../design/review/articles-page-concepts-desktop/README.md)並選定 C「文章地層長譜」；示意日期統一使用 2026 年，手機版採單欄地層 rail。桌機與手機方向均已寫入 surface brief，規格更新為 `design-approved`。
- 工作假設待產品確認：多選標籤使用 OR 聯集，主要分類與標籤使用 AND 交集；若希望文章必須同時具備所有已選標籤，需在前端實作前改為 AND 規則。
- 工作假設待產品確認：課程名稱標籤只是獨立 `articleTag`，不自動同步或 reference `course`。若需由標籤連到課程或跟隨課程更名，需在 CMS 串接前補充關聯規則。
- 單篇文章頁 [`articles-detail.md`](articles-detail.md) 已完成 fixture 驅動前端原型與 UI 行為驗收並進入 `ui-verified`，定義可排序正文區塊、SEO 與後台自選相關文章；作者、課程關聯及自動推薦不在第一版範圍。詳情頁仍需 Sanity 串接與內容流程驗收。
- 正式頁面標題、導讀與空狀態文字已由 Studio 發布；既有 3 篇文章之外，2026-12-20 已依使用者提供的舊站來源新增並發布 5 篇尼騰系列文章。後續新增內容仍需逐篇確認來源與核准狀態。
- 標籤 slug 變更後的重新導向、標籤合併與刪除流程需在 schema 實作前定案；第一版先禁止直接刪除使用中的標籤。
- 已完成 `build-ui-prototype` 與 `verify-ui-behavior`：`/articles` 目前使用型別化 fixture 呈現 24 篇 2026 年示意文章，包含四分類、標籤複選、URL 還原、每頁 8 篇、完整狀態與桌機／手機地層版面。內容、日期與平面圖樣仍是示意，不代表正式文章或核准素材。
- 已完成本機 `integrate-sanity-content`：Studio 提供文章總覽單例、可新增的文章標籤與文章文件；文章主要分類只能 reference 既有四個 `courseCategory`，前台透過 published-only API、嚴格轉換與明確 empty／error 狀態讀取，不再以 fixture 作為主要資料。
- 2026-10-15 已在明確授權後執行 `validate-content-flow`：schema 已部署至 production dataset，隔離測試內容完成草稿隔離、首次發布、更新草稿不外洩、更新發布、匿名查詢、前台篩選／分頁、響應式與清理驗證。70 個隔離測試文件均已刪除；其後由人工後台測試編輯並發布正式 singleton，驗收腳本未覆寫或刪除人工內容。
- 人工回歸已完成並允許接續流程：主要分類 picker 的新舊文件重複問題已限制為四個正式 `course-category-*` ID，singleton 亦已由 Studio 成功發布。21:48 前台 `/api/articles` 實測回傳 `200 / ready`，可匿名讀取 4 個主要分類、3 個標籤與 3 篇文章；文章總覽狀態更新為 `verified`。正式文案與內容核准，以及單篇文章頁的 UI 驗收、Sanity 串接與內容流程，仍屬後續工作。

## 階段紀錄

- 2026-12-20：文章頁碼切換後會捲回文章結果最上方並聚焦結果標題，固定 Header 以 `scroll-margin-top` 保留閱讀空間；移除列表文章標題後方的裝飾短線。新增分頁捲動及 CSS 回歸測試，相關 78 項測試、Web typecheck 與 production build 通過。Web 全套 410 項中 408 項通過，兩項既有失敗仍為課程圖片標籤解析與執行師詳情舊樣式斷言；Computer Use 服務無可用瀏覽器，實際視覺驗收待服務恢復後補做。

- 2026-10-15：建立 draft 規格，完成範圍、URL 篩選、每頁 8 篇分頁、內容契約、狀態、無障礙與驗收條件。後續確認文章只有一個主要分類且固定沿用四個課程方向，另增可由後台維護、文章可多選的相關標籤；課程名稱與自訂主題使用同一獨立標籤模型。尚未進行視覺設計、前端、Sanity schema 或內容驗收。
- 2026-10-15：依 `shape-ui-direction` 完成 A／B／C 三個桌機構圖候選及 prompt 紀錄，已檢查三張 1440px 稿件可讀且非空白；等待選案，因此狀態仍為 `draft`。手機、互動、狀態頁、Vue、Sanity 與正式內容皆未開始。
- 2026-10-15：使用者選定 C「文章地層長譜」，確認桌機示意日期使用同一年度，並授權製作手機版。完成 390px 單欄手機稿、surface brief 與響應式約束，狀態更新為 `design-approved`；下一階段為 fixture 驅動前端原型，尚未執行程式、測試、CMS 或正式內容驗收。
- 2026-10-15：完成 `build-ui-prototype`。新增型別、篩選／排序／分頁工具、24 篇 2026 年 fixture、`ArticleOverview` 與 `/articles` 頁面；支援分類單選、標籤 OR 複選、URL canonicalization、焦點回復、8 篇分頁及 loading／空白／無結果／錯誤／缺圖／長內容。`npm run test` 共 184 項通過，`npm run typecheck` 與 `npm run build` 通過；1440、1023、768、390、320px 實機指標無水平溢位、控制項最小 44px，桌機中央線與手機左 rail 均正確。瀏覽器檢查產物位於 `.impeccable/review/articles-prototype/`；正式文章、圖片、Sanity 與文章詳情仍待後續階段。
- 2026-10-15：完成 `verify-ui-behavior`，狀態更新為 `ui-verified`。以 Chrome 檢查 1440、1023、768、390、320px 及 1440px／200% 文字縮放等效的 720px viewport，`scrollWidth` 均等於 viewport、每頁 8 篇、單一 `h1`、控制項最小 44×44px；桌機中央線與 `<=1023px` 左 rail 符合核准稿。實際操作確認標籤、分類、上一頁／下一頁、焦點回復、URL 及瀏覽器返回可還原狀態；修正次要文字對比與 0 筆結果 live region。桌機與手機截圖及 metrics 位於 `.impeccable/review/articles-prototype/`。Impeccable detector 為 0 個 anti-pattern，字級提示均為頁面專屬編排、未新增全站 token；`npm run test` 184 項、`npm run typecheck`、`npm run build`、`git diff --check` 全數通過。尚未驗證 Sanity 編輯、草稿隔離、正式發布、文章詳情與正式內容素材。
- 2026-10-15：完成本機 `integrate-sanity-content`，狀態更新為 `cms-integrated`。新增 `articlesPage`（固定 ID `articles-page`）、`articleTag`、`article` schema 與 Studio 結構；文章不設第二個公開開關，分類禁止新增並沿用 `courseCategory`，標籤可新增且文章可選 1–8 個。新增 published perspective 的 `/api/articles` 最小查詢與轉換，明確處理未設定、無效與讀取失敗，且總覽不查詢正文、不以 fixture 補正式資料。Web 全套 186 項測試、typecheck、build 通過；Studio 24 項測試、typecheck、build 通過。尚未部署遠端 schema、建立 production 測試內容或驗證草稿／發布／匿名讀取，下一階段需取得遠端操作授權後執行 `validate-content-flow`。
- 2026-10-15 21:06–21:10（Asia/Taipei）：在 production dataset 完成內容流程驗收。新增可重複執行且拒絕混入既有內容的 `validateArticlesFlow.ts`；建立 1 頁面、10 標籤、24 文章草稿，涵蓋 8 標籤、長標題／摘要、缺圖與三頁分頁。匿名草稿隔離、首次發布、更新草稿仍讀舊版、再次發布才讀新版均通過；真實前台於 1440／1023／768／720（200% 等效）／390／320px 無水平溢位，每頁 8 篇、控制項至少 44px，分類、標籤、歷史返回、頁碼及焦點回復通過。桌機與手機截圖及量測位於 `.impeccable/review/articles-content-flow/`；空集合量測位於 `.impeccable/review/articles-content-flow-empty/`。清理後驗證公開內容為 0，並只建立空白 `drafts.articles-page`；匿名 API 為 `empty`。最終 Web 33 檔／186 項與 Studio 24 項測試、兩側 typecheck 及 build 全數通過；僅有既知的 Volar、字型與 sourcemap 警告。本機 Studio 已啟動，但瀏覽器操作介面連續重置，未完成登入後實際開啟單例表單，故狀態仍為 `cms-integrated`。
- 2026-10-15 21:26（Asia/Taipei）：依人工測試修正文章「主要分類」重複選項。根因是 reference picker 同時列出舊 `courseCategory.*` 與正式 `course-category-*` 文件；schema 現在以固定 ID 查詢只顯示四個正式分類，並拒絕保存舊或未知 reference。新增回歸測試後 Studio 25 項測試、typecheck、build 通過，production schema 1/1 重新部署成功；待人工重新整理 Studio 確認選項去重。
- 2026-10-15 21:49（Asia/Taipei）：人工回歸後使用者允許接續流程。唯讀檢查確認 production 已由 Studio 發布 `articles-page`，沒有 singleton 草稿；隔離驗收用標籤與文章仍為 0，表示清理完整。真實 Nuxt `/api/articles` 回傳 `200 / ready`，包含 4 個主要分類、3 個標籤與 3 篇人工發布文章，確認 Studio 編輯／發布、匿名 Sanity 讀取及前台轉換已連通，狀態更新為 `verified`。最終 Web 34 檔／190 項與 Studio 25 項測試、兩側 typecheck 及 build 全數通過；build 仍只有既知的 Volar、字型與 sourcemap 警告。此狀態只代表文章總覽流程驗收完成；單篇文章頁與正式內容核准不在本階段範圍。
- 2026-10-16：單篇文章頁完成 `build-ui-prototype` 並更新為 `frontend-ready`。新增型別化 fixtures、兩種 Hero、三種正文區塊、完整狀態、SEO metadata 與手動 swiper；320–1440px、最小／最長內容及 200／404 路由已驗證。Web 35 檔／198 項測試、typecheck 與 production build 通過；下一階段為詳情頁 `verify-ui-behavior`，尚未串接 Sanity 或正式內容。
- 2026-10-16：單篇文章頁完成 `verify-ui-behavior` 並更新為 `ui-verified`。Chromium 驗證 320–1440px、200% 等效寬度、overlay／split／最小／最長內容、鍵盤 swiper、無 JavaScript 降級、對比、reduced motion、200／404；修正不可見卡片 Tab、索引重設與圖片載入。Impeccable detector 0 個反模式，Web 35 檔／199 項測試、typecheck 與 production build 通過；下一階段為詳情頁 Sanity 串接。


#### 筆記，不需要執行，可忽略
- 使用 `$develop-feature` 從 `docs/specs/articles.md` 接續下一個流程

#### 設計修正紀錄

- [x] `articles-detail` 第一輪電腦版的垂直 gap 過高；2026-10-16 第二輪三案已縮短首區上下留白、正文起點與延伸閱讀間距，待選案後再沿用至正式頁面。
- [x] 2026-10-16 第三輪已重新設計 banner 左側文章資訊，以及左右圖文與滿寬圖片區塊；中央大標題、摘要與右側直幅圖維持既有方向。六張 1440px 截圖的 finish review disposition 為 `ship`，但 A「紙頁展卷」／B「日期軸線」／C「深色座標」仍未選定；詳情頁維持 `draft`，手機、Vue 與 Sanity 待後續處理。
- [x] 2026-10-16 詳情頁桌機方向已收斂：使用 A 暖砂資訊牌，首區由後台選擇滿版橫圖遮罩或右側圖片窗；正文使用 B 破邊圖片軸線並移除分隔線；延伸閱讀移除底色與日期，顯示圖片、分類、標題、最多兩行摘要及按鈕。最終 finish review disposition 為 `ship`（6 項已解決、0 項部分解決、0 項未解決）；詳情規格已同步 `heroStyle` 與推薦圖片規則，但仍待手機、純文字、缺少代表圖及無相關文章狀態確認後才能標記 `design-approved`。
- [x] 2026-10-16 詳情稿已補上純文字 `richTextSection`；`--paragraph-gap: 0px` 使所有正文統一為 `16px / 2.1` 與 computed `33.6px` 基線，正文區塊 row gap 為桌機 `96px`／手機 `64px`。歷史檔名雖仍為 `articles-detail-selected-desktop.html`，同一原型已涵蓋 390px 的兩種 Hero、先圖後文單欄、單張 swiper，以及 `split` 無代表圖＋無相關文章狀態；當時規格暫維持 `draft`，後續已完成確認與壓力測試。
- [x] 2026-10-16 手機修正版已統一麵包屑交叉軸、將 `.edge-body` 上內距設為 `0`、內容章節與延伸閱讀標題改為全站詳情共用 `26px`，並把 swiper 手動切換速度調整為 `1500ms`；規格與設計系統 token 已同步。
- [x] 2026-10-16 使用者確認接續後完成 fixture 驅動 Nuxt 原型與最大長度壓力測試；詳情狀態為 `frontend-ready`，下一步是 UI 行為驗收，Sanity 串接仍未開始。
- [x] 2026-10-16 完成詳情頁 UI 行為驗收與鍵盤 carousel 修正；狀態為 `ui-verified`，下一步為 Sanity schema、published-only API 與安全 parser。

## 2026-10-24 總覽字體角色遷移

文章總覽的頁名、導讀、分類／標籤、結果標題、日期、文章標題、摘要與狀態已統一改用 `title-xl/md/sm`、`lead`、`body`、`label`、`meta`。桌機中央地層與手機單欄版面不變；type detector 為 0，完整 Web 測試、typecheck 與 build 通過，瀏覽器視覺與文字放大驗收待補。

## 2026-11-08 文章列表進場修正

文章結果區原本同時在外層使用 `.section-reveal`、每篇文章使用 `.item-reveal`，兩層透明度相乘會讓結果標題與卡片出現不同步的二次淡入。現已移除結果區外層動畫，結果標題與數量保持穩定可見，每篇文章卡只執行一次逐項淡入。文章與動效回歸 42 項、typecheck、production build 及 `git diff --check` 通過；Web 全套 394 項中 392 項通過，兩項既有失敗仍為課程圖片標籤解析與執行師舊樣式斷言。瀏覽器控制服務無法啟動，實際捲動節奏與 reduced-motion 畫面仍待人工補驗。

## 2026-12-20 尼騰系列內容匯入

依使用者提供的舊站 `neeten01`–`neeten05` 來源，在 production 發布 5 篇文章。內容沿用原標題、摘要、2025-09-24 發布時間、正文小標與段落，歸入「愛身體」及既有「再平衡能量按摩」標籤；五張來源代表圖已上傳並補替代文字。匿名 Sanity 查詢確認總覽必要欄位、圖片與 references 均可公開讀取。匯入工具為 `studio/scripts/importNeetenArticles.ts`，會在 ID 或 slug 衝突時拒絕覆寫。

## 2026-12-20 文章列表摘要修正

文章列表的 `.article-entry__excerpt` 已改為最多顯示兩行，內容超出時由 CSS 多行截斷呈現省略號；完整摘要文字仍保留在 DOM 與內容資料中，未使用 inline style 或修改內容字串。文章與樣式回歸共 18 項、typecheck、production build、type detector（0 項）及 `git diff --check` 通過；build 仍只有既有的 Volar、字型與 sourcemap 警告。瀏覽器控制服務目前不可用，桌機、手機及文字放大後的實際截斷畫面仍待人工確認。

## 2026-12-20 頭薦骨系列內容匯入

依使用者指定的四個舊站來源，在 production 新增並發布〈頭薦骨療法〉、〈挑戰的旅程〉、〈療癒的本質〉與〈等待順流〉。四篇沿用舊站 2024-09-24 發布時間、摘要、全文及代表圖，歸入「愛身體」與既有「生物動能頭薦骨」標籤；英文 slug 分別為 `craniosacral-therapy`、`journey-through-challenge`、`nature-of-healing`、`waiting-for-flow`。四篇以 weak reference 彼此設定 3 篇延伸閱讀，不會再次阻擋文章刪除。2026-12-20 將原本 46 個零碎正文 sections 重整為 10 個閱讀章節，260 個 blocks 全數保留；匿名 published 查詢確認各篇為 2／2／2／4 sections、內容可公開讀取。匯入工具預設只預覽；`--publish` 建立新文章，`--update` 以 revision guard 只更新既有四篇正文，`--verify` 執行匿名唯讀驗證。
