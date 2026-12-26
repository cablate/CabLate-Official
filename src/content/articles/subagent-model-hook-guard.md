---
title: "Claude Code 子代理一直燒 Opus 額度？用 Hook 強制檢查派工模型"
seoTitle: "Claude Code 子代理模型守門：用 PreToolUse Hook 攔截誤用 Opus 與時段分流"
description: "CLAUDE.md 寫了「子代理用便宜模型」，額度還是燒在 Opus 上？附兩種做法：改兩個設定讓全部子代理用同一個模型，或裝一支可以直接複製的 Hook，沒指定模型、指定 Opus、子代理又往下派都會被擋。"
publishDate: 2026-11-01T18:30:00+08:00
updatedDate: 2026-12-27
category: AI工具實戰
tags: [Claude Code, Subagent, Hooks, model-relay, Agent Engineering]
readingTime: 7
draft: false
excerpt: "規則寫在 CLAUDE.md，AI 忙起來還是會忘。改成每次派工前先過一支腳本，模型用錯就退回去叫它改。腳本和設定都可以直接複製，也可以把網址丟給 Claude Code 請它裝，裝完還有一段指令能當場測。"
problemTag: "子代理一直偷燒 Opus 額度"
---
如果你已經在 CLAUDE.md 裡寫了子代理要用便宜的模型，結果 Claude 還是一直派 Opus 出去做事，我會建議你直接用 Hook 來處理，讓 Claude 每次派工之前都經過腳本檢查，模型用錯了就擋下來，讓它自己改完再派一次。

這也是我一直以來用 AI 的習慣，當 AI 漏做了什麼我覺得它應該要做的事情，我就會請它把這段流程寫成腳本檢查並放進 Hook，避免用規則記憶。

## 為什麼 CLAUDE.md 寫了規則，額度還是燒在 Opus 上？

Sub-agent，也就是子代理，是 Claude 從主對話另外派出去做事情的 AI，做完之後把結果交回來給主對話，但消耗的額度還是跟你的主對話算在一起。

Claude Code 在決定子代理要用哪個模型時，會依照以下順序：

1. 派工當下指定的 `model`
2. 子代理設定檔裡指定的 `model`
3. `CLAUDE_CODE_SUBAGENT_MODEL` 這個設定
4. 以上都沒有，就沿用主對話的模型

所以當你主對話用的是 Opus，而 Claude 派工時又忘了指定模型，在沒有其他模型設定的情況下，派出去的就會是 Opus。

除此之外，Claude Code 還有一個叫做 `fork` 的功能，可以把整個主對話複製一份出去做事，用的也是主對話的模型，這個功能預設是開著的，Claude 可以自己決定要不要使用，而且子代理自己還可以再往下派子代理，最多到三層。

我自己的體感是新版 Opus 更愛開 Sub-agent，沒有透過 Hook 等機制設置防護閘門，一次開個五到十個，額度真的經不起這樣燒。

## 如果所有子代理都用便宜模型，改兩個設定就好

如果你的需求很單純，就是主對話用 Opus，所有派出去的子代理都用 Haiku，那可以先不用寫 Hook，Claude Code 本身就有提供設定。

在專案資料夾的 `.claude/settings.json` 裡加入以下內容：

```json
{
  "env": {
    "CLAUDE_CODE_SUBAGENT_MODEL": "haiku",
    "CLAUDE_CODE_SUBAGENT_MODEL_FORCE": "1"
  }
}
```

如果原本就有這個檔案，把這兩個設定加進原有的 `env` 就好，不要把整份設定檔蓋掉。

這個設定需要 Claude Code v2.1.257 以上，設定好之後，即使 Claude 派工時自己指定了其他模型，也會被忽略並使用 Haiku，你可以趁子代理還在執行的時候輸入 `/tasks`，看子代理那一列顯示的是不是 Haiku，如果不是，就請 Claude 幫你確認版本以及剛才的設定有沒有正確加進去。

不過這個設定有兩種情況管不到：

- 使用 `fork` 派出去的子代理
- 設定成沿用主對話模型、並在子代理裡執行的 Skill

如果你希望 Claude 可以自己在 Sonnet 和 Haiku 之間選擇，又想把 `fork` 和子代理繼續往下派工的行為擋掉，那就用下面這個方法。

## 想要有條件地限制模型，就裝一支 Hook

Hook 是 Claude Code 在特定時間點會自動執行的腳本，我們這次要用的是 `PreToolUse`，也就是 Claude 準備呼叫工具、但還沒真的執行的那個時間點，這時候我們就可以先檢查它準備怎麼派工。

如果檢查沒過，腳本就回傳 `deny`，Claude 不但沒辦法執行這次派工，還會收到我們寫在腳本裡的理由。

就這樣，真的，它忘了指定模型，讓 Hook 教他做人。

## 直接請 Claude Code 幫你裝好

你不需要自己會寫 Hook，把這篇文章的網址丟給 Claude Code，再把下面這段話貼給它就好。

```text
請閱讀這篇文章，依照文章提供的守門腳本與設定，在目前的專案中建立 Sub-agent 模型檢查 Hook。

請先確認我的環境有沒有安裝 Node.js，並檢查現有的 .claude/settings.json，將 Hook 設定合併進去，不要覆蓋原本的設定。

完成後請確認腳本路徑與 Hook 設定是否正確，並測試不帶 model 的派工會被擋下來、帶上 sonnet 或 haiku 的派工可以通過。
```

下面這兩段就是要交給 Claude Code 的程式碼和設定，你也可以自己動手建立。

## 第一步：建立守門腳本

