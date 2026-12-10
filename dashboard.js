const DEFAULT_COMMANDS = [
  { command: 'start', description: 'Khởi động bot và hiển thị hướng dẫn' },
  { command: 'dns', description: 'Xem danh sách hồ sơ DNS khả dụng' },
  { command: 'status', description: 'Kiểm tra trạng thái hệ thống DNS Portal' },
  { command: 'help', description: 'Xem hướng dẫn cài đặt DNS trên các thiết bị' },
];

document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  loadTelegramConfig();
  renderOverview();
  renderCommands();
  renderDnsManager();
  bindEvents();
});

function getTelegramConfig() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.TELEGRAM) || '{}');
  } catch {
    return {};
  }
}

function saveTelegramConfig(cfg) {
  localStorage.setItem(STORAGE_KEYS.TELEGRAM, JSON.stringify(cfg));
}

function getCommands() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.COMMANDS);
    if (!raw) return [...DEFAULT_COMMANDS];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...DEFAULT_COMMANDS];
  } catch {
    return [...DEFAULT_COMMANDS];
  }
}

function saveCommands(list) {
  localStorage.setItem(STORAGE_KEYS.COMMANDS, JSON.stringify(list));
}

function initTabs() {
  const titles = {
    overview: 'Tổng quan hệ thống',
    telegram: 'Tích hợp Telegram Bot',
    'dns-manager': 'Quản lý hồ sơ DNS',
    settings: 'Sao lưu & Cài đặt',
  };

  document.querySelectorAll('.sidebar-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      document.querySelectorAll('.sidebar-item').forEach((b) => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      const panel = document.getElementById(`tab-${target}`);
      if (panel) panel.classList.add('active');
      document.getElementById('page-title').textContent = titles[target] || 'Dashboard';
      if (target === 'overview') renderOverview();
    });
  });
}

function loadTelegramConfig() {
  const cfg = getTelegramConfig();
  document.getElementById('tg-token').value = cfg.token || '';
  document.getElementById('tg-chat-id').value = cfg.chatId || '';
  document.getElementById('tg-webhook').value = cfg.webhookUrl || '';
  document.getElementById('tg-notify-download').checked = Boolean(cfg.notifyDownload);
  updateBotStatusBadge(cfg);
}

function updateBotStatusBadge(cfg, botUsername = '') {
  const pill = document.getElementById('bot-status-pill');
  const kpi = document.getElementById('kpi-bot-state');
  const configured = Boolean(cfg.token);

  if (configured) {
    const label = botUsername ? `@${botUsername}` : 'Đã cấu hình';
    pill.textContent = `● Telegram Bot: ${label}`;
    pill.className = 'status-pill status-online';
    if (kpi) kpi.textContent = label;
  } else {
    pill.textContent = '● Telegram Bot: Chưa kết nối';
    pill.className = 'status-pill status-offline';
    if (kpi) kpi.textContent = 'Chưa cấu hình';
  }
}

function renderOverview() {
  const providers = getProviders();
  const downloads = Number(localStorage.getItem(STORAGE_KEYS.DOWNLOADS) || 0);
  const commands = getCommands();
  const cfg = getTelegramConfig();

  document.getElementById('kpi-dns-count').textContent = String(providers.length);
  document.getElementById('kpi-downloads').textContent = String(downloads);
  document.getElementById('kpi-commands-count').textContent = String(commands.length);
  updateBotStatusBadge(cfg, cfg.botUsername || '');

  const logList = document.getElementById('activity-log');
  const logs = JSON.parse(localStorage.getItem(STORAGE_KEYS.LOGS) || '[]');
  logList.innerHTML = '';

  if (!logs.length) {
    logList.innerHTML = '<li><span>Chưa có hoạt động nào được ghi nhận.</span><span class="log-time">—</span></li>';
    return;
  }

  logs.forEach((item) => {
    const li = document.createElement('li');
    li.innerHTML = `<span>${escapeXml(item.message)}</span><span class="log-time">${escapeXml(item.time)}</span>`;
    logList.appendChild(li);
  });
}

