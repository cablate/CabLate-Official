import { siteConfig, withCabAiAttribution } from './siteConfig';

export type DiagnosticLayerCode =
  | 'task_contract'
  | 'context_data'
  | 'tools_permissions'
  | 'memory_state'
  | 'acceptance_recovery';

export const diagnosticChoices = [
  { value: 'supported', label: '有，我確定' },
  { value: 'uncertain', label: '不確定' },
  { value: 'missing', label: '沒有' },
] as const;

export const diagnosticLayers = [
  {
    code: 'task_contract',
    number: '01',
    title: '任務與完成條件',
    question: 'AI 知道這次要交給你什麼成果嗎？',
    check: '回頭看你當時怎麼交代工作。AI 知不知道要用什麼資料、交出什麼成果？限制、什麼時候該停、最後由誰驗收，有沒有講清楚？',
    symptom: '請 AI 整理資料，它寫了一大篇分析，卻沒有交出你真正需要的表格。',
    correction: '把「幫我處理這件事」改成「用＿＿當輸入，交出＿＿格式的成果；完成後檢查＿＿，遇到＿＿就停下來回報」。',
    result: '先把輸入、輸出、限制、什麼時候停、怎麼驗收寫下來，下次直接照用。',
    cta: '學怎麼把做對的方法寫成 Skill',
    destination: withCabAiAttribution(siteConfig.cabAi.agentSkillUrl, 'diagnostic_task_contract'),
    destinationCategory: 'agentskill',
  },
  {
    code: 'context_data',
    number: '02',
    title: '背景資訊與資料（Context）',
    question: 'AI 真的讀過這次工作需要的資料嗎？',
    check: '確認 AI 實際讀過哪些檔案、對話和版本。你自己看得到的東西，AI 不一定也看得到。',
    symptom: '明明前面交代過，AI 卻像沒看過一樣；或是用了舊資料，甚至把互相矛盾的內容混在一起。',
    correction: '把過期和無關的資料移開，告訴 AI 這次該讀哪些檔案、以哪個版本為準。',
    result: '先確認它實際讀到哪些資料、哪個版本，再決定要不要補。',
    cta: '翻 Claude Code 手冊繼續查',
    destination: withCabAiAttribution(siteConfig.cabAi.handbookUrl, 'diagnostic_context'),
    destinationCategory: 'handbook',
  },
  {
    code: 'tools_permissions',
    number: '03',
    title: '工具與權限',
    question: '這次要用的工具和權限，AI 都有嗎？',
    check: '工作需要查網站、改檔案、執行程式或發送通知，就先確認 AI 真的有這些工具，也有權限用。',
    symptom: '請 AI 改一份檔案，它卻只告訴你該怎麼改；或是做到一半，才發現根本沒有權限。',
    correction: '先講清楚 AI 可以用哪些工具、能動到什麼程度，哪些事要先問你，做不了時怎麼告訴你。',
    result: '先列出要用的工具、現有權限和要你點頭的地方，免得做到一半卡住。',
    cta: '翻 Claude Code 手冊繼續查',
    destination: withCabAiAttribution(siteConfig.cabAi.handbookUrl, 'diagnostic_tools'),
    destinationCategory: 'handbook',
  },
  {
    code: 'memory_state',
    number: '04',
    title: '記憶與工作進度（Memory）',
    question: '上次做對的方法和目前的進度，有沒有留下來？',
    check: '看哪些做法值得留到下次，哪些只跟這次工作有關。換一個新對話，AI 知不知道要從哪裡接著做？',
    symptom: '上次花很多時間才教會 AI，開個新對話又得教一遍；有時還把上次的進度套到這次。',
    correction: '把以後還會用到的做法、限制和例外留下來，目前的進度另外記。下次開工，只給 AI 需要的部分。',
    result: '先把長期做法和這次進度分開，只留下次真的會用到的。',
    cta: '學怎麼把做對的方法寫成 Skill',
    destination: withCabAiAttribution(siteConfig.cabAi.agentSkillUrl, 'diagnostic_memory'),
    destinationCategory: 'agentskill',
  },
  {
    code: 'acceptance_recovery',
    number: '05',
    title: '成果檢查與出錯後的處理',
    question: '你知道怎麼確認它做完了，出錯後又該從哪裡繼續嗎？',
    check: '你是怎麼確認成果能用的？有沒有測試、檢查清單或要親自看的地方？中途出錯，找不找得回已經做好的部分？',
    symptom: 'AI 說完成了，你卻不知道它檢查過什麼；做到一半出錯，也不知道從哪一步開始有問題，只好全部重來。',
    correction: '先加一個能實際確認成果的檢查。出錯時，記下最早的異常，找出最後做對的那一步，再從那裡接著做。',
    result: '先補一個看得到的檢查，記下最後做對的那一步和從哪裡重來。',
    cta: '翻 Claude Code 手冊繼續查',
    destination: withCabAiAttribution(siteConfig.cabAi.handbookUrl, 'diagnostic_recovery'),
    destinationCategory: 'handbook',
  },
] as const;

export type DiagnosticLayer = (typeof diagnosticLayers)[number];
