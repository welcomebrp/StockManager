/**
 * Digital Khata - SME Business App for Nepal
 * Data stored in browser localStorage with Import/Export
 */

// ============ DATA STORE ============
const STORAGE_KEYS = {
  parties: 'digitalKhata_parties',
  stock: 'digitalKhata_stock',
  sales: 'digitalKhata_sales',
  purchases: 'digitalKhata_purchases',
  expenses: 'digitalKhata_expenses'
};

function getData(key) {
  try {
    const data = localStorage.getItem(STORAGE_KEYS[key]);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function setData(key, data) {
  try {
    localStorage.setItem(STORAGE_KEYS[key], JSON.stringify(data));
    return true;
  } catch (err) {
    if (err.name === 'QuotaExceededError') {
      alert('Storage full! Please export your data and clear old records, or use a different browser.');
    } else {
      alert('डाटा सुरक्षित गर्न असफल। कृपया ब्राउजर सेटिङ जाँच गर्नुहोस्।');
    }
    console.error('Storage error:', err);
    return false;
  }
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// ============ INITIALIZE DATA ============
function initData() {
  const keys = ['parties', 'stock', 'sales', 'purchases', 'expenses'];
  keys.forEach(k => {
    if (localStorage.getItem(STORAGE_KEYS[k]) === null) {
      setData(k, []);
    }
  });
}

// ============ TAB NAVIGATION ============
document.querySelectorAll('.nav-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(tab.dataset.tab).classList.add('active');
    
    if (tab.dataset.tab === 'reports') refreshReport();
  });
});

// ============ MODAL ============
const modal = document.getElementById('modal');
const modalTitle = document.getElementById('modalTitle');
const modalBody = document.getElementById('modalBody');

function openModal(title, content) {
  modalTitle.textContent = title;
  modalBody.innerHTML = content;
  modal.classList.add('active');
}

function closeModal() {
  modal.classList.remove('active');
}

document.getElementById('modalClose').addEventListener('click', closeModal);
modal.addEventListener('click', (e) => {
  if (e.target === modal) closeModal();
});

// ============ PARTIES ============
const PARTY_TYPES = { customer: 'ग्राहक', supplier: 'सप्लायर', lead: 'लीड' };

function renderParties() {
  const parties = getData('parties');
  const filter = document.getElementById('partyTypeFilter').value;
  const filtered = filter ? parties.filter(p => p.type === filter) : parties;
  
  const tbody = document.querySelector('#partiesTable tbody');
  tbody.innerHTML = filtered.length ? filtered.map(p => `
    <tr>
      <td>${escapeHtml(p.name)}</td>
      <td><span class="badge badge-${p.type}">${PARTY_TYPES[p.type] || p.type}</span></td>
      <td>${escapeHtml(p.phone || '-')}</td>
      <td>${escapeHtml(p.address || '-')}</td>
      <td class="actions">
        <button class="btn btn-sm btn-primary" onclick="editParty('${p.id}')">सम्पादन</button>
        <button class="btn btn-sm btn-danger" onclick="deleteParty('${p.id}')">मेट्नुहोस्</button>
      </td>
    </tr>
  `).join('') : '<tr><td colspan="5" class="empty-state">कुनै पनि पार्टी फेला परेन</td></tr>';
}

function partyForm(party = null) {
  return `
    <form id="partyForm">
      <div class="form-group">
        <label>नाम *</label>
        <input type="text" class="input" name="name" value="${party ? escapeHtml(party.name) : ''}" required>
      </div>
      <div class="form-group">
        <label>प्रकार *</label>
        <select class="input" name="type" required>
          <option value="customer" ${party?.type === 'customer' ? 'selected' : ''}>ग्राहक</option>
          <option value="supplier" ${party?.type === 'supplier' ? 'selected' : ''}>सप्लायर</option>
          <option value="lead" ${party?.type === 'lead' ? 'selected' : ''}>लीड</option>
        </select>
      </div>
      <div class="form-group">
        <label>फोन</label>
        <input type="text" class="input" name="phone" value="${party ? escapeHtml(party.phone || '') : ''}">
      </div>
      <div class="form-group">
        <label>ठेगाना</label>
        <textarea class="input" name="address">${party ? escapeHtml(party.address || '') : ''}</textarea>
      </div>
      <button type="submit" class="btn btn-primary">सुरक्षित गर्नुहोस्</button>
    </form>
  `;
}

function saveParty(e) {
  e.preventDefault();
  const form = e.target;
  const parties = getData('parties');
  const data = {
    id: form.dataset.id || generateId(),
    name: form.name.value.trim(),
    type: form.type.value,
    phone: form.phone.value.trim(),
    address: form.address.value.trim()
  };
  const idx = parties.findIndex(p => p.id === data.id);
  if (idx >= 0) parties[idx] = data;
  else parties.push(data);
  if (setData('parties', parties)) {
    closeModal();
    renderParties();
  }
}

