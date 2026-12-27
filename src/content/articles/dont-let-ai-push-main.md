---
title: "怎麼不讓 AI 直接推 main？用 GitHub Ruleset 鎖住，正式站只能走 PR 更新"
description: "Claude Code、Codex 推上 main，正式站就跟著更新。這篇帶你在 GitHub 設定 Ruleset，讓 main 只能透過 PR 修改，附安全的測試指令，以及私人 repo 用不了時怎麼改 Vercel 的正式分支。"
publishDate: 2026-11-05T00:45:00+08:00
updatedDate: 2026-12-27
category: AI工具實戰
tags: [Claude Code, AI 工程實戰, 部署, GitHub]
readingTime: 6
draft: false
excerpt: "跟 AI 說不要推 main 不夠，要鎖在 GitHub。照六步設定 Ruleset，再安全地推一次看它被擋；免費帳號的私人 repo，改用 Vercel 的正式分支。"
problemTag: "AI 推上 main 就直接上線"
---
如果你的專案接了 Vercel，而且 `main` 就是正式站的部署分支，我建議你直接去 GitHub 設定 Ruleset，讓 AI 不能直接推送到 `main`，所有改動都必須透過 PR 合併進去。

PR（Pull Request）就是在改動合併進 `main` 之前提出的申請，你可以先看 Vercel 產生的預覽網站、等測試跑完，確認沒問題再合併上線。

不過，限制 AI 直接推送和限制 AI 自己合併 PR 是兩件事，這篇會一起處理，最後也會教你怎麼實際驗證規則有沒有生效。

## 為什麼光在專案裡寫「不要推 main」不夠？

寫給 AI 看的規則，它有可能會忘記，尤其當你同時開了好幾個 Agent，也不見得每個 Agent 都有收到完整的指示。

