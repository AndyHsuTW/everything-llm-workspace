# Copilot CLI 持續學習系統

## 概述

這是一套以 Prompt 驅動的學習系統，專為 GitHub Copilot CLI 設計。它能從日常工作中萃取可重複使用的模式（patterns），以「本能」（instinct）的形式儲存，並透過演化（evolve）將其轉化為永久的 Copilot 設定檔（skills、instructions、agents），讓 AI 助手隨著使用時間越來越聰明。

本系統改編自 Claude Code 的持續學習機制（`skills/continuous-learning-v2/`）。核心差異在於：Claude Code 透過 hooks 自動觀察；Copilot CLI 沒有 hook 系統，因此改用使用者主動觸發的 Prompt 方式。

## 架構

```
                    日常工作 Session
                           |
                           v
            +-----------------------------+
            |   使用者正常使用               |
            |   Copilot CLI 工作            |
            +-----------------------------+
                           |
                           | 完成複雜工作後，執行
                           | /continuous-learning -> learn
                           v
            +-----------------------------+
            |   模式萃取                    |
            |   - 錯誤解決方案              |
            |   - 使用者偏好修正            |
            |   - 重複性工作流程            |
            |   - 專案慣例                  |
            +-----------------------------+
                           |
                           | 儲存為 YAML 檔案
                           v
            +-----------------------------+
            |   ~/.copilot/learned/       |  <-- 中繼儲存區
            |   instincts/personal/*.yaml |      （不會被自動載入）
            |   instincts/inherited/*.yaml|
            +-----------------------------+
                           |
                           | /continuous-learning -> evolve
                           v
            +-----------------------------+
            |   演化為永久的               |
            |   Copilot 設定檔             |
            +-----------------------------+
                           |
              +------------+------------+
              |            |            |
              v            v            v
        .github/      .github/     .github/
        skills/    instructions/ copilot-instructions.md
                                        |
                                        v
                              每次 Session 自動載入
                              = Copilot 變得更聰明
```

## 重要：學習成果如何生效

Copilot CLI **不會**自動載入 `~/.copilot/learned/` 目錄中的檔案。該目錄僅作為原始本能的中繼儲存區。

**Copilot 每次 Session 自動載入的路徑：**

| 路徑 | 是否自動載入？ |
|------|--------------|
| `.github/copilot-instructions.md` | 每次 Session 自動載入 |
| `.github/instructions/*.md` | 根據當前檔案類型條件載入 |
| `.github/skills/*/SKILL.md` | 僅在使用者輸入 `/skill-name` 時載入 |
| `.github/agents/*.agent.md` | 僅在使用者呼叫 agent 時載入 |
| `~/.copilot/learned/**` | **永遠不會自動載入** |

**要讓學習成果永久生效**，本能必須被演化到以下位置之一：

1. **附加到 `.github/copilot-instructions.md`** -- 適用於應該永遠生效的規則（影響力最大）
2. **建立 `.github/skills/<name>/SKILL.md`** -- 適用於按需觸發的專門工作流程
3. **建立 `.github/instructions/<name>.md`** -- 適用於特定檔案類型的指引

## 快速開始

### 第一步：萃取模式

```
1. 完成一個複雜的工作 Session（除錯、重構、功能開發）
2. 輸入：/continuous-learning
3. 選擇：learn
4. Agent 分析 Session 並提出本能建議
5. 確認要儲存哪些本能
```

### 第二步：檢視累積的知識

```
1. 輸入：/continuous-learning
2. 選擇：status
3. 查看按領域分組的本能及信心分數
```

### 第三步：讓學習永久生效

```
1. 同一領域累積 3 個以上本能
2. 輸入：/continuous-learning
3. 選擇：evolve
4. Agent 將本能聚合為 skill/instruction
5. 將產生的檔案複製到 .github/skills/ 或附加到 .github/copilot-instructions.md
6. 提交到 Git -- 所有團隊成員都受益
```

## 功能說明

### learn（學習）

分析當前 Session，萃取值得保存的模式。

**偵測的模式類型：**

| 模式類型 | 範例 |
|---------|------|
| 錯誤解決方案 | "ESLint import 順序錯誤時，先執行 `eslint --fix`" |
| 使用者偏好修正 | "使用者偏好 spread operator 而非 Object.assign" |
| 除錯技巧 | "parser 回傳空結果時，檢查 CRLF 換行符" |
| 變通方案 | "Library X 必須先呼叫 init() 才能使用" |
| 專案慣例 | "此專案使用 bare assert 測試，不使用 jest" |
| 工具偏好 | "編輯檔案前一定先搜尋 codebase" |
| 重複工作流程 | "新增 API 端點的順序：route -> controller -> test -> docs" |

**不會萃取的項目：**
- 簡單的打字錯誤修正
- 一次性的 API 故障
- 瑣碎的語法錯誤

**信心分數分配：**

