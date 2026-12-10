/**
 * Zero-dependency Telegram Bot starter for DNS Portal (Node.js 18+)
 * Usage:
 *   1. Copy .env.example to .env and fill TELEGRAM_BOT_TOKEN
 *   2. Run: node index.js
 */

import fs from 'node:fs';
import path from 'node:path';

// Load simple .env file if present
const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)\s*$/);
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
    }
  }
}

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const PORTAL_URL = process.env.PORTAL_URL || 'https://your-username.github.io/dns-portal-web/';

if (!TOKEN) {
  console.error('❌ Thiếu TELEGRAM_BOT_TOKEN. Vui lòng tạo tệp .env từ .env.example.');
  process.exit(1);
}

const API_BASE = `https://api.telegram.org/bot${TOKEN}`;

async function tg(method, body) {
  const res = await fetch(`${API_BASE}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return res.json();
}

async function handleMessage(msg) {
  const chatId = msg.chat?.id;
  const text = (msg.text || '').trim();
  if (!chatId || !text) return;

  if (text.startsWith('/start')) {
    await tg('sendMessage', {
      chat_id: chatId,
      text:
        `🛡️ Chào mừng bạn đến với DNS Portal Bot!\n\n` +
        `Các lệnh hỗ trợ:\n` +
        `/dns — Xem danh sách DNS mã hóa (DoH/DoT)\n` +
        `/status — Kiểm tra trạng thái hệ thống\n` +
        `/help — Hướng dẫn cài đặt\n\n` +
        `🌐 Trang web chính: ${PORTAL_URL}`,
    });
  } else if (text.startsWith('/dns')) {
    await tg('sendMessage', {
      chat_id: chatId,
      text:
        `🌐 Danh sách DNS công cộng khuyến nghị:\n` +
        `• Cloudflare: https://cloudflare-dns.com/dns-query\n` +
        `• Google DNS: https://dns.google/dns-query\n` +
        `• Quad9: https://dns.quad9.net/dns-query\n` +
        `• AdGuard: https://dns.adguard-dns.com/dns-query\n\n` +
        `Tải tệp .mobileconfig trực tiếp tại: ${PORTAL_URL}`,
    });
  } else if (text.startsWith('/status')) {
    await tg('sendMessage', {
      chat_id: chatId,
      text: `✅ Hệ thống DNS Portal Bot đang hoạt động bình thường.\n⏱️ Uptime: ${Math.floor(process.uptime())}s`,
    });
  } else if (text.startsWith('/help')) {
    await tg('sendMessage', {
      chat_id: chatId,
      text: `📖 Mở ${PORTAL_URL} trên Safari (iOS) để tải .mobileconfig, hoặc sao chép DoT Hostname vào Private DNS trên Android.`,
    });
  }
}

async function startPolling() {
  let offset = 0;
  console.log('🤖 DNS Portal Telegram Bot đang chạy (long polling)...');
  while (true) {
    try {
      const data = await tg('getUpdates', { offset, timeout: 25 });
      if (data.ok && Array.isArray(data.result)) {
        for (const update of data.result) {
          offset = update.update_id + 1;
          if (update.message) {
            await handleMessage(update.message);
          }
        }
      }
    } catch (err) {
      console.error('Polling error:', err.message);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

startPolling();
