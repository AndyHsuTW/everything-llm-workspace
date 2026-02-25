# Antigravity / Gemini 配置與功能轉移指南

這份指南說明如何將您現有的 Antigravity / Gemini 強大配置（包含 Skills、Workflows、Commands、MCP 等）順利轉移至其他新的或現有的專案中，確保跨專案開發時能保有一致的 AI 開發體驗。

## 1. 核心核心目錄的轉移

要將你的 AI 配置平移，最重要是複製這兩個隱藏資料夾：

### A. `.agents/` 資料夾 (負責提供 Workflows 與 Skills)
將專案根目錄下的 `.agents/` 資料夾完整複製到目標專案的根目錄中。
這個資料夾通常包含：
- **`skills/`**: 包含各種類別的 `SKILL.md` (例如 `backend-patterns`, `python-patterns`, `security-review` 等)。這些是 AI 的專精知識與開發準則。
- **`workflows/`**: 包含 `.md` 格式的各類斜線指令設定 (例如 `/plan`, `/e2e`, `/go-reviewer`)。複製過去後，你的 AI 代理馬上就能在另一個專案聽懂這些特定指令並執行對應流程。

**複製指令範例 (Windows)**:
```powershell
xcopy /E /I "C:\Projects\everything-claude-code\.agents" "C:\Your\New\Project\.agents"
```

### B. `.gemini/` 資料夾 (負責提供自訂 Commands)
將專案下的 `.gemini/` 資料夾（若有自訂 Command）複製到新專案。
- **`commands/`**: 內部包含如 `git-commit.toml` 等 AI 輔助指令設定。這決定了 AI 在特定情境（如產生 commit message）下的行為框架。

**複製指令範例 (Windows)**:
```powershell
xcopy /E /I "C:\Projects\everything-claude-code\.gemini" "C:\Your\New\Project\.gemini"
```

## 2. MCP 伺服器配置 (外部工具整合)

如果您在原專案有整合 Playwright (瀏覽器)、資料庫 (如 ClickHouse, Postgres) 或是其它外部工具，這是透過配置 MCP (Model Context Protocol) 達成的。

尋找您工作區內的 `mcp-configs/mcp-servers.json` 或是全域的 MCP 設定檔（像是 `.gemini` 底下的 `mcp_config.json`）。
- **作法**：將 `mcp-configs` 資料夾複製過去，或手動將 `mcp-servers.json` 的伺服器定義（例如 `browsermcp`, `playwright`）加入新專案的配置中。

## 3. 全域記憶與使用者規則 (User Rules)

目前 Antigravity / Gemini 能聽懂您的偏好（例如：講中文、KISS & YAGNI、嚴格遵守 SOLID 等），這是基於您的 **全域層級記憶（Global User Rules）**。
- **全域記憶 (Global Memory):** 儲存於 `C:\Users\<username>\.gemini` 的全域配置中，這部分**不需要額外轉移**，對任何新專案都會自動生效。
- **專案級記憶 (Local Memory):** 若某些特定的規則是綁在專案內的設定檔，或您希望將特定語氣/規則寫死給團隊，可透過 `/instinct-export` 或維護特定的 `README.md` / `RULES.md`，讓 AI 載入該專案的特殊需求。

## 4. 懶人包：跨專案配置轉移腳本 (Powershell)

若您想建立一個一次性轉移的腳本，可以將以下內容存為 `migrate-ai-config.ps1`：

```powershell
param (
    [Parameter(Mandatory=$true)]
    [string]$TargetProjectPath
)

$SourcePath = "C:\Projects\everything-claude-code"

Write-Host "開始複製 .agents 資料夾 (Skills & Workflows)..."
xcopy /E /I /Y "$SourcePath\.agents" "$TargetProjectPath\.agents"

if (Test-Path "$SourcePath\.gemini") {
    Write-Host "開始複製 .gemini 資料夾 (Commands)..."
    xcopy /E /I /Y "$SourcePath\.gemini" "$TargetProjectPath\.gemini"
}

if (Test-Path "$SourcePath\mcp-configs") {
    Write-Host "開始複製 mcp-configs 資料夾..."
    xcopy /E /I /Y "$SourcePath\mcp-configs" "$TargetProjectPath\mcp-configs"
}

Write-Host "轉移完成！請重啟目標專案的編輯器視窗或 AI 工作階段以載入配置。"
```

## 總結

1. **`.agents/` 包含了所有腦內知識與流程 (/slash-commands)** -> **最重要，必搬！**
2. **`.gemini/` 包含客製功能指令** -> 依需求搬移。
3. **`mcp-configs/` 包含外部大腦與工具 (Browser, DB)** -> 如果新專案也需要這些工具，務必搬移。
4. **你的個人調性與指導原則 (User Rules)** -> 已於 Global 全域設定，預設自動生效。
