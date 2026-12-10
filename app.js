document.addEventListener('DOMContentLoaded', () => {
  renderProviders();
  setupCustomForm();
});

function renderProviders() {
  const grid = document.getElementById('dns-grid');
  const statCount = document.getElementById('stat-providers');
  if (!grid) return;

  const providers = getProviders();
  if (statCount) statCount.textContent = String(providers.length);

  grid.innerHTML = '';
  providers.forEach((provider) => {
    const card = document.createElement('article');
    card.className = 'panel dns-card';

    card.innerHTML = `
      <div>
        <div class="dns-card-top">
          <h3>${escapeXml(provider.name)}</h3>
          <span class="tag">${escapeXml(provider.tag || provider.protocol)}</span>
        </div>
        <p class="dns-desc">${escapeXml(provider.description || 'Hồ sơ DNS mã hóa tùy chỉnh.')}</p>
      </div>
      <div class="dns-endpoint">${escapeXml(provider.endpoint)}</div>
      <div class="dns-actions">
        <button class="btn btn-primary btn-sm" data-download>Tải .mobileconfig</button>
        <button class="btn btn-secondary btn-sm" data-copy>Sao chép địa chỉ</button>
      </div>
    `;

    card.querySelector('[data-download]').addEventListener('click', () => {
      downloadMobileConfig(provider);
      showToast(`Đã tải xuống hồ sơ ${provider.name}`);
    });

    card.querySelector('[data-copy]').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(provider.dotHost || provider.endpoint);
        showToast('Đã sao chép địa chỉ DNS vào bộ nhớ tạm');
      } catch {
        showToast('Không thể sao chép tự động, vui lòng bôi đen thủ công');
      }
    });

    grid.appendChild(card);
  });
}

function setupCustomForm() {
  const form = document.getElementById('custom-dns-form');
  const saveBtn = document.getElementById('btn-save-custom');
  if (!form) return;

  const readForm = () => {
    const name = document.getElementById('custom-name').value.trim();
    const protocol = document.getElementById('custom-protocol').value;
    const endpoint = document.getElementById('custom-endpoint').value.trim();
    const ips = document
      .getElementById('custom-ips')
      .value.split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    return { name, protocol, endpoint, ips };
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = readForm();
    if (!data.name || !data.endpoint) return;
    downloadMobileConfig(data);
    showToast(`Đã tạo tệp .mobileconfig cho ${data.name}`);
  });

  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      const data = readForm();
      if (!data.name || !data.endpoint) {
        showToast('Vui lòng nhập đầy đủ Tên hồ sơ và Địa chỉ máy chủ');
        return;
      }
      const providers = getProviders();
      providers.push({
        id: `custom-${Date.now()}`,
        name: data.name,
        tag: data.protocol,
        protocol: data.protocol,
        endpoint: data.endpoint,
        ips: data.ips,
        description: 'Hồ sơ DNS tùy chỉnh do người dùng tạo.',
      });
      saveProviders(providers);
      addActivityLog(`Lưu hồ sơ DNS tùy chỉnh: ${data.name}`);
      renderProviders();
      form.reset();
      showToast(`Đã thêm ${data.name} vào danh sách DNS`);
    });
  }
}