| 條件 | 信心分數 |
|------|---------|
| 單次觀察 | 0.3 |
| 2-3 次觀察 | 0.5 |
| 使用者明確表達的偏好 | 0.7 |
| Session 中重複出現的模式 | 0.7 |
| 多次確認的觀察 | 0.85 |

### status（狀態）

顯示所有本能，按領域分組，依信心分數排序。

```
node scripts/copilot/instinct-cli.js status
node scripts/copilot/instinct-cli.js status --domain testing
```

輸出範例：

```
============================================================
  INSTINCT STATUS - 共 6 個
============================================================
  個人:  5
  繼承:  1

## TESTING (3)

  ███████░░░  70%  bare-assert-test-pattern
              trigger: when writing tests in this project
              action: Use bare Node.js assert with custom test() helper...

  ███████░░░  70%  isolated-temp-dir-for-tests
              trigger: when writing tests that read/write files
              action: Use os.tmpdir() + Date.now() as isolated temp dir...

## WORKFLOW (2)

  █████████░  85%  copilot-skill-as-entry-point
              trigger: when designing features for Copilot CLI
              action: Use .github/skills/*/SKILL.md as single entry point...
```

### evolve（演化）

將 3 個以上相關本能聚合為更高層級的結構。

**演化類型：**

| 類型 | 適用時機 | 範例 |
|------|---------|------|
| Skill | 描述程式風格或應永遠套用的模式 | `prefer-functional` + `use-immutable` + `avoid-classes` -> `functional-patterns` skill |
| Prompt | 描述可重複的使用者工作流程 | `migration-step-1` + `migration-step-2` + `migration-step-3` -> `/new-migration` prompt |
| Agent | 描述複雜的多步驟流程 | `debug-logs` + `debug-isolate` + `debug-reproduce` -> `debugger` agent |

```
node scripts/copilot/instinct-cli.js evolve
```

**演化後**：將產生的檔案從 `~/.copilot/learned/evolved/` 複製到 `.github/skills/`、`.github/prompts/` 或 `.github/agents/` 才會生效。

### export（匯出）

匯出本能與團隊成員分享。

```
node scripts/copilot/instinct-cli.js export --output team-instincts.yaml
node scripts/copilot/instinct-cli.js export --domain testing --min-confidence 0.7
```

匯出的檔案僅包含模式描述（不含程式碼、檔案路徑或敏感資料）。

### import（匯入）

從分享的檔案匯入本能。

```
node scripts/copilot/instinct-cli.js import team-instincts.yaml --dry-run  # 預覽
node scripts/copilot/instinct-cli.js import team-instincts.yaml            # 執行
```

合併策略：
- 新本能：加入 `inherited/` 目錄
- 重複項：保留信心分數較高的版本
- 衝突項：跳過並標記供手動審查

## 本能格式

每個本能是一個 YAML 檔案，儲存在 `~/.copilot/learned/instincts/personal/`：

```yaml
---
id: normalize-crlf-before-parsing
trigger: "when writing a text parser that splits on newline characters"
confidence: 0.7
domain: "debugging"
source: "session-observation"
created: "2026-02-22"
last_validated: "2026-02-22"
observations: 1
---

# Normalize CRLF Before Parsing

## Action
Always normalize CRLF to LF at the start of any text parsing function.

## Evidence
- Parser split on \n but Windows files had \r\n, causing silent empty results
- Fix: content.replace(/\r\n/g, '\n') at parse entry point

## When to Apply
Any parser reading files that may have been created on Windows.
```

**欄位說明：**

| 欄位 | 說明 |
|------|------|
| `id` | Kebab-case 唯一識別碼 |
| `trigger` | 此本能應在何時啟動 |
| `confidence` | 0.3（初步）到 0.95（幾乎確定） |
| `domain` | 分類：code-style、testing、debugging、workflow、security 等 |
| `source` | 建立方式：session-observation、inherited、user-stated |
| `observations` | 此模式被觀察到的次數 |

**信心分數生命週期：**

| 分數 | 意義 | AI 行為 |
|------|------|---------|
| 0.3 | 初步觀察 | 記錄但不主動套用 |
| 0.5 | 中等信心 | 在明確相關時套用 |
| 0.7 | 高信心 | 主動套用 |
| 0.9 | 幾乎確定 | 核心行為，永遠套用 |

信心分數**上升**：模式被再次觀察、使用者確認行為。
信心分數**下降**：使用者修正行為、模式長期未被使用。

## 儲存結構

```
~/.copilot/learned/                    # 中繼儲存區（不會被自動載入）
  instincts/
    personal/                          # 個人學習的本能
      prefer-spread-operator.yaml
      bare-assert-test-pattern.yaml
    inherited/                         # 從團隊成員匯入的本能
      team-coding-standards.yaml
  evolved/                             # 由 evolve 功能產生的檔案
    skills/
      functional-patterns/SKILL.md
    prompts/
      new-migration.prompt.md
    agents/
      debugger.agent.md

.github/                               # Copilot CLI 自動載入的路徑
  copilot-instructions.md              # <-- 將演化後的規則附加到此處（永遠生效）
  skills/
    continuous-learning/SKILL.md       # /continuous-learning 入口點
    evolved-xxx/SKILL.md               # <-- 將演化後的 skill 複製到此處
  agents/
    learning-observer.agent.md         # 模式分析 Agent
```