function renderCommands() {
  const container = document.getElementById('commands-list');
  const commands = getCommands();
  container.innerHTML = '';

  commands.forEach((item, index) => {
    const row = document.createElement('div');
    row.className = 'command-row';
    row.innerHTML = `
      <div>
        <strong>/${escapeXml(item.command)}</strong>
        <p class="muted">${escapeXml(item.description)}</p>
      </div>
      <button class="btn btn-danger btn-sm" data-del="${index}">Xóa</button>
    `;
    row.querySelector('[data-del]').addEventListener('click', () => {
      const next = getCommands().filter((_, i) => i !== index);
      saveCommands(next);
      renderCommands();
      renderOverview();
      showToast(`Đã xóa lệnh /${item.command}`);
    });
    container.appendChild(row);
  });
}

function renderDnsManager() {
  const wrap = document.getElementById('mgr-dns-list');
  const providers = getProviders();

  const rows = providers
    .map(
      (p, idx) => `
      <tr>
        <td><strong>${escapeXml(p.name)}</strong></td>
        <td><span class="tag">${escapeXml(p.protocol)}</span></td>
        <td><code>${escapeXml(p.endpoint)}</code></td>
        <td>
          <button class="btn btn-secondary btn-sm" data-dl="${idx}">Tải</button>
          <button class="btn btn-danger btn-sm" data-rm="${idx}">Xóa</button>
        </td>
      </tr>`
    )
    .join('');

  wrap.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Tên hồ sơ</th>
          <th>Giao thức</th>
          <th>Máy chủ</th>
          <th>Thao tác</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;

  wrap.querySelectorAll('[data-dl]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = getProviders()[Number(btn.dataset.dl)];
      if (p) downloadMobileConfig(p);
    });
  });

  wrap.querySelectorAll('[data-rm]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.rm);
      const list = getProviders();
      const removed = list.splice(idx, 1)[0];
      saveProviders(list);
      addActivityLog(`Xóa hồ sơ DNS: ${removed?.name || 'N/A'}`);
      renderDnsManager();
      renderOverview();
      showToast('Đã xóa hồ sơ DNS');
    });
  });
}

async function callTelegramApi(method, payload) {
  const cfg = getTelegramConfig();
  const token = document.getElementById('tg-token').value.trim() || cfg.token;
  if (!token) {
    throw new Error('Vui lòng nhập Telegram Bot Token trước.');
  }
  const url = `https://api.telegram.org/bot${encodeURIComponent(token)}/${method}`;
  const res = await fetch(url, {
    method: payload ? 'POST' : 'GET',
    headers: payload ? { 'Content-Type': 'application/json' } : undefined,
    body: payload ? JSON.stringify(payload) : undefined,
  });
  const data = await res.json();
  if (!data.ok) {
    throw new Error(data.description || 'Telegram API trả về lỗi');
  }
  return data.result;
}

