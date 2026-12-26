---
title: "Claude Code Cloud Session 怎麼用？哪些工作適合丟上雲端，環境又該怎麼設定？"
seoTitle: "Cloud Session 怎麼用？Claude Code 雲端環境設定與額度算法"
description: "測試跑太久、電腦一直塞車？這篇教你用三個條件判斷哪些工作可以丟上 Claude Code 的 Cloud Session、怎麼設定一次環境讓後面多開的都能直接用，以及額度怎麼算，附一段可以直接複製的指令。"
publishDate: 2026-12-26T12:00:00+08:00
category: AI工具實戰
tags: [Claude Code, Cloud Session, AI 工作流, 子代理]
readingTime: 6
draft: false
excerpt: "AI 改程式碼很快，時間都花在等測試跑完。三個條件判斷哪些工作能丟上 Cloud Session，環境設定一次就能重複用，額度先跑一個量過再決定開幾個。"
problemTag: "等測試跑完、電腦一直塞車"
---
現在 AI 改程式碼已經很快了，真正花時間的反而是在等腳本、測試驗證、CI/CD 跑完，當你趁這些時間去弄第二個第三個專案，電腦的 CPU 和記憶體就開始塞車了。

所以我現在正在嘗試把能丟到 Cloud Session 跑的工作通通丟上去，自己的電腦留給非得在本機做的事情，Cloud Env 也可以事先設定好，後面要多開幾個都不用從頭準備環境。

## 一、符合這三個條件，就可以考慮丟上 Cloud Session

Cloud Session 就是在雲端開一台機器讓 Claude Code 幫你做事，每個 Session 都有獨立的虛擬機，使用 Ubuntu 24.04、x86_64 的環境，硬體規格大約是 4 vCPU、16 GB 記憶體、30 GB 硬碟。

用了幾個小時，我最直接的感想就這兩句：

1. 沒有綁 OS 環境的開發，無腦用！
2. 非 GPU 的工作直接丟上去就對了！

實際在挑工作的時候，我會先看這三個條件：

- 作業系統：工作能不能在 Linux 上完成？
- 運算需求：不需要 GPU，而且機器的記憶體、硬碟夠不夠用？
- 檔案位置：工作需要的檔案是不是都在雲端能取得的專案裡？

三個條件都符合，而且是原本要開個背景程序或子代理，等它跑完再看結果的事情，就可以拿來試試看。

## 哪些工作可以直接丟，哪些還得留在本機？

例如你有兩個專案都要跑自動化測試，測試需要的程式碼和檔案都在 GitHub 上，就可以分別開 Cloud Session 去跑，不用讓兩套測試在自己的電腦上搶資源。

但如果你要處理影片，素材全部都在自己的電腦裡，那就算是 CPU 能夠完成的工作，也得先讓雲端取得那些素材才能做。

Cloud Session 開啟時會從 GitHub 重新下載一份專案，所以專案裡的 `CLAUDE.md`、`.claude/skills`、`.claude/agents`，以及 `.claude/settings.json` 裡的 Hooks，在一次只選一個專案的情況下都會跟著上去，但你自己電腦裡 `~/.claude` 的個人設定、Skill 和 Agent 不會。

如果有些工作在本機能跑、丟到雲端卻不能跑，可以先檢查是不是少了這些設定或檔案。

## Mac 上才能做的工作呢？

Cloud Session 本身是 Linux，如果你的工作需要用到 Xcode，就沒辦法直接在這台雲端機器上執行。

不過 Pro、Max、Ultra、Team 方案可以透過 Claude 桌面版，在設定裡開啟 Let cloud sessions use this computer，讓 Cloud Session 使用自己的 Mac 執行 Xcode 建置，這時候實際跑建置的依然是你的電腦。

## 二、Cloud Env 設定一次，後面多開的 Session 都能直接使用

Cloud Env 可以設定腳本做初始化並且能建立快照，多開 Cloud Session 做更快！

這是我覺得很好用的地方，因為你不用每次開 Cloud Session 都再交代 Claude 一次要安裝什麼東西，而是先把環境設定好，之後開的每個 Session 都可以從準備好的快照開始。

## 步驟 1：開啟 Cloud Session，確認專案能夠使用

目前 Pro、Max、Ultra、Team 方案可以使用 Cloud Session，Enterprise 則需要有包含 Claude Code 的席位。

有四個地方可以開：