function editParty(id) {
  const party = getData('parties').find(p => p.id === id);
  if (!party) return;
  const content = partyForm(party);
  openModal('पार्टी सम्पादन गर्नुहोस्', content);
  document.getElementById('partyForm').dataset.id = id;
  document.getElementById('partyForm').addEventListener('submit', saveParty);
}

function deleteParty(id) {
  if (!confirm('के तपाईं यो पार्टी मेट्न चाहनुहुन्छ?')) return;
  const parties = getData('parties').filter(p => p.id !== id);
  if (setData('parties', parties)) renderParties();
}

document.getElementById('addPartyBtn').addEventListener('click', () => {
  openModal('नयाँ पार्टी थप्नुहोस्', partyForm());
  document.getElementById('partyForm').addEventListener('submit', saveParty);
});

document.getElementById('partyTypeFilter').addEventListener('change', renderParties);

// ============ STOCK ============
const STOCK_TYPES = { product: 'उत्पादन', service: 'सेवा' };

function renderStock() {
  const stock = getData('stock');
  const filter = document.getElementById('stockTypeFilter').value;
  const filtered = filter ? stock.filter(s => s.type === filter) : stock;
  
  const tbody = document.querySelector('#stockTable tbody');
  tbody.innerHTML = filtered.length ? filtered.map(s => `
    <tr>
      <td>${escapeHtml(s.name)}</td>
      <td><span class="badge badge-${s.type}">${STOCK_TYPES[s.type] || s.type}</span></td>
      <td>${escapeHtml(s.unit || '-')}</td>
      <td>Rs. ${formatNumber(s.rate || 0)}</td>
      <td>${s.type === 'service' ? '-' : formatNumber(s.quantity ?? 0)}</td>
      <td class="actions">
        <button class="btn btn-sm btn-primary" onclick="editStock('${s.id}')">सम्पादन</button>
        <button class="btn btn-sm btn-danger" onclick="deleteStock('${s.id}')">मेट्नुहोस्</button>
      </td>
    </tr>
  `).join('') : '<tr><td colspan="6" class="empty-state">कुनै पनि स्टक वा सेवा फेला परेन</td></tr>';
}

function stockForm(stockItem = null) {
  return `
    <form id="stockForm">
      <div class="form-group">
        <label>नाम *</label>
        <input type="text" class="input" name="name" value="${stockItem ? escapeHtml(stockItem.name) : ''}" required>
      </div>
      <div class="form-group">
        <label>प्रकार *</label>
        <select class="input" name="type" required>
          <option value="product" ${stockItem?.type === 'product' ? 'selected' : ''}>उत्पादन</option>
          <option value="service" ${stockItem?.type === 'service' ? 'selected' : ''}>सेवा</option>
        </select>
      </div>
      <div class="form-group">
        <label>इकाई (जस्तै: pcs, kg)</label>
        <input type="text" class="input" name="unit" value="${stockItem ? escapeHtml(stockItem.unit || '') : 'pcs'}" placeholder="pcs">
      </div>
      <div class="form-group">
        <label>दर (Rs.) *</label>
        <input type="number" class="input" name="rate" step="0.01" min="0" value="${stockItem ? (stockItem.rate ?? '') : ''}" required>
      </div>
      <div class="form-group" id="qtyGroup">
        <label>प्रारम्भिक मात्रा</label>
        <input type="number" class="input" name="quantity" min="0" value="${stockItem ? (stockItem.quantity ?? 0) : 0}">
      </div>
      <button type="submit" class="btn btn-primary">सुरक्षित गर्नुहोस्</button>
    </form>
  `;
}

function saveStock(e) {
  e.preventDefault();
  const form = e.target;
  const stock = getData('stock');
  const data = {
    id: form.dataset.id || generateId(),
    name: form.name.value.trim(),
    type: form.type.value,
    unit: form.unit.value.trim() || 'pcs',
    rate: parseFloat(form.rate.value) || 0,
    quantity: form.type.value === 'product' ? (parseFloat(form.quantity.value) || 0) : 0
  };
  const idx = stock.findIndex(s => s.id === data.id);
  if (idx >= 0) stock[idx] = data;
  else stock.push(data);
  if (setData('stock', stock)) {
    closeModal();
    renderStock();
  }
}

function editStock(id) {
  const item = getData('stock').find(s => s.id === id);
  if (!item) return;
  const content = stockForm(item);
  openModal('स्टक सम्पादन गर्नुहोस्', content);
  document.getElementById('stockForm').dataset.id = id;
  document.getElementById('stockForm').addEventListener('submit', saveStock);
}

