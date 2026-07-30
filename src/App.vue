<script setup lang="ts">
/**
 * App.vue — 聊天界面
 *
 * 职责：
 *  1. 展示对话消息（用户输入、Agent 回复）
 *  2. 提供输入框发送消息
 *  3. 通过 window.electronAPI 与主进程通信
 */

import { ref, onMounted, nextTick } from "vue";

// ---- 数据结构 ----

interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  text: string;
}

// ---- 状态 ----

const messages = ref<ChatMessage[]>([]);
const inputText = ref("");
const isRunning = ref(false);
const chatContainer = ref<HTMLElement | null>(null);
const showSettings = ref(false);

// 配置
const apiKey = ref("");
const baseUrl = ref("");
const model = ref("");

// 工具列表
const toolList = ref<{ name: string; description: string }[]>([]);

let nextId = 1;

function addMessage(msg: Omit<ChatMessage, "id">) {
  messages.value.push({ ...msg, id: nextId++ });
  scrollToBottom();
}

async function scrollToBottom() {
  await nextTick();
  chatContainer.value?.scrollTo({
    top: chatContainer.value.scrollHeight,
    behavior: "smooth",
  });
}

// ---- 发送 ----

function send() {
  const text = inputText.value.trim();
  if (!text || isRunning.value) return;

  if (!apiKey.value) {
    showSettings.value = true;
    return;
  }

  addMessage({ role: "user", text });
  inputText.value = "";
  isRunning.value = true;
  window.electronAPI.send(text);
}

// ---- 配置 ----

function saveConfig() {
  window.electronAPI.setConfig({
    apiKey: apiKey.value,
    baseUrl: baseUrl.value || undefined,
    model: model.value || undefined,
  });
  showSettings.value = false;
}

// ---- 工具管理 ----

async function refreshTools() {
  toolList.value = await window.electronAPI.listTools();
}

async function uploadTool() {
  await window.electronAPI.uploadTool();
  await refreshTools();
}

// ---- 事件监听 ----

onMounted(async () => {
  const config = await window.electronAPI.getConfig();
  if (config.apiKey) {
    apiKey.value = config.apiKey;
    baseUrl.value = config.baseUrl || "";
    model.value = config.model || "";
  }

  // 加载工具列表
  await refreshTools();

  window.electronAPI.onEvent((event) => {
    switch (event.type) {
      case "text":
        addMessage({ role: "assistant", text: event.text });
        break;
      case "error":
        addMessage({ role: "assistant", text: `错误: ${event.message}` });
        break;
      case "done":
        isRunning.value = false;
        break;
      // thinking / tool-call / tool-result 静默处理，不显示
    }
  });
});
</script>

<template>
  <div class="app">
    <!-- 顶栏 -->
    <header class="header">
      <div class="logo">DeepAgent</div>
      <button
        class="icon-btn"
        @click="showSettings = !showSettings"
        :title="showSettings ? '关闭设置' : '设置'"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <circle cx="12" cy="12" r="3" />
          <path
            d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"
          />
        </svg>
      </button>
    </header>

    <!-- 设置面板（折叠） -->
    <transition name="slide">
      <div v-if="showSettings" class="settings-panel">
        <div class="settings-row">
          <label>API Key</label>
          <input
            v-model="apiKey"
            type="password"
            placeholder="sk-..."
            class="input"
          />
        </div>
        <div class="settings-row">
          <label>Base URL</label>
          <input
            v-model="baseUrl"
            placeholder="https://api.openai.com/v1"
            class="input"
          />
        </div>
        <div class="settings-row">
          <label>模型</label>
          <input v-model="model" placeholder="gpt-4o" class="input" />
        </div>
        <button class="save-btn" @click="saveConfig">保存</button>

        <!-- 工具管理 -->
        <div class="tools-section">
          <div class="tools-header">
            <span class="tools-title">已加载工具 ({{ toolList.length }})</span>
            <button class="upload-btn" @click="uploadTool">+ 上传工具</button>
          </div>
          <div v-for="tool in toolList" :key="tool.name" class="tool-item">
            <span class="tool-name">{{ tool.name }}</span>
            <span class="tool-desc">{{ tool.description }}</span>
          </div>
          <div v-if="toolList.length === 0" class="tool-empty">暂无工具</div>
        </div>
      </div>
    </transition>

    <!-- 聊天区域 -->
    <div ref="chatContainer" class="chat">
      <!-- 空状态 -->
      <div v-if="messages.length === 0" class="empty">
        <div class="empty-icon">🤖</div>
        <div class="empty-title">Hi，我是 DeepAgent</div>
        <div class="empty-hint">输入消息开始对话，我会调用工具帮你完成任务</div>
      </div>

      <div v-for="msg in messages" :key="msg.id" class="msg" :class="msg.role">
        <div class="bubble" :class="msg.role + '-bubble'">
          {{ msg.text }}
        </div>
      </div>

      <!-- 思考指示器 -->
      <div
        v-if="
          isRunning &&
          (messages.length === 0 ||
            messages[messages.length - 1].role === 'user')
        "
        class="msg assistant"
      >
        <div class="bubble assistant-bubble typing">
          <span></span><span></span><span></span>
        </div>
      </div>
    </div>

    <!-- 输入区域 -->
    <div class="input-bar">
      <input
        v-model="inputText"
        @keyup.enter="send"
        :disabled="isRunning"
        placeholder="输入消息..."
        class="input-box"
      />
      <button
        @click="send"
        :disabled="isRunning || !inputText.trim()"
        class="send-btn"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <line x1="22" y1="2" x2="11" y2="13" />
          <polygon points="22 2 15 22 11 13 2 9 22 2" />
        </svg>
      </button>
    </div>
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family:
    -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;
  background: #0f0f17;
  color: #e4e4e7;
  overflow: hidden;
}