把下面這段程式碼存成專案資料夾裡的 `.claude/hooks/subagent-model-guard.mjs`，這支腳本需要電腦有安裝 Node.js 才能執行。

```js
// 子代理模型守門：派工送出前先檢查，不合規就退回，理由會直接回給 Claude
import fs from 'node:fs';

const input = JSON.parse(fs.readFileSync(0, 'utf8') || '{}');
const { subagent_type: type = '', model = '' } = input.tool_input || {};

function deny(reason) {
  console.log(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'deny',
      permissionDecisionReason: reason,
    },
  }));
  process.exit(0);
}

// 1. 子代理自己又往下派
if (input.agent_id) {
  deny('子代理不能再派子代理，請自己做完；需要幫手就寫在回報裡，由主對話決定。');
}

// 2. fork 會沿用主對話的模型，指定 model 也沒用
if (type === 'fork') {
  deny('不要用 fork，它會沿用主對話的模型。請改派一般子代理，並帶上 model: "sonnet" 或 "haiku"。');
}

// 3. 沒指定模型，或指定了最貴的那幾個
if (!model || /opus|fable/i.test(model)) {
  deny('請帶上 model: "sonnet" 或 "haiku" 再派一次，不要用 Opus。');
}
```

這支三十幾行的腳本會依序檢查三件事：

1. 子代理自己又往下派子代理，擋掉。
2. 使用 `fork` 派工，擋掉。
3. 沒有指定 `model`，或指定的模型名稱包含 `opus`、`fable`，擋掉。

第三種情況被擋下來時，Claude 會收到這段訊息：

> 請帶上 model: "sonnet" 或 "haiku" 再派一次，不要用 Opus。

只要前兩項檢查沒問題，Claude 帶上 Sonnet 或 Haiku 就可以正常派工。

## 第二步：讓 Claude 每次派工之前都執行腳本

把下面這段設定加進專案資料夾的 `.claude/settings.json`，如果已經有這個檔案了，一樣是合併進去，不要整份蓋掉。

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Agent",
        "hooks": [
          {
            "type": "command",
            "command": "node \"$CLAUDE_PROJECT_DIR/.claude/hooks/subagent-model-guard.mjs\""
          }
        ]
      }
    ]
  }
}
```

設定好之後輸入 `/hooks`，確認剛才設定的 Hook 有沒有出現在裡面，如果沒有，就請 Claude 檢查設定檔的位置、內容以及腳本路徑。

如果你希望自己電腦上所有的 Claude Code 專案都套用這支 Hook，也可以請 Claude 把腳本和設定放到使用者資料夾底下的 `~/.claude/`，並把設定裡的腳本路徑一起改好。

## 裝完之後，實際讓 Claude 被擋一次給自己看

這支腳本在 Claude Code 2.1.358 上實際跑過，沒帶模型、指定 Opus，還有子代理自己往下派，三種都會被擋下來，Claude 也會收到腳本給它的理由，換成便宜的模型之後就通過了檢查。

你可以開一個新的 Claude Code 對話，貼上這段指令：

```text
請派一個 Sub-agent 幫我看看目前專案的資料夾結構。

第一次派工時請刻意不要帶 model 參數，我要測試 Hook 是否會擋下這次派工，如果被擋下來，再依照 Hook 回傳的理由修正參數並重新派工。
```

你要確認的是以下三個動作有沒有發生：

- 第一次沒帶 `model` 的派工被擋下來。
- Claude 收到要求使用 Sonnet 或 Haiku 的理由。
- Claude 補上正確的模型，重新派工並通過檢查。

如果第一次沒帶模型就直接派出去了，輸入 `/hooks` 看看這支 Hook 有沒有被載入，如果有，就請 Claude 檢查是不是有正確攔截到派工的動作，以及腳本能不能正常執行。

## 真的需要用 Opus，或想依照時段分配模型怎麼辦？

要調整哪些模型可以用，改的是守門腳本裡第三項檢查，也就是判斷有沒有帶 `model`、帶了什麼模型的那段程式碼，你可以請 Claude 根據自己的需求加上允許使用 Opus 的條件，前面兩項檢查照常執行。

我很喜歡把雜事派給便宜的模型，不少事情不需要用到最強的模型，如果你有興趣把這些事情派給其他家的模型，可以先看看這篇：〈[想在 Claude Code 混用 GPT、Gemini、GLM](/articles/claude-code-multi-model-routing-and-subagent-relay/)〉。

例如你已經在自己的環境接好了 DeepSeek 和其他模型，希望離峰時段都用 DeepSeek、尖峰時段換成另一個模型，你就可以請 Claude 幫你在第三項檢查裡加入時段的判斷，離峰派到其他模型就擋下來，尖峰派到 DeepSeek 也擋下來，並且告訴 Claude 這個時段應該要用哪個模型。

時段和模型都要依照自己的環境來設定，如果你根本沒接好 DeepSeek 就照搬這個規則，那整個離峰時段可能連一個子代理都派不出去。

## 管住模型之後，下一個問題是這件事該不該派

假設你把開發與測試拆成兩個 Sub-agent，兩者都要讀取同一包程式碼，Context 讀了兩次，成本增加了，效率卻不見得有提升。

我在評估 AI 工作流時會看三件事，能不能減少我的介入、Token 消耗是否划算，以及能不能提升正確率與可驗證性，至於什麼樣的事情值得派出去做，我在〈[AI 子代理該怎麼用？派工前先搞清楚你要換回什麼](/articles/subagent-what-to-get-back/)〉這篇文章裡有更完整的說明。