## 使用情境

### 情境一：個人開發者的日常學習

```
第 1 天：除錯一個 CRLF 解析問題
  -> /continuous-learning -> learn
  -> 儲存：normalize-crlf-before-parsing（信心：0.3）

第 5 天：另一個 parser 出現相同問題
  -> /continuous-learning -> learn
  -> 更新：normalize-crlf-before-parsing（信心：0.5，觀察次數：2）

第 14 天：檢視累積的本能
  -> /continuous-learning -> status
  -> 看到 3 個領域共 8 個本能

第 15 天：將測試相關本能演化為 skill
  -> /continuous-learning -> evolve
  -> 產生：testing-conventions skill
  -> 複製到 .github/skills/testing-conventions/SKILL.md
  -> 提交到 Git
  -> 現在 /testing-conventions 每次 Session 都可用
```

### 情境二：團隊知識分享

```
資深工程師：兩週累積 15 個本能
  -> /continuous-learning -> export --min-confidence 0.7
  -> 分享：senior-patterns.yaml（8 個高信心本能）

初級工程師：匯入團隊知識
  -> /continuous-learning -> import senior-patterns.yaml
  -> 取得 8 個本能到 inherited/ 目錄
  -> 下次 /continuous-learning -> status 顯示團隊模式

團隊：將共享模式演化為專案標準
  -> /continuous-learning -> evolve
  -> 產生 .github/copilot-instructions.md 追加內容
  -> PR 審查 -> 合併 -> 全團隊自動受益
```

### 情境三：跨工具分享（Claude Code <-> Copilot）

本能使用與 Claude Code（儲存於 `~/.claude/homunculus/`）相同的 YAML 格式，可跨工具分享：

```
# 從 Claude Code Session 匯出
# （Claude Code 使用 /instinct-export）

# 匯入到 Copilot
/continuous-learning -> import ~/claude-instincts.yaml
```

## CLI 工具參考

`scripts/copilot/instinct-cli.js` 是跨平台的 Node.js CLI 工具：

```
node scripts/copilot/instinct-cli.js <command> [options]

指令：
  status                      顯示所有本能
  import <file> [--dry-run]   從檔案匯入本能
  export [--output <file>]    匯出本能
  evolve [--generate]         分析並聚合本能

選項：
  --domain <name>             依領域篩選
  --min-confidence <n>        最低信心分數門檻
  --dry-run                   預覽但不執行變更
  --output, -o <file>         輸出檔案路徑
```

**環境變數：** 設定 `COPILOT_LEARNED_DIR` 可覆寫預設儲存路徑（`~/.copilot/learned/`），適用於測試情境。

## 專案檔案索引

| 檔案 | 用途 |
|------|------|
| `.github/skills/continuous-learning/SKILL.md` | 入口點 -- `/continuous-learning` skill |
| `.github/agents/learning-observer.agent.md` | 模式分析 Agent |
| `.github/copilot-instructions.md` | 引用學習系統（每次自動載入） |
| `scripts/copilot/instinct-cli.js` | 跨平台 CLI 工具 |
| `.github/prompts/learn.prompt.md` | 詳細的 learn 指引（參考用） |
| `.github/prompts/evolve.prompt.md` | 詳細的 evolve 指引（參考用） |
| `.github/prompts/instinct-status.prompt.md` | status 顯示參考 |
| `.github/prompts/instinct-export.prompt.md` | export 參考 |
| `.github/prompts/instinct-import.prompt.md` | import 參考 |
| `tests/copilot/instinct-cli.test.js` | 單元測試（21 個） |
| `tests/copilot/learning-flow.test.js` | 整合測試（4 個） |
| `tests/copilot/skill-structure.test.js` | SKILL.md 結構驗證（17 個） |
| `tests/copilot/e2e-learning.test.js` | E2E 生命週期測試（14 個） |

## 比較：Claude Code vs Copilot CLI

| 面向 | Claude Code | Copilot CLI |
|------|-------------|-------------|
| 觀察方式 | Hooks（自動，100% 覆蓋） | Prompt 驅動（使用者主動觸發） |
| 學習觸發 | PreToolUse/PostToolUse/Stop hooks | `/continuous-learning` -> learn |
| 背景觀察者 | Haiku agent 透過 bash | `learning-observer` agent |
| 自動載入本能 | 是（session-start hook） | 否（必須演化到 `.github/`） |
| 儲存路徑 | `~/.claude/homunculus/` | `~/.copilot/learned/` |
| 腳本執行環境 | Python + Bash | Node.js（跨平台） |
| 永久化學習 | 透過 hooks 自動套用 | 演化到 `.github/` 並提交 |
| 本能格式 | YAML | YAML（相同格式，可跨工具互通） |