function deleteStock(id) {
  if (!confirm('के तपाईं यो आइटम मेट्न चाहनुहुन्छ?')) return;
  const stock = getData('stock').filter(s => s.id !== id);
  if (setData('stock', stock)) renderStock();
}

document.getElementById('addStockBtn').addEventListener('click', () => {
  openModal('नयाँ स्टक वा सेवा थप्नुहोस्', stockForm());
  document.getElementById('stockForm').addEventListener('submit', saveStock);
});

document.getElementById('stockTypeFilter').addEventListener('change', renderStock);

// ============ SALES ============
function renderSales() {
  const sales = getData('sales');
  const parties = getData('parties');
  
  const tbody = document.querySelector('#salesTable tbody');
  tbody.innerHTML = sales.length ? sales.slice().reverse().map(s => {
    const party = parties.find(p => p.id === s.partyId);
    return `
    <tr>
      <td>${formatDate(s.date)}</td>
      <td>${party ? escapeHtml(party.name) : '-'}</td>
      <td>Rs. ${formatNumber(s.total || 0)}</td>
      <td><span class="badge badge-${s.paymentStatus === 'paid' ? 'paid' : 'pending'}">${s.paymentStatus === 'paid' ? 'भुक्तानी भयो' : 'बाकी'}</span></td>
      <td class="actions">
        <button class="btn btn-sm btn-primary" onclick="editSale('${s.id}')">हेर्नुहोस्</button>
        <button class="btn btn-sm btn-danger" onclick="deleteSale('${s.id}')">मेट्नुहोस्</button>
      </td>
    </tr>
  `}).join('') : '<tr><td colspan="5" class="empty-state">कुनै पनि बिक्री फेला परेन</td></tr>';
}

