document.addEventListener('DOMContentLoaded', () => {
    /* ==========================================================================
       APP STATE
       ========================================================================== */
    let rates = {
        broiler: 220,
        naatukoli: 450,
        turkey: 600,
        kaadai: 40
    };

    let cart = [];
    let history = [];
    let theme = 'light';

    // Metadata for bird types
    const birdMetadata = {
        broiler: { nameTa: 'பிராய்லர் கோழி', nameEn: 'Broiler Chicken', unit: 'Kg', isByWeight: true },
        naatukoli: { nameTa: 'நாட்டுக்கோழி', nameEn: 'Country Chicken', unit: 'Kg', isByWeight: true },
        turkey: { nameTa: 'வான்கோழி', nameEn: 'Turkey', unit: 'Kg', isByWeight: true },
        kaadai: { nameTa: 'காடை', nameEn: 'Quail', unit: 'Pcs', isByWeight: false }
    };

    /* ==========================================================================
       DOM ELEMENTS
       ========================================================================== */
    // Header
    const dateTimeDisplay = document.getElementById('current-date-time');
    const themeToggleBtn = document.getElementById('theme-toggle');
    const themeIcon = document.getElementById('theme-icon');

    // Daily Rates Inputs
    const rateBroilerInput = document.getElementById('rate-broiler');
    const rateNaatukoliInput = document.getElementById('rate-naatukoli');
    const rateTurkeyInput = document.getElementById('rate-turkey');
    const rateKaadaiInput = document.getElementById('rate-kaadai');
    const saveRatesBtn = document.getElementById('save-rates-btn');

    // Billing Form
    const billingForm = document.getElementById('billing-form');
    const birdRadioButtons = document.querySelectorAll('input[name="bird-type"]');
    const weightInputContainer = document.getElementById('weight-input-container');
    const qtyInputContainer = document.getElementById('qty-input-container');
    const weightInput = document.getElementById('item-weight');
    const qtyInput = document.getElementById('item-qty');
    const liveTotalDisplay = document.getElementById('live-total-display');
    const quickValButtons = document.querySelectorAll('.btn-quick-val');

    // Cart / Bill Section
    const custNameInput = document.getElementById('cust-name');
    const custPhoneInput = document.getElementById('cust-phone');
    const cartItemsBody = document.getElementById('cart-items-body');
    const billSubtotal = document.getElementById('bill-subtotal');
    const billDiscount = document.getElementById('bill-discount');
    const billNetTotal = document.getElementById('bill-net-total');
    const clearCartBtn = document.getElementById('clear-cart-btn');
    const printBillBtn = document.getElementById('print-bill-btn');

    // Dashboard Statistics
    const statTotalRevenue = document.getElementById('stat-total-revenue');
    const statBroilerWeight = document.getElementById('stat-broiler-weight');
    const statBroilerCount = document.getElementById('stat-broiler-count');
    const statNaatukoliWeight = document.getElementById('stat-naatukoli-weight');
    const statNaatukoliCount = document.getElementById('stat-naatukoli-count');
    const statTurkeyWeight = document.getElementById('stat-turkey-weight');
    const statTurkeyCount = document.getElementById('stat-turkey-count');
    const statKaadaiQty = document.getElementById('stat-kaadai-qty');
    const statKaadaiCount = document.getElementById('stat-kaadai-count');

    // History Section
    const historyItemsBody = document.getElementById('history-items-body');
    const clearHistoryBtn = document.getElementById('clear-history-btn');
    
    // Print receipt container
    const printReceiptContainer = document.getElementById('print-receipt');

    /* ==========================================================================
       INITIALIZATION
       ========================================================================== */
    async function init() {
        updateDateTime();
        setInterval(updateDateTime, 1000);
        applyTheme();
        
        // Load configurations
        loadLocalStorageThemeAndCart();
        
        // Fetch API data from server
        await fetchRates();
        await fetchHistory();

        toggleInputsBasedOnBird();
        updateLiveEstimation();
        renderCart();
        
        // Setup icons
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    }

    /* ==========================================================================
       LOCAL & SERVER SYNC
       ========================================================================== */
    function loadLocalStorageThemeAndCart() {
        // Load Theme
        const savedTheme = localStorage.getItem('vetri_chicken_theme');
        if (savedTheme) {
            theme = savedTheme;
        }

        // Load Active Draft Cart
        const savedCart = localStorage.getItem('vetri_chicken_cart');
        if (savedCart) {
            cart = JSON.parse(savedCart);
        }
    }

    function saveCartToLocalStorage() {
        localStorage.setItem('vetri_chicken_cart', JSON.stringify(cart));
    }

    // SERVER API: Fetch Rates
    async function fetchRates() {
        try {
            const response = await fetch('/api/rates');
            if (response.ok) {
                rates = await response.json();
                populateRatesInputs();
            }
        } catch (err) {
            console.error('Error fetching rates from server, using defaults:', err);
            populateRatesInputs();
        }
    }

    // SERVER API: Save Rates
    async function saveRates(newRates) {
        try {
            const response = await fetch('/api/rates', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newRates)
            });
            if (response.ok) {
                const data = await response.json();
                rates = data.rates;
                return true;
            }
        } catch (err) {
            console.error('Error saving rates to server:', err);
            alert('விலையை சேமிப்பதில் பிழை! (Error saving rates to server)');
        }
        return false;
    }

    // SERVER API: Fetch Bills History
    async function fetchHistory() {
        try {
            const response = await fetch('/api/bills');
            if (response.ok) {
                history = await response.json();
                renderHistoryAndDashboard();
            }
        } catch (err) {
            console.error('Error fetching bills from server:', err);
        }
    }

    // SERVER API: Save Bill
    async function saveBill(billObj) {
        try {
            const response = await fetch('/api/bills', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(billObj)
            });
            if (response.ok) {
                await fetchHistory();
                return true;
            }
        } catch (err) {
            console.error('Error saving bill to server:', err);
            alert('பில்லை சேமிப்பதில் பிழை! (Error saving bill to server)');
        }
        return false;
    }

    // SERVER API: Delete Bill
    async function deleteBill(billId) {
        try {
            const response = await fetch(`/api/bills/${billId}`, {
                method: 'DELETE'
            });
            if (response.ok) {
                await fetchHistory();
                return true;
            }
        } catch (err) {
            console.error('Error deleting bill:', err);
        }
        return false;
    }

    // SERVER API: Clear All History
    async function clearAllHistory() {
        try {
            const response = await fetch('/api/bills', {
                method: 'DELETE'
            });
            if (response.ok) {
                await fetchHistory();
                return true;
            }
        } catch (err) {
            console.error('Error clearing history:', err);
        }
        return false;
    }

    /* ==========================================================================
       CLOCK & THEME HANDLERS
       ========================================================================== */
    function updateDateTime() {
        const now = new Date();
        const dateStr = now.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
        const timeStr = now.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true
        });
        dateTimeDisplay.textContent = `${dateStr} | ${timeStr}`;
    }

    themeToggleBtn.addEventListener('click', () => {
        theme = theme === 'light' ? 'dark' : 'light';
        localStorage.setItem('vetri_chicken_theme', theme);
        applyTheme();
    });

    function applyTheme() {
        if (theme === 'dark') {
            document.body.classList.add('dark-mode');
            document.body.classList.remove('light-mode');
            themeIcon.setAttribute('data-lucide', 'sun');
        } else {
            document.body.classList.add('light-mode');
            document.body.classList.remove('dark-mode');
            themeIcon.setAttribute('data-lucide', 'moon');
        }
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    }

    /* ==========================================================================
       RATES HANDLERS
       ========================================================================== */
    function populateRatesInputs() {
        rateBroilerInput.value = rates.broiler;
        rateNaatukoliInput.value = rates.naatukoli;
        rateTurkeyInput.value = rates.turkey;
        rateKaadaiInput.value = rates.kaadai;
    }

    saveRatesBtn.addEventListener('click', async () => {
        const newBroiler = parseFloat(rateBroilerInput.value);
        const newNaatukoli = parseFloat(rateNaatukoliInput.value);
        const newTurkey = parseFloat(rateTurkeyInput.value);
        const newKaadai = parseFloat(rateKaadaiInput.value);

        if (isNaN(newBroiler) || isNaN(newNaatukoli) || isNaN(newTurkey) || isNaN(newKaadai) ||
            newBroiler < 0 || newNaatukoli < 0 || newTurkey < 0 || newKaadai < 0) {
            alert('விலை சரியாக உள்ளதா என சரிபார்க்கவும்! (Please check rates values)');
            return;
        }

        const nextRates = {
            broiler: newBroiler,
            naatukoli: newNaatukoli,
            turkey: newTurkey,
            kaadai: newKaadai
        };

        const success = await saveRates(nextRates);
        if (success) {
            updateLiveEstimation();
            
            // Show temporary success feedback on the button
            const originalHTML = saveRatesBtn.innerHTML;
            saveRatesBtn.innerHTML = '<i data-lucide="check"></i> சேமிக்கப்பட்டது! (Saved)';
            saveRatesBtn.classList.remove('btn-secondary');
            saveRatesBtn.classList.add('btn-success');
            if (typeof lucide !== 'undefined') lucide.createIcons();
            
            setTimeout(() => {
                saveRatesBtn.innerHTML = originalHTML;
                saveRatesBtn.classList.remove('btn-success');
                saveRatesBtn.classList.add('btn-secondary');
                if (typeof lucide !== 'undefined') lucide.createIcons();
            }, 1500);
        }
    });

    /* ==========================================================================
       FORM CONTROLS & DYNAMIC PRICE ESTIMATE
       ========================================================================== */
    function getSelectedBirdType() {
        return document.querySelector('input[name="bird-type"]:checked').value;
    }

    function toggleInputsBasedOnBird() {
        const selectedType = getSelectedBirdType();
        const meta = birdMetadata[selectedType];

        if (meta.isByWeight) {
            weightInputContainer.style.display = 'block';
            qtyInputContainer.style.display = 'none';
            weightInput.required = true;
            qtyInput.required = false;
            qtyInput.value = '';
        } else {
            weightInputContainer.style.display = 'none';
            qtyInputContainer.style.display = 'block';
            weightInput.required = false;
            qtyInput.required = true;
            weightInput.value = '';
        }
        updateLiveEstimation();
    }

    birdRadioButtons.forEach(radio => {
        radio.addEventListener('change', () => {
            toggleInputsBasedOnBird();
        });
    });

    function updateLiveEstimation() {
        const type = getSelectedBirdType();
        const rate = rates[type];
        const meta = birdMetadata[type];
        let amount = 0;

        if (meta.isByWeight) {
            const weight = parseFloat(weightInput.value) || 0;
            amount = weight * rate;
        } else {
            const qty = parseInt(qtyInput.value) || 0;
            amount = qty * rate;
        }

        liveTotalDisplay.textContent = `₹${amount.toFixed(2)}`;
    }

    // Bind real-time input triggers
    weightInput.addEventListener('input', updateLiveEstimation);
    qtyInput.addEventListener('input', updateLiveEstimation);

    // Quick Values Button click
    quickValButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const selectedType = getSelectedBirdType();
            const meta = birdMetadata[selectedType];
            
            if (meta.isByWeight && btn.dataset.weight) {
                weightInput.value = btn.dataset.weight;
            } else if (!meta.isByWeight && btn.dataset.qty) {
                qtyInput.value = btn.dataset.qty;
            }
            
            updateLiveEstimation();
        });
    });

    /* ==========================================================================
       CART & BILL MANAGEMENT
       ========================================================================== */
    billingForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const type = getSelectedBirdType();
        const meta = birdMetadata[type];
        const rate = rates[type];
        
        let quantity = 0;
        
        if (meta.isByWeight) {
            quantity = parseFloat(weightInput.value);
            if (!quantity || quantity <= 0) return;
        } else {
            quantity = parseInt(qtyInput.value);
            if (!quantity || quantity <= 0) return;
        }

        const amount = quantity * rate;
        
        // Check if item of same type already exists in the cart with the SAME rate, then merge
        const existingItemIndex = cart.findIndex(item => item.type === type && item.rate === rate);
        
        if (existingItemIndex > -1) {
            cart[existingItemIndex].quantity += quantity;
            cart[existingItemIndex].amount = cart[existingItemIndex].quantity * rate;
        } else {
            cart.push({
                id: Date.now().toString(),
                type: type,
                nameTa: meta.nameTa,
                nameEn: meta.nameEn,
                rate: rate,
                quantity: quantity,
                amount: amount,
                isByWeight: meta.isByWeight
            });
        }

        // Reset inputs
        weightInput.value = '';
        qtyInput.value = '';
        
        saveCartToLocalStorage();
        renderCart();
        updateLiveEstimation();
    });

    function renderCart() {
        // Clear all except empty row
        cartItemsBody.innerHTML = '';

        if (cart.length === 0) {
            cartItemsBody.innerHTML = `
                <tr class="empty-cart-row">
                    <td colspan="5" class="text-center text-muted">
                        <i data-lucide="shopping-cart" class="empty-icon"></i>
                        <p>வண்டியில் பொருட்கள் இல்லை (Cart is empty)</p>
                    </td>
                </tr>
            `;
            if (typeof lucide !== 'undefined') lucide.createIcons();
            
            billSubtotal.textContent = '₹0.00';
            billNetTotal.textContent = '₹0.00';
            return;
        }

        let subtotal = 0;

        cart.forEach(item => {
            subtotal += item.amount;
            const unit = item.isByWeight ? 'Kg' : 'Pcs';
            const displayQty = item.isByWeight ? item.quantity.toFixed(3) : item.quantity;
            
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>
                    <div class="cart-item-info">
                        <div class="cart-item-ta">${item.nameTa}</div>
                        <div class="cart-item-en text-muted" style="font-size: 0.75rem;">${item.nameEn}</div>
                    </div>
                </td>
                <td class="text-right font-numeric">${displayQty} ${unit}</td>
                <td class="text-right font-numeric">₹${item.rate}</td>
                <td class="text-right font-numeric">₹${item.amount.toFixed(2)}</td>
                <td class="text-center">
                    <button class="btn-remove-item" data-id="${item.id}" title="Remove Item">
                        <i data-lucide="x"></i>
                    </button>
                </td>
            `;
            cartItemsBody.appendChild(tr);
        });

        if (typeof lucide !== 'undefined') lucide.createIcons();

        // Calculate final nets
        const discountPercent = parseFloat(billDiscount.value) || 0;
        const discountAmount = (subtotal * discountPercent) / 100;
        const netTotal = subtotal - discountAmount;

        billSubtotal.textContent = `₹${subtotal.toFixed(2)}`;
        billNetTotal.textContent = `₹${netTotal.toFixed(2)}`;

        // Remove item listener
        const removeBtns = cartItemsBody.querySelectorAll('.btn-remove-item');
        removeBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = btn.getAttribute('data-id');
                cart = cart.filter(item => item.id !== id);
                saveCartToLocalStorage();
                renderCart();
            });
        });
    }

    billDiscount.addEventListener('input', () => {
        let val = parseFloat(billDiscount.value);
        if (isNaN(val) || val < 0) billDiscount.value = 0;
        if (val > 100) billDiscount.value = 100;
        renderCart();
    });

    clearCartBtn.addEventListener('click', () => {
        if (cart.length === 0) return;
        if (confirm('வண்டியைத் துடைக்கவா? (Are you sure you want to clear current cart?)')) {
            cart = [];
            custNameInput.value = '';
            custPhoneInput.value = '';
            billDiscount.value = 0;
            saveCartToLocalStorage();
            renderCart();
        }
    });

    /* ==========================================================================
       PRINT RECEIPT GENERATION & TRIGGER
       ========================================================================== */
    printBillBtn.addEventListener('click', async () => {
        if (cart.length === 0) {
            alert('வண்டியில் பொருட்கள் இல்லை! (Cart is empty!)');
            return;
        }

        // Generate Invoice ID
        const billNo = `VCS-${Date.now().toString().slice(-6)}`;
        const timestamp = new Date().toLocaleString('en-GB');

        // Customer details
        const custName = custNameInput.value.trim() || 'Valued Customer';
        const custPhone = custPhoneInput.value.trim() || '-';

        // Math
        let subtotal = 0;
        cart.forEach(item => subtotal += item.amount);
        const discountPercent = parseFloat(billDiscount.value) || 0;
        const discountAmount = (subtotal * discountPercent) / 100;
        const netTotal = subtotal - discountAmount;

        // Build POS template
        let receiptHTML = `
            <div class="receipt-header">
                <h1>வெற்றி சிக்கன் ஸ்டால்</h1>
                <p>Vetri Chicken Stall</p>
                <p>123, Main Road, Market Area</p>
                <p>Cell: 9876543210 / 9012345678</p>
            </div>
            
            <div class="receipt-meta">
                <div class="receipt-meta-row">
                    <span><b>பில் எண் / Bill No:</b> ${billNo}</span>
                    <span><b>Date:</b> ${new Date().toLocaleDateString('en-GB')}</span>
                </div>
                <div class="receipt-meta-row">
                    <span><b>Time:</b> ${new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: 'numeric', hour12: true })}</span>
                </div>
                <div class="receipt-meta-row" style="margin-top: 1.5mm; border-top: 0.5px dotted #000; padding-top: 1mm;">
                    <span><b>Customer:</b> ${custName}</span>
                    <span><b>Phone:</b> ${custPhone}</span>
                </div>
            </div>

            <table class="receipt-table">
                <thead>
                    <tr>
                        <th>வகை / Item</th>
                        <th class="text-right">அளவு / Qty</th>
                        <th class="text-right">விலை / Rate</th>
                        <th class="text-right">மொத்தம் / Amt</th>
                    </tr>
                </thead>
                <tbody>
        `;

        cart.forEach(item => {
            const unit = item.isByWeight ? 'Kg' : 'Pc';
            const displayQty = item.isByWeight ? item.quantity.toFixed(3) : item.quantity;
            receiptHTML += `
                <tr>
                    <td>
                        <div><b>${item.nameTa}</b></div>
                        <div style="font-size: 8px; color: #555;">${item.nameEn}</div>
                    </td>
                    <td class="text-right">${displayQty} ${unit}</td>
                    <td class="text-right">₹${item.rate}</td>
                    <td class="text-right">₹${item.amount.toFixed(2)}</td>
                </tr>
            `;
        });

        receiptHTML += `
                </tbody>
            </table>

            <div class="receipt-totals">
                <div class="receipt-total-row">
                    <span>Subtotal:</span>
                    <span>₹${subtotal.toFixed(2)}</span>
                </div>
        `;

        if (discountPercent > 0) {
            receiptHTML += `
                <div class="receipt-total-row">
                    <span>Discount (${discountPercent}%):</span>
                    <span>-₹${discountAmount.toFixed(2)}</span>
                </div>
            `;
        }

        receiptHTML += `
                <div class="receipt-total-row grand-total">
                    <span>Net Total:</span>
                    <span>₹${netTotal.toFixed(2)}</span>
                </div>
            </div>

            <div class="receipt-footer">
                <p><b>மிக்க நன்றி! மீண்டும் வருக!</b></p>
                <p>Thank You! Visit Again!</p>
                <p style="font-size: 8px; margin-top: 2mm; color: #666;">Powered by Vetri POS v1.0</p>
            </div>
        `;

        // Inject to receipt container
        printReceiptContainer.innerHTML = receiptHTML;

        // Save bill object to server DB
        const newBillObj = {
            id: Date.now().toString(),
            billNo: billNo,
            timestamp: timestamp,
            customerName: custName,
            customerPhone: custPhone,
            items: [...cart],
            subtotal: subtotal,
            discount: discountPercent,
            netTotal: netTotal
        };

        const success = await saveBill(newBillObj);
        if (success) {
            // Print page
            window.print();

            // Post-print cleanup
            cart = [];
            custNameInput.value = '';
            custPhoneInput.value = '';
            billDiscount.value = 0;
            saveCartToLocalStorage();
            
            renderCart();
        }
    });

    /* ==========================================================================
       DASHBOARD & PAST BILLS HISTORY RENDER
       ========================================================================== */
    function renderHistoryAndDashboard() {
        // Render History Table
        historyItemsBody.innerHTML = '';

        if (history.length === 0) {
            historyItemsBody.innerHTML = `
                <tr class="empty-history-row">
                    <td colspan="5" class="text-center text-muted">
                        <p>பில்கள் எதுவும் இல்லை (No past bills recorded)</p>
                    </td>
                </tr>
            `;
            updateDashboardStats({
                revenue: 0,
                broiler: { weight: 0, count: 0 },
                naatukoli: { weight: 0, count: 0 },
                turkey: { weight: 0, count: 0 },
                kaadai: { qty: 0, count: 0 }
            });
            return;
        }

        // Stats tracking
        let stats = {
            revenue: 0,
            broiler: { weight: 0, count: 0 },
            naatukoli: { weight: 0, count: 0 },
            turkey: { weight: 0, count: 0 },
            kaadai: { qty: 0, count: 0 }
        };

        history.forEach(bill => {
            // Add net total to revenue
            stats.revenue += bill.netTotal;

            // Track quantities per item type
            let billContains = { broiler: false, naatukoli: false, turkey: false, kaadai: false };

            bill.items.forEach(item => {
                if (item.type === 'broiler') {
                    stats.broiler.weight += item.quantity;
                    billContains.broiler = true;
                } else if (item.type === 'naatukoli') {
                    stats.naatukoli.weight += item.quantity;
                    billContains.naatukoli = true;
                } else if (item.type === 'turkey') {
                    stats.turkey.weight += item.quantity;
                    billContains.turkey = true;
                } else if (item.type === 'kaadai') {
                    stats.kaadai.qty += item.quantity;
                    billContains.kaadai = true;
                }
            });

            if (billContains.broiler) stats.broiler.count++;
            if (billContains.naatukoli) stats.naatukoli.count++;
            if (billContains.turkey) stats.turkey.count++;
            if (billContains.kaadai) stats.kaadai.count++;

            // Create Row
            const tr = document.createElement('tr');
            
            // Build customer label
            let custLabel = bill.customerName;
            if (bill.customerPhone && bill.customerPhone !== '-') {
                custLabel += ` (${bill.customerPhone})`;
            }

            tr.innerHTML = `
                <td class="font-numeric"><b>${bill.billNo}</b></td>
                <td>${bill.timestamp}</td>
                <td>${custLabel}</td>
                <td class="text-right font-numeric" style="font-weight: 700; color: var(--success);">₹${bill.netTotal.toFixed(2)}</td>
                <td class="text-center">
                    <div class="actions-cell">
                        <button class="btn btn-secondary btn-sm reprint-btn" data-id="${bill.id}" title="Reprint Bill">
                            <i data-lucide="printer" style="width: 14px; height: 14px;"></i> Reprint
                        </button>
                        <button class="btn-remove-item delete-bill-btn" data-id="${bill.id}" title="Delete Bill" style="margin-left: 8px;">
                            <i data-lucide="trash-2" style="width: 14px; height: 14px;"></i>
                        </button>
                    </div>
                </td>
            `;
            historyItemsBody.appendChild(tr);
        });

        if (typeof lucide !== 'undefined') lucide.createIcons();

        // Update Dashboard GUI
        updateDashboardStats(stats);

        // Bind Reprint Listener
        const reprintBtns = historyItemsBody.querySelectorAll('.reprint-btn');
        reprintBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const billId = btn.getAttribute('data-id');
                reprintBill(billId);
            });
        });

        // Bind Delete Listener
        const deleteBillBtns = historyItemsBody.querySelectorAll('.delete-bill-btn');
        deleteBillBtns.forEach(btn => {
            btn.addEventListener('click', async () => {
                const billId = btn.getAttribute('data-id');
                if (confirm('இந்த பில் பதிவை நிரந்தரமாக நீக்க வேண்டுமா? (Are you sure you want to delete this bill record?)')) {
                    await deleteBill(billId);
                }
            });
        });
    }

    function updateDashboardStats(stats) {
        statTotalRevenue.textContent = `₹${stats.revenue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
        statBroilerWeight.textContent = `${stats.broiler.weight.toFixed(3)} Kg`;
        statBroilerCount.textContent = `${stats.broiler.count} Bill(s)`;
        
        statNaatukoliWeight.textContent = `${stats.naatukoli.weight.toFixed(3)} Kg`;
        statNaatukoliCount.textContent = `${stats.naatukoli.count} Bill(s)`;
        
        statTurkeyWeight.textContent = `${stats.turkey.weight.toFixed(3)} Kg`;
        statTurkeyCount.textContent = `${stats.turkey.count} Bill(s)`;
        
        statKaadaiQty.textContent = `${stats.kaadai.qty} Pcs`;
        statKaadaiCount.textContent = `${stats.kaadai.count} Bill(s)`;
    }

    function reprintBill(billId) {
        const bill = history.find(b => b.id === billId);
        if (!bill) return;

        // Extract print time
        const billDateStr = bill.timestamp.split(', ')[0];
        const billTimeStr = bill.timestamp.split(', ')[1] || '';

        // Build POS template
        let receiptHTML = `
            <div class="receipt-header">
                <h1>வெற்றி சிக்கன் ஸ்டால்</h1>
                <p>Vetri Chicken Stall</p>
                <p>123, Main Road, Market Area</p>
                <p>Cell: 9876543210 / 9012345678</p>
                <p style="background: #000; color: #fff; display: inline-block !important; padding: 0.5mm 2mm; margin-top: 1mm; font-size: 8px !important; font-weight: bold;">*** நகல் / COPY ***</p>
            </div>
            
            <div class="receipt-meta">
                <div class="receipt-meta-row">
                    <span><b>பில் எண் / Bill No:</b> ${bill.billNo}</span>
                    <span><b>Date:</b> ${billDateStr}</span>
                </div>
                <div class="receipt-meta-row">
                    <span><b>Time:</b> ${billTimeStr}</span>
                </div>
                <div class="receipt-meta-row" style="margin-top: 1.5mm; border-top: 0.5px dotted #000; padding-top: 1mm;">
                    <span><b>Customer:</b> ${bill.customerName}</span>
                    <span><b>Phone:</b> ${bill.customerPhone}</span>
                </div>
            </div>

            <table class="receipt-table">
                <thead>
                    <tr>
                        <th>வகை / Item</th>
                        <th class="text-right">அளவு / Qty</th>
                        <th class="text-right">விலை / Rate</th>
                        <th class="text-right">மொத்தம் / Amt</th>
                    </tr>
                </thead>
                <tbody>
        `;

        bill.items.forEach(item => {
            const unit = item.isByWeight ? 'Kg' : 'Pc';
            const displayQty = item.isByWeight ? item.quantity.toFixed(3) : item.quantity;
            receiptHTML += `
                <tr>
                    <td>
                        <div><b>${item.nameTa}</b></div>
                        <div style="font-size: 8px; color: #555;">${item.nameEn}</div>
                    </td>
                    <td class="text-right">${displayQty} ${unit}</td>
                    <td class="text-right">₹${item.rate}</td>
                    <td class="text-right">₹${item.amount.toFixed(2)}</td>
                </tr>
            `;
        });

        const discountAmount = (bill.subtotal * bill.discount) / 100;

        receiptHTML += `
                </tbody>
            </table>

            <div class="receipt-totals">
                <div class="receipt-total-row">
                    <span>Subtotal:</span>
                    <span>₹${bill.subtotal.toFixed(2)}</span>
                </div>
        `;

        if (bill.discount > 0) {
            receiptHTML += `
                <div class="receipt-total-row">
                    <span>Discount (${bill.discount}%):</span>
                    <span>-₹${discountAmount.toFixed(2)}</span>
                </div>
            `;
        }

        receiptHTML += `
                <div class="receipt-total-row grand-total">
                    <span>Net Total:</span>
                    <span>₹${bill.netTotal.toFixed(2)}</span>
                </div>
            </div>

            <div class="receipt-footer">
                <p><b>மிக்க நன்றி! மீண்டும் வருக!</b></p>
                <p>Thank You! Visit Again!</p>
                <p style="font-size: 8px; margin-top: 2mm; color: #666;">Powered by Vetri POS v1.0</p>
            </div>
        `;

        // Inject to receipt container
        printReceiptContainer.innerHTML = receiptHTML;

        // Print page
        window.print();
    }

    clearHistoryBtn.addEventListener('click', async () => {
        if (history.length === 0) return;
        if (confirm('பில் வரலாறு முழுவதையும் அழிக்க வேண்டுமா? இது மீட்கப்படாது! (Are you sure you want to clear all bills history? This cannot be undone!)')) {
            await clearAllHistory();
        }
    });

    /* ==========================================================================
       START APP
       ========================================================================== */
    init();
});