- 瀏覽器：[claude.ai/code](https://claude.ai/code)
- 手機：Claude App 的 Code 分頁
- 桌面版：環境選單選擇 Cloud
- 終端機：使用以下指令

```
claude --cloud "要做的事"
```

第一次設定建議直接從網頁開始，用 claude.ai 帳號登入後，照著畫面連接 GitHub，私人專案需要另外安裝 Claude GitHub App。

Pro、Max、Ultra 會自動有一個叫 Default 的環境，你可以先確認要使用的 GitHub 專案和環境都能選到，如果找不到私人專案，就回頭檢查 GitHub App 的安裝及存取權限。

如果是從終端機開啟 Cloud Session，也要記得先把本機還沒推上 GitHub 的 commit 推上去。

## 步驟 2：建立一個專案專用的 Cloud Env

在 claude.ai/code 開新 Session 的畫面，點開訊息框下方那一排的第一個選單，選擇 New environment。

裡面有三個主要設定：

- Network access：設定環境可以連到哪些網域，預設的 Limited 已經能連到常見的套件庫。
- Setup script：在 Session 開啟之前執行的 Bash 腳本，用來安裝專案需要的工具及套件。
- Environment variables：設定工作需要使用的環境變數，共用環境所需的 API 金鑰則使用 Network secrets。

設定好之後按 Add environment，就可以在環境選單裡選擇剛剛建立的 Cloud Env，如果沒看到，就先確認環境是否已經儲存完成。

## 步驟 3：請 Claude 幫你寫初始化腳本

Cloud Session 已經預裝 Python、Node.js、Java、Go、Rust、Docker、PostgreSQL、Redis、Chrome 等工具，但有些專案需要的東西可能沒有，例如 .NET SDK，所以要先看專案到底缺了什麼再裝。

如果不知道怎麼寫，可以直接在 New environment 的視窗裡點 Set up with Claude，把下面這段指令丟給它。

```
請幫我建立這個專案的 Cloud Env，讓之後開啟的每個 Cloud Session 都能直接執行開發工具與測試。

1. 檢查專案的相依套件、環境需求、建置與測試指令，如果無法讀取專案文件，先告訴我需要提供哪些檔案。
2. 確認 Cloud Session 已經預裝哪些工具，只安裝缺少的項目。
3. 產出適合 Ubuntu 24.04、以 root 權限執行的 Bash Setup script，盡量在五分鐘內完成。
4. 列出安裝過程需要存取的額外網域，以及需要設定的環境變數名稱。
5. 將需要持續執行的服務另外整理成 Session 開啟後的啟動指令。
6. 提供一組可以驗證環境安裝成功的指令，包含檢查工具是否存在，以及如何執行專案測試。

必要的安裝失敗時請明確報錯，非必要且允許失敗的安裝才使用 || true。
```

Claude 會先給你一張建議設定的卡片，確認內容之後按接受才會儲存，如果設定裡缺少專案必要的工具，就請它補進去再接受。

## 步驟 4：開兩個 Session，確認環境真的能重複使用

Setup script 會在 Session 開啟前以 root 權限執行，腳本需要在大約五分鐘內成功跑完才會存成快照，之後開新的 Session 就可以跳過這些安裝步驟。

可以直接這樣驗證：

1. 使用剛建立的 Cloud Env 開第一個 Session。
2. 執行 Claude 整理給你的環境驗證指令，確認需要的工具、套件及測試都能正常執行。
3. 選擇相同的 Cloud Env，再開第二個 Session。
4. 在第二個 Session 執行同一組驗證指令，確認不必再手動安裝一次。

如果第一個 Session 就開不起來，先檢查初始化腳本有沒有執行失敗、需要下載套件的網域是否有開放，或者安裝時間是不是太長。

另外有兩件事要注意：

- 快照只會保留檔案，裝好的套件、下載好的 Docker 映像會留下來，但像資料庫這種需要持續執行的程式，每個 Session 還是要重新啟動。
- 修改 Setup script、調整允許存取的網域，或者經過大約兩天之後，環境會重新執行腳本建立快照。

這樣一個專案的環境就準備好了，之後要平行開好幾個 Cloud Session，只要選擇同一個 Cloud Env 就好。

## 三、Cloud Session 怎麼算額度？可以同時開幾個？

我之前也是停在以為雲端機器要另外計費，但現在 Cloud Session 是吃原本的訂閱額度，機器本身沒有另外收費。

不過 Cloud Session 跟你平常使用 Claude、Claude Code 都是消耗同一池額度，同時跑多個 Session，額度消耗也會按比例增加。

用了幾個小時，額度消耗感覺和本地開一堆 subagent 差不多，可以用 Cloud Session 當本地子代理的替代，至於平行開啟的數量，我自己開了 30 幾個，沒有遇到數量上限。

## 先跑一個工作，看看吃多少額度

既然是吃訂閱額度，就可以先拿自己平常會做的工作來試，不用一開始就開一堆。

1. 開始前記下目前的訂閱用量。
2. 開一個 Cloud Session，交代它完成一項工作。
3. 做完後再看一次訂閱用量，記下這次的變化。
4. 根據剩餘額度和實際工作需求，決定要不要同時多開幾個。

觀察的這段時間盡量不要同時使用其他 Claude 工作，否則很難分辨額度是被哪個工作消耗掉的。

如果是會修改程式碼的工作，可以在 Session 旁邊的 Changes 卡查看異動內容，確認結果後再決定是否建立 PR，離開前也記得請 Claude 把需要保留的程式碼 commit 並 push，因為機器閒置後可能會被收回。

不過我還是比較摳，2026 年 12 月這波兩倍額度活動結束後，就會調整成吃資源的單一工作，或是單純要跑測試需要機器用（不會無腦當 Agent 在開）。

讓很多流程不要卡死在我的電腦硬體限制，是我比較在意的。

如果你現在手上就有一套每次跑都要等很久的測試，而且已經符合前面那三個條件，就先開一個 Cloud Session，把平常在本機下的測試指令丟給它跑，看看結果和額度消耗，再決定下一個工作要不要也丟上去。