.app {
  display: flex;
  flex-direction: column;
  height: 100vh;
  max-width: 720px;
  margin: 0 auto;
}

/* ---- Header ---- */
.header {
  display: flex;
  align-items: center;
  padding: 14px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}
.logo {
  font-size: 16px;
  font-weight: 700;
  background: linear-gradient(135deg, #a78bfa, #7c3aed);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
.icon-btn {
  margin-left: auto;
  width: 34px;
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: #888;
  cursor: pointer;
  transition: all 0.15s;
}
.icon-btn:hover {
  background: rgba(255, 255, 255, 0.06);
  color: #ccc;
}

/* ---- Settings ---- */
.settings-panel {
  padding: 16px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  background: rgba(255, 255, 255, 0.02);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.settings-row {
  display: flex;
  align-items: center;
  gap: 12px;
}
.settings-row label {
  width: 72px;
  font-size: 12px;
  color: #71717a;
  text-align: right;
  flex-shrink: 0;
}
.settings-row .input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.04);
  color: #e4e4e7;
  font-size: 13px;
  outline: none;
  transition: border-color 0.15s;
}
.settings-row .input:focus {
  border-color: #7c3aed;
}
.save-btn {
  align-self: flex-end;
  padding: 7px 24px;
  border: none;
  border-radius: 8px;
  background: #7c3aed;
  color: #fff;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.15s;
}
.save-btn:hover {
  background: #6d28d9;
}

.slide-enter-active,
.slide-leave-active {
  transition: all 0.2s ease;
}
.slide-enter-from,
.slide-leave-to {
  opacity: 0;
  max-height: 0;
  padding-top: 0;
  padding-bottom: 0;
}
.slide-enter-to,
.slide-leave-from {
  opacity: 1;
  max-height: 400px;
}

/* ---- Chat ---- */
.chat {
  flex: 1;
  overflow-y: auto;
  padding: 24px 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  opacity: 0.5;
}
.empty-icon {
  font-size: 40px;
}
.empty-title {
  font-size: 16px;
  font-weight: 600;
}
.empty-hint {
  font-size: 13px;
  color: #71717a;
}

.msg {
  display: flex;
}
.msg.user {
  justify-content: flex-end;
}
.msg.assistant {
  justify-content: flex-start;
}

.bubble {
  max-width: 78%;
  padding: 10px 16px;
  border-radius: 16px;
  line-height: 1.6;
  font-size: 14px;
  white-space: pre-wrap;
  word-break: break-word;
}
.user-bubble {
  background: #7c3aed;
  color: #fff;
  border-bottom-right-radius: 4px;
}
.assistant-bubble {
  background: rgba(255, 255, 255, 0.06);
  color: #e4e4e7;
  border-bottom-left-radius: 4px;
}

/* ---- Typing indicator ---- */
.typing {
  display: flex;
  gap: 4px;
  padding: 14px 18px;
}
.typing span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #71717a;
  animation: blink 1.4s infinite both;
}
.typing span:nth-child(2) {
  animation-delay: 0.2s;
}
.typing span:nth-child(3) {
  animation-delay: 0.4s;
}
@keyframes blink {
  0%,
  80%,
  100% {
    opacity: 0.3;
  }
  40% {
    opacity: 1;
  }
}

/* ---- Input bar ---- */
.input-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px 20px;
}
.input-box {
  flex: 1;
  padding: 12px 16px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.04);
  color: #e4e4e7;
  font-size: 14px;
  outline: none;
  transition: border-color 0.15s;
}
.input-box:focus {
  border-color: #7c3aed;
}
.input-box:disabled {
  opacity: 0.4;
}
.input-box::placeholder {
  color: #52525b;
}

.send-btn {
  width: 42px;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 12px;
  background: #7c3aed;
  color: #fff;
  cursor: pointer;
  flex-shrink: 0;
  transition: all 0.15s;
}
.send-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}
.send-btn:hover:not(:disabled) {
  background: #6d28d9;
}

/* ---- Scrollbar ---- */
.chat::-webkit-scrollbar {
  width: 4px;
}
.chat::-webkit-scrollbar-track {
  background: transparent;
}
.chat::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
}

/* ---- Tools Section ---- */
.tools-section {
  margin-top: 8px;
  padding-top: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
}
.tools-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}
.tools-title {
  font-size: 12px;
  font-weight: 600;
  color: #71717a;
}
.upload-btn {
  padding: 4px 12px;
  border: 1px dashed rgba(255, 255, 255, 0.15);
  border-radius: 6px;
  background: transparent;
  color: #a78bfa;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.15s;
}
.upload-btn:hover {
  background: rgba(124, 58, 237, 0.1);
  border-color: #7c3aed;
}
.tool-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  border-radius: 6px;
  font-size: 12px;
}
.tool-item:nth-child(even) {
  background: rgba(255, 255, 255, 0.02);
}
.tool-name {
  color: #a78bfa;
  font-weight: 500;
  flex-shrink: 0;
}
.tool-desc {
  color: #71717a;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.tool-empty {
  font-size: 12px;
  color: #52525b;
  text-align: center;
  padding: 8px;
}
</style>