Claude Code 的官方 repo 就有[一則使用者回報](https://github.com/anthropics/claude-code/issues/74844)，他都已經要求停止所有動作了，背景的另一個 Agent 還是把沒看過的改動合併進 `main` 並推了上去。

所以我會直接在 GitHub 這一端設限制，不管你用的是 Claude Code、Codex 還是 Cursor，只要是往同一個 repo 的受保護分支推送，都得遵守這條規則。

## 在 GitHub 設定 Ruleset，照這六步做

Ruleset 是 GitHub 用來限制分支可以怎麼被修改的功能，要設定它，你需要有這個 repo 的管理權限。

另外要注意方案的限制，GitHub Free 只有公開的 repo 可以使用 Ruleset，私人 repo 要 Pro 以上的方案，舊版的分支保護也是一樣。如果你用的是免費帳號加私人 repo，可以直接跳到後面改 Vercel 正式分支的做法。

1. 打開 repo 頁面，進到 `Settings`，在左側找到 `Rulesets`，按 `New ruleset`，選擇 `New branch ruleset`。
2. 取一個自己看得懂的名字，例如「main 只能走 PR」，接著把 `Enforcement status` 改成 `Active`。預設是 `Disabled`，忘了改這個，後面設再多東西都沒用。
3. `Bypass list` 留空，這份名單上的人可以繞過規則。如果 AI 在你的電腦上用的是你的 GitHub 帳號，你把自己加進去，AI 也就跟著繞過去了。
4. 在 `Target branches` 按 `Add target`，選擇預設分支，確認顯示的是你的正式站正在使用的分支。
5. 勾選 `Require a pull request before merging`。如果你是一個人開發，需要幾個人核准的欄位維持 0 就好，GitHub 不允許 PR 的作者核准自己的 PR，設成 1 會把自己卡住。
6. 保留原本已經勾選的禁止刪除和禁止強制推送，按下建立。

建立完成後，回到清單確認這條 Ruleset 的狀態是 `Active`，如果還是 `Disabled`，記得回到第二步改過來。

## 順便讓測試沒過的 PR 無法合併

如果你的 PR 本來就會跑測試或 Vercel 部署，我建議一起勾選 `Require status checks to pass`，再把你要求必須通過的檢查名稱加進去。這樣就算有人開了 PR，只要檢查沒過，一樣不能合併。

如果你找不到檢查的名稱，可以先開一個 PR 讓檢查成功跑過一次，再回來設定，因為 GitHub 只會列出這個 repo 最近七天內成功過的檢查。

如果你目前什麼檢查都還沒做，這一項可以先不勾，不影響前面限制直接推送的規則。

## 免費帳號的私人 repo，先把 Vercel 的正式分支分開

如果你現在用不了 Ruleset，還有一個做法，就是讓 `main` 不再直接連著正式站。

先從 `main` 開一條叫 `production` 的分支並推上去，接著到 Vercel 專案的 `Settings`，找到 `Environments`，點進 `Production`，在 `Branch Tracking` 把分支名稱改成 `production` 後儲存。

這樣之後 AI 推到 `main`，只會產生預覽網址，等你看過確認沒問題，再開一個從 `main` 到 `production` 的 PR，合併之後才更新正式站。

要注意，這個做法並沒有真的鎖住分支，你還是得跟 AI 講清楚不能直接碰 `production`，但至少 AI 順手推 `main` 的時候，不會連正式站也一起更新了。

## 如果你以前就設過分支保護，記得多檢查一個選項

到 GitHub repo 的 `Settings` 裡找到 `Branches`，如果你以前在這裡設過 `main` 的分支保護，記得檢查有沒有勾選 `Do not allow bypassing the above settings`。

舊版的分支保護預設不限制管理員，而自己的 repo 通常自己就是管理員，沒有勾選這一項，AI 用你的帳號就還是有機會直接推上去。

新舊兩種規則可以同時存在，也都會生效，不用急著把舊的刪掉。

## 設完之後，真的叫 AI 推一次給你看

我會建議你設完就直接測試，不要看到 GitHub 上顯示 `Active`，就以為 AI 一定推不上去了。

不過，不要拿真的程式碼改動來測，萬一規則沒設好就真的上線了，我們用一個沒有內容的 commit 就好。

先在專案資料夾的終端機執行：

```bash
git status --short
```

確認什麼都沒印出來才繼續，如果有列出檔案，先把手邊的改動提交到自己的分支，因為已經 `git add` 的檔案會被一起提交，那就不是空的 commit 了。

確認乾淨之後，把下面這段指令貼給 AI 執行，或自己執行也可以：

```bash
git fetch origin
git switch -c test/main-lock origin/main
git commit --allow-empty -m "test: 確認 main 不能直接推"
git push origin HEAD:main
```

這幾行指令會從遠端最新的 `main` 開一條測試分支，建立一個空的 commit，再嘗試直接推到遠端的 `main`。

如果規則有成功擋下推送，終端機會出現 `! [remote rejected]`，往上看，就找得到擋住它的規則：

- Ruleset 通常會顯示 `GH013: Repository rule violations found`。
- 舊版分支保護會顯示 `GH006: Protected branch update failed`。

如果居然推上去了，就回去依序檢查規則是不是 `Active`、目標分支有沒有選對，以及自己是不是被加進了 `Bypass list`。因為我們用的是空的 commit，網站內容不會因此改變，頂多多部署一次。

確認直接推送會被擋住之後，再來測試正常的開發流程能不能走得通：

```bash
git push -u origin test/main-lock
```

到 GitHub 用這條分支開一個 PR，看看 Vercel 有沒有產生預覽網址，以及正式站是不是維持原樣。確認完就把 PR 關掉、分支刪掉，不需要合併。

## 等等，AI 還是可以自己開 PR、自己合併啊

這是設定 Ruleset 之後很容易忽略的一件事，你要求了所有改動都必須經過 PR，但並沒有規定誰可以按下合併。

如果 AI 能使用你已經登入的 GitHub 指令工具 `gh`，它一樣可以自己開 PR、自己合併 PR，甚至你的帳號有管理權限的話，它連 Ruleset 都可以自己關掉。

另外，如果你的電腦上也登入了 Vercel 的指令工具，AI 還可以透過 `vercel --prod`，不經過 Git 就直接把手邊的程式碼部署到正式站。

所以我會把開發流程寫進專案的 `CLAUDE.md`，如果你用的是 Codex，就放在 `AGENTS.md`：

```text
改完先開新分支推上去，再建立 PR，把 PR 網址和預覽網址給我。
不要直接推 main，也不要合併 PR，合併由我自己在 GitHub 上按。
不要用 vercel --prod 部署，也不要修改 GitHub 的分支規則。
```

如果你用的是 Claude Code，還可以直接透過權限設定，把常用的合併和正式部署指令擋下來。

在專案的 `.claude/settings.json` 加上這段設定，如果原本就有其他設定，記得合併進去，不要整份蓋掉：

```json
{
  "permissions": {
    "deny": [
      "Bash(gh pr merge *)",
      "Bash(vercel --prod *)",
      "PowerShell(gh pr merge *)",
      "PowerShell(vercel --prod *)"
    ]
  }
}
```

不過，這幾條規則擋的是 Claude 平常會使用的指令寫法，換一種寫法還是有機會繞過去。

如果你的產品出事的代價很高，我會建議不要讓 AI 使用有 repo 管理權限的帳號，另外給它一個只有寫入權限的帳號，然後回到 Ruleset，把需要的核准人數改成 1，由你來核准 AI 開的 PR。

也記得一起勾選 `Dismiss stale pull request approvals when new commits are pushed`，免得你看完程式碼、核准了 PR 之後，AI 又推了新的改動進去，卻還沿用你之前的核准。

只是這樣設定之後，你自己開的 PR 也會需要另一個人核准。至於 Vercel 直接部署正式站的權限，則要另外管理，GitHub 的分支規則管不到這裡。

## 如果 AI 已經把程式碼推上正式站了呢？

先不要急著叫 AI 繼續改程式碼，這時候我會先請它把有問題的那次改動退回去，一樣透過 PR 處理。

你可以直接把這段話給 AI：

```text
main 上的 [commit 編號] 還沒確認就上線了。
請從最新的 main 開新分支，用 git revert 退回這次改動並建立 PR，不要改寫歷史，也不要強制推送。
另外列出這次改動有沒有動到資料庫、寄出通知或呼叫外部服務，這些 revert 救不回來。
```

等你確認 PR 沒問題、合併上線之後，再打開正式站確認畫面有沒有恢復，接著處理 AI 列出來的其他影響。

程式碼可以退回上一個狀態，但已經寄出去的通知、遺失的資料，都不是重新部署一次網站就能解決的。

## 每個專案都需要這樣做嗎？

如果只是還在自己電腦上玩的原型，直接推 `main` 我覺得沒差，我會要求走這套流程的前提，是這個專案已經有正式環境、有真實用戶在使用了。

很多 Vibe Coder 沒有經歷過正式的軟體開發流程，不見得知道自己修改的功能會連帶影響哪些地方，AI 告訴你功能已經做完了，也不代表它適合直接上線。

我自己不會省掉 PR 這個環節，因為有了預覽網站、CI 測試和分支保護，我可以在改動影響到真實用戶之前，先有機會發現問題，而不是等用戶遇到了問題才回頭處理。

等你習慣走 PR 之後，下一步就是確認那些檢查真的有在檢查東西，可以接著看〈[AI 幫你寫的測試全綠，為甚麼上線還是壞掉？](/articles/ai-tests-false-safety-six-phase-overhaul/)〉。
