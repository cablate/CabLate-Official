---
title: "想在 Claude Code 混用 GPT、Gemini、GLM？用 model-relay 把它們變成子代理"
seoTitle: "Magpie 接 Claude Code：用 model-relay 混用 ChatGPT、Gemini 當子代理"
description: "訂了好幾家模型，每次換模型就要切視窗、重貼一次背景。這篇帶你用 model-relay 和 magpie 把 GPT、Gemini、GLM、DeepSeek 接進 Claude Code，從判斷要裝哪個、設定、派出第一個子代理，到怎麼確認它沒有跑回 Claude、怎麼移除。"
publishDate: 2026-10-20T15:00:00+08:00
updatedDate: 2026-12-27
category: AI工具實戰
tags: [Claude Code, model-relay, magpie, Subagent, Multi-Model, Agent Engineering]
readingTime: 8
draft: false
excerpt: "接 GLM、DeepSeek 只要裝 model-relay，接 GPT、Gemini 再加一個 magpie。先接一家、跑通第一次派工，再加第二家，出問題的時候才知道是哪裡壞掉。"
problemTag: "多家模型額度分散、切換工具斷工作流"
---
在 Claude Code 裝一個叫 model-relay 的外掛，就可以把其他家的模型註冊成子代理，不用離開目前的對話，直接讓 Claude 派其他模型去做事，再把結果帶回來。如果你想接 GPT 或 Gemini，就再搭配一個叫 magpie 的桌面程式。

model-relay 是我自己寫的，因為以前每次想換模型都得去改設定檔，而且一改，所有開著的 Claude Code 視窗都會跟著換，實在太累了。

## 什麼情況下會需要用到多個模型？

如果你現在用一家 AI 就能把事情做完，也沒遇到什麼瓶頸，我覺得不用急著搞多模型分工，搞不好你根本不需要。

我自己會在這三種情況混用不同家的模型：

1. 各家模型擅長的事情不太一樣，例如文章寫完之後請 Gemini 潤一次，或是讓 GPT 來審查 Claude 做出來的東西。
2. 有些雜事根本用不到最強的模型，交給便宜一點的模型處理，省下來的額度還可以拿去做其他事情。
3. 即使沒有訂閱 Claude，也可以透過其他模型，繼續使用自己已經調整好的 Claude Code。

## 你需要裝哪些東西？

這取決於你想接的模型有沒有支援 Claude 的訊息格式（Anthropic `/v1/messages`）。

| 你想接的模型 | 要裝什麼 | 需要準備什麼 |
| --- | --- | --- |
| GLM（z.ai）、DeepSeek、Kimi、MiniMax、OpenRouter | model-relay | 那一家的 API 金鑰 |
| GPT | model-relay ＋ magpie | ChatGPT 訂閱 |
| Gemini | model-relay ＋ magpie | Google AI Studio 的 API 金鑰 |