function saleForm(sale = null) {
  const customers = getData('parties').filter(p => p.type === 'customer' || p.type === 'lead');
  const stock = getData('stock');
  const today = new Date().toISOString().split('T')[0];
  
  const itemsHtml = (sale?.items || [{ stockId: '', qty: 1, rate: 0 }]).map((item, i) => {
    const st = stock.find(s => s.id === item.stockId);
    return `
      <div class="transaction-item" data-index="${i}">
        <select class="input stock-select" name="stockId_${i}" required>
          <option value="">आइटम छान्नुहोस्</option>
          ${stock.map(s => `<option value="${s.id}" data-rate="${s.rate}" ${item.stockId === s.id ? 'selected' : ''}>${escapeHtml(s.name)} (Rs. ${s.rate})</option>`).join('')}
        </select>
        <input type="number" class="input" name="qty_${i}" min="0.01" step="0.01" value="${item.qty || 1}" placeholder="मात्रा">
        <input type="number" class="input" name="rate_${i}" min="0" step="0.01" value="${item.rate || (st?.rate || 0)}" placeholder="दर">
        <button type="button" class="btn btn-danger btn-sm remove-item" ${(sale?.items?.length || 1) <= 1 ? 'disabled' : ''}>-</button>
      </div>
    `;
  }).join('');
  
  return `
    <form id="saleForm">
      <div class="form-group">
        <label>मिति *</label>
        <input type="date" class="input" name="date" value="${sale?.date || today}" required>
      </div>
      <div class="form-group">
        <label>ग्राहक *</label>
        <select class="input" name="partyId" required>
          <option value="">ग्राहक छान्नुहोस्</option>
          ${customers.map(p => `<option value="${p.id}" ${sale?.partyId === p.id ? 'selected' : ''}>${escapeHtml(p.name)}</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label>आइटमहरू</label>
        <div class="transaction-items" id="saleItems">
          ${itemsHtml}
        </div>
        <button type="button" class="btn btn-secondary add-item-btn add-sale-item">+ आइटम थप्नुहोस्</button>
      </div>
      <div class="form-group">
        <label>भुक्तानी स्थिति</label>
        <select class="input" name="paymentStatus">
          <option value="pending" ${sale?.paymentStatus === 'pending' ? 'selected' : ''}>बाकी</option>
          <option value="paid" ${sale?.paymentStatus === 'paid' ? 'selected' : ''}>भुक्तानी भयो</option>
        </select>
      </div>
      <p><strong>जम्मा: Rs. <span id="saleTotal">0</span></strong></p>
      <button type="submit" class="btn btn-primary">सुरक्षित गर्नुहोस्</button>
    </form>
  `;
}

function initSaleFormEvents() {
  const form = document.getElementById('saleForm');
  if (!form) return;
  
  const stock = getData('stock');
  const updateTotal = () => {
    let total = 0;
    form.querySelectorAll('.transaction-item').forEach(row => {
      const qty = parseFloat(row.querySelector('input[name^="qty_"]')?.value) || 0;
      const rate = parseFloat(row.querySelector('input[name^="rate_"]')?.value) || 0;
      total += qty * rate;
    });
    const el = document.getElementById('saleTotal');
    if (el) el.textContent = formatNumber(total);
  };
  
  form.querySelectorAll('.stock-select').forEach(sel => {
    sel.addEventListener('change', function() {
      const opt = this.options[this.selectedIndex];
      const rate = opt?.dataset?.rate || 0;
      const row = this.closest('.transaction-item');
      row.querySelector('input[name^="rate_"]').value = rate;
      updateTotal();
    });
  });
  
  form.querySelectorAll('input[name^="qty_"], input[name^="rate_"]').forEach(inp => {
    inp.addEventListener('input', updateTotal);
  });
  
  form.querySelector('.add-sale-item')?.addEventListener('click', () => {
    const container = form.querySelector('#saleItems');
    const idx = container.querySelectorAll('.transaction-item').length;
    const html = `
      <div class="transaction-item" data-index="${idx}">
        <select class="input stock-select" name="stockId_${idx}" required>
          <option value="">आइटम छान्नुहोस्</option>
          ${stock.map(s => `<option value="${s.id}" data-rate="${s.rate}">${escapeHtml(s.name)} (Rs. ${s.rate})</option>`).join('')}
        </select>
        <input type="number" class="input" name="qty_${idx}" min="0.01" step="0.01" value="1">
        <input type="number" class="input" name="rate_${idx}" min="0" step="0.01" value="0">
        <button type="button" class="btn btn-danger btn-sm remove-item">-</button>
      </div>
    `;
    container.insertAdjacentHTML('beforeend', html);
    container.querySelectorAll('.remove-item').forEach(b => b.disabled = false);
    initSaleFormEvents();
    updateTotal();
  });
  
  form.querySelectorAll('.remove-item').forEach(btn => {
    btn.onclick = function() {
      const items = form.querySelectorAll('.transaction-item');
      if (items.length <= 1) return;
      this.closest('.transaction-item').remove();
      updateTotal();
    };
  });
  
  updateTotal();
}

function saveSale(e) {
  e.preventDefault();
  const form = e.target;
  const sales = getData('sales');
  const stockData = getData('stock');
  
  const items = [];
  form.querySelectorAll('.transaction-item').forEach((row, i) => {
    const stockId = row.querySelector('select[name^="stockId_"]')?.value;
    const qty = parseFloat(row.querySelector('input[name^="qty_"]')?.value) || 0;
    const rate = parseFloat(row.querySelector('input[name^="rate_"]')?.value) || 0;
    if (stockId && qty > 0) {
      items.push({ stockId, qty, rate });
      const st = stockData.find(s => s.id === stockId);
      if (st && st.type === 'product' && st.quantity != null) {
        st.quantity = (st.quantity || 0) - qty;
      }
    }
  });
  
  const total = items.reduce((sum, i) => sum + i.qty * i.rate, 0);
  const data = {
    id: form.dataset.id || generateId(),
    date: form.date.value,
    partyId: form.partyId.value,
    items,
    total,
    paymentStatus: form.paymentStatus.value
  };
  
  const idx = sales.findIndex(s => s.id === data.id);
  if (items.length === 0) {
    alert('कृपया कम्तीमा एउटा आइटम थप्नुहोस्।');
    return;
  }
  if (idx >= 0) {
    const oldSale = sales[idx];
    oldSale.items?.forEach(it => {
      const st = stockData.find(s => s.id === it.stockId);
      if (st && st.type === 'product') st.quantity = (st.quantity || 0) + it.qty;
    });
    sales[idx] = data;
  } else {
    sales.push(data);
  }
  if (setData('stock', stockData) && setData('sales', sales)) {
    closeModal();
    renderSales();
  }
}

function editSale(id) {
  const sale = getData('sales').find(s => s.id === id);
  if (!sale) return;
  const content = saleForm(sale);
  openModal('बिक्री हेर्नुहोस् / सम्पादन गर्नुहोस्', content);
  document.getElementById('saleForm').dataset.id = id;
  document.getElementById('saleForm').addEventListener('submit', saveSale);
  setTimeout(initSaleFormEvents, 0);
}

function deleteSale(id) {
  if (!confirm('के तपाईं यो बिक्री मेट्न चाहनुहुन्छ?')) return;
  const sale = getData('sales').find(s => s.id === id);
  if (sale?.items) {
    const stock = getData('stock');
    sale.items.forEach(it => {
      const st = stock.find(s => s.id === it.stockId);
      if (st && st.type === 'product') st.quantity = (st.quantity || 0) + it.qty;
    });
    if (!setData('stock', stock)) return;
  }
  const sales = getData('sales').filter(s => s.id !== id);
  if (setData('sales', sales)) renderSales();
}

document.getElementById('addSaleBtn').addEventListener('click', () => {
  openModal('नयाँ बिक्री थप्नुहोस्', saleForm());
  document.getElementById('saleForm').addEventListener('submit', saveSale);
  setTimeout(initSaleFormEvents, 0);
});

// ============ PURCHASE ============
function renderPurchases() {
  const purchases = getData('purchases');
  const parties = getData('parties');
  
  const tbody = document.querySelector('#purchaseTable tbody');
  tbody.innerHTML = purchases.length ? purchases.slice().reverse().map(p => {
    const party = parties.find(pr => pr.id === p.partyId);
    return `
    <tr>
      <td>${formatDate(p.date)}</td>
      <td>${party ? escapeHtml(party.name) : '-'}</td>
      <td>Rs. ${formatNumber(p.total || 0)}</td>
      <td><span class="badge badge-${p.paymentStatus === 'paid' ? 'paid' : 'pending'}">${p.paymentStatus === 'paid' ? 'भुक्तानी भयो' : 'बाकी'}</span></td>
      <td class="actions">
        <button class="btn btn-sm btn-primary" onclick="editPurchase('${p.id}')">हेर्नुहोस्</button>
        <button class="btn btn-sm btn-danger" onclick="deletePurchase('${p.id}')">मेट्नुहोस्</button>
      </td>
    </tr>
  `}).join('') : '<tr><td colspan="5" class="empty-state">कुनै पनि खरिद फेला परेन</td></tr>';
}

function purchaseForm(purchase = null) {
  const suppliers = getData('parties').filter(p => p.type === 'supplier');
  const stock = getData('stock').filter(s => s.type === 'product');
  const today = new Date().toISOString().split('T')[0];
  
  const itemsHtml = (purchase?.items || [{ stockId: '', qty: 1, rate: 0 }]).map((item, i) => {
    const st = stock.find(s => s.id === item.stockId);
    return `
      <div class="transaction-item" data-index="${i}">
        <select class="input stock-select" name="stockId_${i}" required>
          <option value="">आइटम छान्नुहोस्</option>
          ${stock.map(s => `<option value="${s.id}" data-rate="${s.rate}" ${item.stockId === s.id ? 'selected' : ''}>${escapeHtml(s.name)} (Rs. ${s.rate})</option>`).join('')}
        </select>
        <input type="number" class="input" name="qty_${i}" min="0.01" step="0.01" value="${item.qty || 1}">
        <input type="number" class="input" name="rate_${i}" min="0" step="0.01" value="${item.rate || (st?.rate || 0)}">
        <button type="button" class="btn btn-danger btn-sm remove-item" ${(purchase?.items?.length || 1) <= 1 ? 'disabled' : ''}>-</button>
      </div>
    `;
  }).join('');
  
  return `
    <form id="purchaseForm">
      <div class="form-group">
        <label>मिति *</label>
        <input type="date" class="input" name="date" value="${purchase?.date || today}" required>
      </div>
      <div class="form-group">
        <label>सप्लायर *</label>
        <select class="input" name="partyId" required>
          <option value="">सप्लायर छान्नुहोस्</option>
          ${suppliers.map(p => `<option value="${p.id}" ${purchase?.partyId === p.id ? 'selected' : ''}>${escapeHtml(p.name)}</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label>आइटमहरू</label>
        <div class="transaction-items" id="purchaseItems">
          ${itemsHtml}
        </div>
        <button type="button" class="btn btn-secondary add-item-btn add-purchase-item">+ आइटम थप्नुहोस्</button>
      </div>
      <div class="form-group">
        <label>भुक्तानी स्थिति</label>
        <select class="input" name="paymentStatus">
          <option value="pending" ${purchase?.paymentStatus === 'pending' ? 'selected' : ''}>बाकी</option>
          <option value="paid" ${purchase?.paymentStatus === 'paid' ? 'selected' : ''}>भुक्तानी भयो</option>
        </select>
      </div>
      <p><strong>जम्मा: Rs. <span id="purchaseTotal">0</span></strong></p>
      <button type="submit" class="btn btn-primary">सुरक्षित गर्नुहोस्</button>
    </form>
  `;
}

function initPurchaseFormEvents() {
  const form = document.getElementById('purchaseForm');
  if (!form) return;
  
  const stock = getData('stock').filter(s => s.type === 'product');
  const updateTotal = () => {
    let total = 0;
    form.querySelectorAll('.transaction-item').forEach(row => {
      const qty = parseFloat(row.querySelector('input[name^="qty_"]')?.value) || 0;
      const rate = parseFloat(row.querySelector('input[name^="rate_"]')?.value) || 0;
      total += qty * rate;
    });
    const el = document.getElementById('purchaseTotal');
    if (el) el.textContent = formatNumber(total);
  };
  
  form.querySelectorAll('.stock-select').forEach(sel => {
    sel.addEventListener('change', function() {
      const opt = this.options[this.selectedIndex];
      const rate = opt?.dataset?.rate || 0;
      const row = this.closest('.transaction-item');
      row.querySelector('input[name^="rate_"]').value = rate;
      updateTotal();
    });
  });
  
  form.querySelectorAll('input[name^="qty_"], input[name^="rate_"]').forEach(inp => {
    inp.addEventListener('input', updateTotal);
  });
  
  form.querySelector('.add-purchase-item')?.addEventListener('click', () => {
    const container = form.querySelector('#purchaseItems');
    const idx = container.querySelectorAll('.transaction-item').length;
    const html = `
      <div class="transaction-item" data-index="${idx}">
        <select class="input stock-select" name="stockId_${idx}" required>
          <option value="">आइटम छान्नुहोस्</option>
          ${stock.map(s => `<option value="${s.id}" data-rate="${s.rate}">${escapeHtml(s.name)} (Rs. ${s.rate})</option>`).join('')}
        </select>
        <input type="number" class="input" name="qty_${idx}" min="0.01" step="0.01" value="1">
        <input type="number" class="input" name="rate_${idx}" min="0" step="0.01" value="0">
        <button type="button" class="btn btn-danger btn-sm remove-item">-</button>
      </div>
    `;
    container.insertAdjacentHTML('beforeend', html);
    container.querySelectorAll('.remove-item').forEach(b => b.disabled = false);
    initPurchaseFormEvents();
    updateTotal();
  });
  
  form.querySelectorAll('.remove-item').forEach(btn => {
    btn.onclick = function() {
      const items = form.querySelectorAll('.transaction-item');
      if (items.length <= 1) return;
      this.closest('.transaction-item').remove();
      updateTotal();
    };
  });
  
  updateTotal();
}

function savePurchase(e) {
  e.preventDefault();
  const form = e.target;
  const purchases = getData('purchases');
  const stockData = getData('stock');
  
  const items = [];
  form.querySelectorAll('.transaction-item').forEach(row => {
    const stockId = row.querySelector('select[name^="stockId_"]')?.value;
    const qty = parseFloat(row.querySelector('input[name^="qty_"]')?.value) || 0;
    const rate = parseFloat(row.querySelector('input[name^="rate_"]')?.value) || 0;
    if (stockId && qty > 0) {
      items.push({ stockId, qty, rate });
      const st = stockData.find(s => s.id === stockId);
      if (st && st.type === 'product') st.quantity = (st.quantity || 0) + qty;
    }
  });
  
  const total = items.reduce((sum, i) => sum + i.qty * i.rate, 0);
  const data = {
    id: form.dataset.id || generateId(),
    date: form.date.value,
    partyId: form.partyId.value,
    items,
    total,
    paymentStatus: form.paymentStatus.value
  };
  
  if (items.length === 0) {
    alert('कृपया कम्तीमा एउटा आइटम थप्नुहोस्।');
    return;
  }
  const idx = purchases.findIndex(p => p.id === data.id);
  if (idx >= 0) {
    const old = purchases[idx];
    old.items?.forEach(it => {
      const st = stockData.find(s => s.id === it.stockId);
      if (st && st.type === 'product') st.quantity = (st.quantity || 0) - it.qty;
    });
    purchases[idx] = data;
  } else {
    purchases.push(data);
  }
  if (setData('stock', stockData) && setData('purchases', purchases)) {
    closeModal();
    renderPurchases();
  }
}

function editPurchase(id) {
  const purchase = getData('purchases').find(p => p.id === id);
  if (!purchase) return;
  const content = purchaseForm(purchase);
  openModal('खरिद हेर्नुहोस् / सम्पादन गर्नुहोस्', content);
  document.getElementById('purchaseForm').dataset.id = id;
  document.getElementById('purchaseForm').addEventListener('submit', savePurchase);
  setTimeout(initPurchaseFormEvents, 0);
}

function deletePurchase(id) {
  if (!confirm('के तपाईं यो खरिद मेट्न चाहनुहुन्छ?')) return;
  const purchase = getData('purchases').find(p => p.id === id);
  if (purchase?.items) {
    const stock = getData('stock');
    purchase.items.forEach(it => {
      const st = stock.find(s => s.id === it.stockId);
      if (st && st.type === 'product') st.quantity = (st.quantity || 0) - it.qty;
    });
    if (!setData('stock', stock)) return;
  }
  const purchases = getData('purchases').filter(p => p.id !== id);
  if (setData('purchases', purchases)) renderPurchases();
}

document.getElementById('addPurchaseBtn').addEventListener('click', () => {
  openModal('नयाँ खरिद थप्नुहोस्', purchaseForm());
  document.getElementById('purchaseForm').addEventListener('submit', savePurchase);
  setTimeout(initPurchaseFormEvents, 0);
});

// ============ EXPENSES ============
const EXPENSE_CATEGORIES = ['किराया', 'बिजुली', 'पानी', 'कर्मचारी तलब', 'माल सामान', 'यातायात', 'अन्य'];

function renderExpenses() {
  const expenses = getData('expenses');
  
  const tbody = document.querySelector('#expensesTable tbody');
  tbody.innerHTML = expenses.length ? expenses.slice().reverse().map(e => `
    <tr>
      <td>${formatDate(e.date)}</td>
      <td>${escapeHtml(e.category || '-')}</td>
      <td>${escapeHtml(e.description || '-')}</td>
      <td>Rs. ${formatNumber(e.amount || 0)}</td>
      <td class="actions">
        <button class="btn btn-sm btn-primary" onclick="editExpense('${e.id}')">सम्पादन</button>
        <button class="btn btn-sm btn-danger" onclick="deleteExpense('${e.id}')">मेट्नुहोस्</button>
      </td>
    </tr>
  `).join('') : '<tr><td colspan="5" class="empty-state">कुनै पनि खर्च फेला परेन</td></tr>';
}

function expenseForm(expense = null) {
  const today = new Date().toISOString().split('T')[0];
  return `
    <form id="expenseForm">
      <div class="form-group">
        <label>मिति *</label>
        <input type="date" class="input" name="date" value="${expense?.date || today}" required>
      </div>
      <div class="form-group">
        <label>श्रेणी *</label>
        <select class="input" name="category" required>
          ${EXPENSE_CATEGORIES.map(c => `<option value="${c}" ${expense?.category === c ? 'selected' : ''}>${c}</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label>विवरण</label>
        <textarea class="input" name="description">${expense ? escapeHtml(expense.description || '') : ''}</textarea>
      </div>
      <div class="form-group">
        <label>रकम (Rs.) *</label>
        <input type="number" class="input" name="amount" step="0.01" min="0" value="${expense ? (expense.amount ?? '') : ''}" required>
      </div>
      <button type="submit" class="btn btn-primary">सुरक्षित गर्नुहोस्</button>
    </form>
  `;
}

function saveExpense(e) {
  e.preventDefault();
  const form = e.target;
  const expenses = getData('expenses');
  const data = {
    id: form.dataset.id || generateId(),
    date: form.date.value,
    category: form.category.value,
    description: form.description.value.trim(),
    amount: parseFloat(form.amount.value) || 0
  };
  const idx = expenses.findIndex(e => e.id === data.id);
  if (idx >= 0) expenses[idx] = data;
  else expenses.push(data);
  if (setData('expenses', expenses)) {
    closeModal();
    renderExpenses();
  }
}

function editExpense(id) {
  const expense = getData('expenses').find(e => e.id === id);
  if (!expense) return;
  const content = expenseForm(expense);
  openModal('खर्च सम्पादन गर्नुहोस्', content);
  document.getElementById('expenseForm').dataset.id = id;
  document.getElementById('expenseForm').addEventListener('submit', saveExpense);
}

function deleteExpense(id) {
  if (!confirm('के तपाईं यो खर्च मेट्न चाहनुहुन्छ?')) return;
  const expenses = getData('expenses').filter(e => e.id !== id);
  if (setData('expenses', expenses)) renderExpenses();
}

document.getElementById('addExpenseBtn').addEventListener('click', () => {
  openModal('नयाँ खर्च थप्नुहोस्', expenseForm());
  document.getElementById('expenseForm').addEventListener('submit', saveExpense);
});

// ============ REPORTS ============
function refreshReport() {
  const dateInput = document.getElementById('reportDate');
  const date = dateInput?.value || new Date().toISOString().split('T')[0];
  dateInput.value = date;
  
  const sales = getData('sales').filter(s => s.date === date);
  const purchases = getData('purchases').filter(p => p.date === date);
  const expenses = getData('expenses').filter(e => e.date === date);
  
  const dailySales = sales.reduce((sum, s) => sum + (s.total || 0), 0);
  const dailyPurchase = purchases.reduce((sum, p) => sum + (p.total || 0), 0);
  const dailyExpense = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
  const profit = dailySales - dailyPurchase - dailyExpense;
  
  document.getElementById('dailySalesTotal').textContent = 'Rs. ' + formatNumber(dailySales);
  document.getElementById('dailyPurchaseTotal').textContent = 'Rs. ' + formatNumber(dailyPurchase);
  document.getElementById('dailyExpenseTotal').textContent = 'Rs. ' + formatNumber(dailyExpense);
  
  const profitEl = document.getElementById('dailyProfit');
  profitEl.textContent = 'Rs. ' + formatNumber(profit);
  profitEl.style.color = profit >= 0 ? 'var(--success)' : 'var(--danger)';
  
  // Report details
  const parties = getData('parties');
  let detailsHtml = '';
  detailsHtml += '<h4 style="margin-top:20px">बिक्री विवरण</h4><table class="data-table"><thead><tr><th>ग्राहक</th><th>जम्मा</th></tr></thead><tbody>';
  sales.forEach(s => {
    const p = parties.find(pr => pr.id === s.partyId);
    detailsHtml += `<tr><td>${p ? escapeHtml(p.name) : '-'}</td><td>Rs. ${formatNumber(s.total || 0)}</td></tr>`;
  });
  detailsHtml += '</tbody></table>';
  detailsHtml += '<h4 style="margin-top:20px">खरिद विवरण</h4><table class="data-table"><thead><tr><th>सप्लायर</th><th>जम्मा</th></tr></thead><tbody>';
  purchases.forEach(p => {
    const party = parties.find(pr => pr.id === p.partyId);
    detailsHtml += `<tr><td>${party ? escapeHtml(party.name) : '-'}</td><td>Rs. ${formatNumber(p.total || 0)}</td></tr>`;
  });
  detailsHtml += '</tbody></table>';
  detailsHtml += '<h4 style="margin-top:20px">खर्च विवरण</h4><table class="data-table"><thead><tr><th>श्रेणी</th><th>विवरण</th><th>रकम</th></tr></thead><tbody>';
  expenses.forEach(e => {
    detailsHtml += `<tr><td>${escapeHtml(e.category || '')}</td><td>${escapeHtml(e.description || '-')}</td><td>Rs. ${formatNumber(e.amount || 0)}</td></tr>`;
  });
  detailsHtml += '</tbody></table>';
  if (sales.length === 0 && purchases.length === 0 && expenses.length === 0) {
    detailsHtml = '<p class="empty-state">यस मितिमा कुनै लेनदेन छैन।</p>';
  }
  document.getElementById('reportDetails').innerHTML = detailsHtml;
}

document.getElementById('reportDate').value = new Date().toISOString().split('T')[0];
document.getElementById('refreshReportBtn').addEventListener('click', refreshReport);

// ============ IMPORT / EXPORT ============
function exportData() {
  const data = {
    version: 1,
    exportedAt: new Date().toISOString(),
    parties: getData('parties'),
    stock: getData('stock'),
    sales: getData('sales'),
    purchases: getData('purchases'),
    expenses: getData('expenses')
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `digital-khata-backup-${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}

function importData(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      const data = JSON.parse(ev.target.result);
      if (data.parties) setData('parties', data.parties);
      if (data.stock) setData('stock', data.stock);
      if (data.sales) setData('sales', data.sales);
      if (data.purchases) setData('purchases', data.purchases);
      if (data.expenses) setData('expenses', data.expenses);
      alert('डाटा सफलतापूर्वक आयात गरियो!');
      renderParties();
      renderStock();
      renderSales();
      renderPurchases();
      renderExpenses();
      if (document.querySelector('.nav-tab[data-tab="reports"]').classList.contains('active')) refreshReport();
    } catch (err) {
      alert('आयात असफल: अमान्य फाइल ढाँचा');
    }
    e.target.value = '';
  };
  reader.readAsText(file);
}

document.getElementById('exportBtn').addEventListener('click', exportData);
document.getElementById('importBtn').addEventListener('click', () => document.getElementById('importFile').click());
document.getElementById('importFile').addEventListener('change', importData);

// ============ UTILS ============
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text || '';
  return div.innerHTML;
}

function formatNumber(n) {
  return (Number(n) || 0).toLocaleString('en-NP');
}

function formatDate(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('en-NP');
}

// ============ INIT ============
(function() {
  try {
    const test = '__storage_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
  } catch (e) {
    alert('यो ब्राउजरमा डाटा सङ्ग्रह काम गर्दैन। कृपया लगइन मोड वा अन्य ब्राउजर प्रयोग गर्नुहोस्।');
  }
  initData();
  renderParties();
  renderStock();
  renderSales();
  renderPurchases();
  renderExpenses();
})();

// Expose functions for inline onclick handlers
window.editParty = editParty;
window.deleteParty = deleteParty;
window.editStock = editStock;
window.deleteStock = deleteStock;
window.editSale = editSale;
window.deleteSale = deleteSale;
window.editPurchase = editPurchase;
window.deletePurchase = deletePurchase;
window.editExpense = editExpense;
window.deleteExpense = deleteExpense;