function bindEvents() {
  document.getElementById('telegram-config-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const prev = getTelegramConfig();
    const cfg = {
      ...prev,
      token: document.getElementById('tg-token').value.trim(),
      chatId: document.getElementById('tg-chat-id').value.trim(),
      webhookUrl: document.getElementById('tg-webhook').value.trim(),
      notifyDownload: document.getElementById('tg-notify-download').checked,
    };
    saveTelegramConfig(cfg);
    updateBotStatusBadge(cfg, cfg.botUsername || '');
    addActivityLog('Cập nhật cấu hình Telegram Bot');
    showToast('Đã lưu cấu hình Telegram Bot');
  });

  document.getElementById('btn-test-bot').addEventListener('click', async () => {
    const infoBox = document.getElementById('bot-info-box');
    infoBox.textContent = 'Đang kết nối tới Telegram API...';
    try {
      const me = await callTelegramApi('getMe');
      const cfg = { ...getTelegramConfig(), token: document.getElementById('tg-token').value.trim(), botUsername: me.username };
      saveTelegramConfig(cfg);
      updateBotStatusBadge(cfg, me.username);
      infoBox.innerHTML = `✅ Kết nối thành công!<br/>• Tên Bot: <strong>${escapeXml(me.first_name)}</strong><br/>• Username: <code>@${escapeXml(me.username)}</code><br/>• ID: <code>${me.id}</code>`;
      addActivityLog(`Kết nối Telegram Bot @${me.username} thành công`);
      showToast(`Đã kết nối @${me.username}`);
    } catch (err) {
      infoBox.textContent = `❌ Lỗi: ${err.message}`;
      showToast(err.message);
    }
  });

  document.getElementById('btn-send-test').addEventListener('click', async () => {
    const chatId = document.getElementById('tg-chat-id').value.trim();
    const text = document.getElementById('tg-test-message').value.trim();
    if (!chatId || !text) {
      showToast('Vui lòng nhập Admin Chat ID và nội dung tin nhắn');
      return;
    }
    try {
      await callTelegramApi('sendMessage', { chat_id: chatId, text });
      addActivityLog(`Gửi tin nhắn thử tới Chat ID ${chatId}`);
      showToast('Đã gửi tin nhắn thử tới Telegram!');
    } catch (err) {
      showToast(`Lỗi gửi tin: ${err.message}`);
    }
  });

  document.getElementById('btn-set-webhook').addEventListener('click', async () => {
    const webhookUrl = document.getElementById('tg-webhook').value.trim();
    if (!webhookUrl) {
      showToast('Vui lòng nhập Webhook URL trước');
      return;
    }
    try {
      await callTelegramApi('setWebhook', { url: webhookUrl });
      addActivityLog(`Đăng ký Telegram Webhook: ${webhookUrl}`);
      showToast('Đã đăng ký Webhook thành công!');
    } catch (err) {
      showToast(`Lỗi Webhook: ${err.message}`);
    }
  });

  document.getElementById('command-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const cmd = document.getElementById('cmd-name').value.trim().replace(/^\//, '').toLowerCase();
    const desc = document.getElementById('cmd-desc').value.trim();
    if (!cmd || !desc) return;
    const list = getCommands();
    list.push({ command: cmd, description: desc });
    saveCommands(list);
    renderCommands();
    renderOverview();
    e.target.reset();
    showToast(`Đã thêm lệnh /${cmd}`);
  });

  document.getElementById('btn-sync-commands').addEventListener('click', async () => {
    try {
      await callTelegramApi('setMyCommands', { commands: getCommands() });
      addActivityLog('Đồng bộ danh sách lệnh lên Telegram Bot');
      showToast('Đã đồng bộ lệnh lên Telegram Bot!');
    } catch (err) {
      showToast(`Lỗi đồng bộ lệnh: ${err.message}`);
    }
  });

  document.getElementById('dashboard-dns-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const list = getProviders();
    const newItem = {
      id: `dns-${Date.now()}`,
      name: document.getElementById('mgr-name').value.trim(),
      tag: document.getElementById('mgr-tag').value.trim(),
      protocol: document.getElementById('mgr-protocol').value,
      endpoint: document.getElementById('mgr-endpoint').value.trim(),
      description: document.getElementById('mgr-desc').value.trim(),
      ips: [],
    };
    list.push(newItem);
    saveProviders(list);
    addActivityLog(`Thêm hồ sơ DNS mới: ${newItem.name}`);
    renderDnsManager();
    renderOverview();
    e.target.reset();
    showToast(`Đã thêm ${newItem.name}`);
  });

  document.getElementById('btn-reset-dns').addEventListener('click', () => {
    saveProviders([...DEFAULT_PROVIDERS]);
    addActivityLog('Khôi phục danh sách DNS mặc định');
    renderDnsManager();
    renderOverview();
    showToast('Đã khôi phục danh sách DNS mặc định');
  });

  document.getElementById('btn-clear-logs').addEventListener('click', () => {
    localStorage.setItem(STORAGE_KEYS.LOGS, '[]');
    renderOverview();
    showToast('Đã xóa nhật ký hoạt động');
  });

  document.getElementById('btn-export-config').addEventListener('click', () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      providers: getProviders(),
      telegramCommands: getCommands(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dns-portal-config.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Đã xuất tệp cấu hình JSON');
  });

  document.getElementById('input-import-config').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (Array.isArray(data.providers)) saveProviders(data.providers);
      if (Array.isArray(data.telegramCommands)) saveCommands(data.telegramCommands);
      renderDnsManager();
      renderCommands();
      renderOverview();
      showToast('Đã nhập cấu hình thành công!');
    } catch {
      showToast('Tệp JSON không hợp lệ');
    }
  });
}