這兩個工具都在你自己的電腦上執行，[model-relay](https://github.com/cablate/model-relay) 負責決定每個請求要送去哪一家，[magpie](https://github.com/yetone/magpie) 則是把不同家的訊息格式轉成 Claude Code 看得懂的樣子。

第一次設定的話，我會建議先挑一家來接，確定能正常使用之後再加第二家，不然到時候出了問題，你還得花時間搞清楚是哪一家、哪個環節出了錯。

## 用 ChatGPT 或 Gemini 的訂閱來接，會不會被停權？

如果你打算直接使用訂閱方案的額度，這件事要在安裝之前先搞清楚，因為每一家的規定不一樣，也可能會變動。

Google 的規定寫得很清楚，[Gemini CLI 的官方問答](https://geminicli.com/docs/resources/faq/)提到，透過第三方工具借用 Gemini CLI 的登入來存取服務，違反使用條款，帳號可能會被停用。如果要在其他工具裡使用 Gemini，可以使用 Google AI Studio 或 Vertex AI 的 API 金鑰。

所以即使 magpie 有提供登入 Gemini 帳號的方式，我還是會建議你使用 API 金鑰，按用量付費。

OpenAI 這邊，[官方文件](https://developers.openai.com/siwc/quickstart)有開放符合資格的 Plus、Pro 用戶，在開源工具裡使用 ChatGPT 方案的額度，但工具也必須照它規定的方式串接。

我自己的 GPT 是用 ChatGPT 訂閱接的，不過我沒有查到 OpenAI 點名認可 magpie，如果你不想冒這個風險，就改用 OpenAI 的 API 金鑰。

## 第一步：接 GPT 或 Gemini 的人，先裝 magpie

如果你要接的是 GLM、DeepSeek 這類可以直接使用 Claude 訊息格式的模型，跳到第二步就好。

到 [usemagpie.ai](https://usemagpie.ai) 下載並安裝桌面版，打開之後進到 **Providers → Add provider**：

- **GPT**：用 ChatGPT 訂閱登入，如果你電腦上的 Codex 已經登入過，magpie 會自己找到。
- **Gemini**：選 Google Gemini，貼上從 Google AI Studio 申請的 API 金鑰。

加完之後，在終端機執行 `magpie models`，確認清單裡有出現你剛才加入的模型。

如果終端機找不到 `magpie` 這個指令，就直接去桌面版的模型清單看，如果連那裡都找不到模型，再回到 Providers 確認登入或金鑰的設定有沒有成功。

另外，magpie 裡面有一個 **Agents** 頁，也可以直接替 Claude Code 選模型，但這次不要去動它。因為它會修改 Claude Code 的 `~/.claude/settings.json`，而 model-relay 也會用到這個設定檔，這次交給 model-relay 管理就好。

## 第二步：安裝 model-relay

你的電腦需要有 Node.js 20 以上的版本，Claude Code 則需要 2.1.287 以上，接著在終端機執行這兩行：

```bash
claude plugin marketplace add cablate/model-relay
claude plugin install model-relay@model-relay
```

如果你要直接接 GLM、DeepSeek 這類使用 API 金鑰的模型，記得先把金鑰設成環境變數，再打開 Claude Code，不然它會讀不到。

以 DeepSeek 為例：

- Windows：執行 `setx DEEPSEEK_API_KEY "你的金鑰"`。
- macOS：在 `~/.zshrc` 加上 `export DEEPSEEK_API_KEY="你的金鑰"`。

設定完之後，把終端機和 Claude Code 都關掉重開。

透過 magpie 接模型的人不用另外做這件事，登入或金鑰的設定已經在 magpie 裡處理好了。如果你的 Claude Code 原本就開著，輸入 `/reload-plugins` 就可以載入剛才安裝的外掛。

## 第三步：直接讓 Claude 幫你設定模型

接下來就不用自己去研究設定檔了，在 Claude Code 輸入 `/provider setup`，後面直接告訴它你想接哪個模型，以及你希望怎麼設定。

如果你要直接接 DeepSeek，可以這樣寫：

```text
/provider setup 加入 deepseek，金鑰在環境變數 DEEPSEEK_API_KEY，先不要改 haiku 的去向，也不要設定額度備援
```

如果你要透過 magpie 接 Gemini，可以這樣寫：

```text
/provider setup 透過本機的 magpie（http://127.0.0.1:3425）加入 Gemini，名稱用 gemini，token 填 magpie 當佔位就好。先列出 magpie 目前有哪些 Gemini 模型讓我選。agent.description 寫「潤稿與第二意見」。先不要改 haiku 的去向，也不要設定額度備援。改任何設定檔之前先告訴我要改什麼
```

設定的過程中，不要把 API 金鑰直接貼進對話裡，Claude 也不應該跟你要金鑰。

等它設定完成之後，執行下面這個指令，檢查模型到底有沒有接成功：

```text
/provider doctor --ping
```

你要確認兩個地方：

- 有出現 `Config OK`。
- 最下面 `Upstream ping` 的清單裡，你剛加入的那一家前面有 `✓`。

如果看到 `⚠`，後面會告訴你原因和修正方式，最常見的情況就是讀不到 API 金鑰，或是忘記打開 magpie。

## 先不要急著開啟額度備援

你可能有注意到，上面兩個設定的範例，我都特別交代不要設定額度備援。

因為第一個加進來的模型，預設會在 Claude 額度用完的時候自動接手，但不同模型的能力有落差，我們未必希望原本交給 Claude 做的事情，做到一半就被換成其他模型。

如果你不希望發生這種情況，保險起見，再輸入一次 `/provider failover off` 把它關掉。

## 第四步：派出第一個子代理

找一份不含客戶資料或公司機密的文件來試，例如一篇已經寫好的文章草稿，我們先讓 Gemini 幫忙看看有沒有哪裡寫得不夠清楚。

```text
請派 model-relay:gemini 子代理，讀「草稿.md」，列出三個讀者可能看不懂的地方，附上原文句子和建議改法。

不要讓它修改檔案，結果拿回來之後，由你告訴我哪幾點值得改、哪幾點不用理會。
```

如果你接的是其他模型，把 `gemini` 換成剛才設定時取的名稱就好。

子代理在執行的時候，可以輸入 `/tasks`，確認它使用的是不是你指定的模型。確定整個流程都能跑通之後，平常就不用每次都寫這麼詳細，直接跟 Claude 說「給 Gemini 潤一次」就可以了。

## 小心，它有可能偷偷換回 Claude

如果你的 Claude Code 有設定 `availableModels`，也就是允許使用的模型清單，而你剛加進來的模型不在清單裡，Claude Code 會默默換成其他模型。

你以為自己找了 Gemini 來給第二個意見，結果搞不好從頭到尾都是 Claude 在看。

所以我在 model-relay 裡做了檢查，子代理開始和結束的時候都會核對一次使用的模型，如果跟指定的模型不一致，就會跳出提示。

看到提示的話，跟 Claude 說「把這個模型的 ID 加進 availableModels」，然後再派一次就好。

## 接好模型之後，還有三個實用的指令

除了把模型當成子代理來派工，下面這幾個功能也可以直接透過指令來調整。

## 1. 只換目前這個視窗的模型

輸入 `/provider`，在輸入框上方出現的面板選擇你想使用的模型，就可以切換目前這個對話使用的模型，其他開著的視窗不會受到影響。

不過如果你已經在一個很長的對話裡工作，這時候切回 Claude，它會需要重新讀取整段對話，額度也會用得比較多。

## 2. 把雜事交給便宜一點的模型

輸入 `/provider alias haiku deepseek`，原本會交給 Haiku 處理的工作，例如讀網頁時的摘要，就會改交給 DeepSeek。

如果想改回原本的設定，輸入 `/provider alias haiku claude` 就好。

## 3. 解決手機遠端遙控連不上的問題

輸入 `/provider rc on`，再開一個新的對話，這個設定才會生效。

如果你還想進一步限制 Claude 只能派哪些模型出去，可以搭配〈[用 Hook 強制檢查派工模型](/articles/subagent-model-hook-guard/)〉這篇文章裡的做法。

## 我的檔案會不會被送到其他家 AI？

會，而且你要注意的範圍不只有你指定它讀的那份檔案。

子代理雖然看不到你跟 Claude 的整段對話，但 Claude 寫給它的交辦內容、你的 `CLAUDE.md`，還有子代理自己打開來讀的檔案，都會送到你指定的那一家去。

因為子代理預設可以使用主對話的大部分工具，所以它也有能力自己去翻你工作區裡的檔案。

如果你的工作區裡有客戶資料或公司機密，最直接的做法就是不要把那個資料夾交給外部模型。

如果只是想讓其他模型幫忙看一段文字，可以請 Claude 在 model-relay 的設定裡限制那個子代理能用的工具，不讓它自己去翻檔案，由主對話把需要看的文字交給它就好。不過那段文字和你的 `CLAUDE.md` 還是會被送出去，這點要注意。

另外，使用 magpie 的人，可以到 **Settings → Privacy & Security** 打開遮罩功能，它會先在你的電腦上把金鑰、密碼、Email 這類字串換成代號，再把內容送出去，這個功能預設是關閉的。

但它能辨識的是有固定格式的字串，像是客戶名稱、合約內容這些機密資訊，就不能指望它幫你擋掉。

## 不想用了，怎麼把 Claude Code 恢復原狀？

model-relay 移除之後，背景的轉發程式還是會繼續跑，所以不要只解除安裝外掛就以為結束了，照下面的順序來做：

1. 先執行 `/provider doctor`，記下 `Router health` 那一行的 `pid` 號碼。
2. 如果你開過手機遙控，先執行 `/provider rc off`。如果有改過 haiku 的去向，就執行 `/provider alias haiku claude` 改回來。
3. 在終端機執行 `claude plugin uninstall model-relay@model-relay`。
4. 打開 `~/.claude/settings.json`，刪掉 `ANTHROPIC_BASE_URL` 那一行，記得順手檢查前後的逗號，不要把設定檔的格式弄壞，不然 Claude Code 會讀不到設定。
5. 關掉所有 Claude Code 視窗，再停掉第一步記下來的程式，Windows 執行 `taskkill /PID 號碼 /F`，macOS 執行 `kill 號碼`。

最後重新打開 Claude Code，確認可以正常對話，就代表已經回到原本直接連 Claude 的狀態。

## 接了這麼多模型，接下來要怎麼分工？

我覺得接好不同家的模型之後，比較值得花時間研究的是，手上的哪些工作值得交給其他模型做？我又希望它做完之後，帶什麼東西回來給我？

關於這部分，我另外整理了一篇〈[AI 子代理該怎麼用？派工前先搞清楚你要換回什麼](/articles/subagent-what-to-get-back/)〉，接好模型之後可以接著試試裡面的做法。
