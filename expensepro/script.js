/**
 * ============================================================================
 * ExpensePro AI - Enterprise Financial Management Engine
 * Comprehensive Architecture, Multi-Wallet System, AI Advisor & Analytics
 * ============================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
    // ------------------------------------------------------------------------
    // 1. STATE & STORAGE MANAGEMENT
    // ------------------------------------------------------------------------
    const STORAGE_KEYS = {
        TRANSACTIONS: 'ep_enterprise_v2_transactions',
        WALLETS: 'ep_enterprise_v2_wallets',
        TRANSFERS: 'ep_enterprise_v2_transfers',
        GOALS: 'ep_enterprise_v2_goals',
        GOAL_HISTORY: 'ep_enterprise_v2_goal_history',
        RECURRING: 'ep_enterprise_v2_recurring',
        NOTIFICATIONS: 'ep_enterprise_v2_notifications',
        SETTINGS: 'ep_enterprise_v2_settings'
    };

    // Default Wallets Seed Data
    const defaultWallets = [];

    // Default Transactions Seed Data
    const defaultTransactions = [];

    // Default Financial Goals Seed Data
    const defaultGoals = [];

    // Default Recurring Subscriptions
    const defaultRecurring = [];

    // Default Notifications
    const defaultNotifications = [];

    // State Variables
    let wallets = JSON.parse(localStorage.getItem(STORAGE_KEYS.WALLETS)) || defaultWallets;
    let transactions = JSON.parse(localStorage.getItem(STORAGE_KEYS.TRANSACTIONS)) || defaultTransactions;
    let transfers = JSON.parse(localStorage.getItem(STORAGE_KEYS.TRANSFERS)) || [];
    let goals = JSON.parse(localStorage.getItem(STORAGE_KEYS.GOALS)) || defaultGoals;
    let goalHistory = JSON.parse(localStorage.getItem(STORAGE_KEYS.GOAL_HISTORY)) || [];
    let recurring = JSON.parse(localStorage.getItem(STORAGE_KEYS.RECURRING)) || defaultRecurring;
    let notifications = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) || defaultNotifications;
    let settings = JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS)) || {
        currency: 'UZS',
        budgetLimit: 5000000,
        theme: 'dark',
        language: 'uz'
    };

    // Currency Rates (Mock rates relative to UZS)
    const currencyRates = {
        UZS: 1,
        USD: 0.000079, // ~12,650 UZS
        EUR: 0.000073  // ~13,700 UZS
    };

    // Chart Instances
    let expenseChartInstance = null;
    let trendChartInstance = null;
    let comparisonChartInstance = null;
    let currentChartMode = 'all'; // 'all' | 'income' | 'expense'

    // ------------------------------------------------------------------------
    // 2. CATEGORY DEFINITIONS & LABELS
    // ------------------------------------------------------------------------
    const incomeCategories = [
        { value: 'Maosh', label: 'Maosh (Oylik ish haqi)', icon: 'fa-money-bill-wave' },
        { value: 'Biznes', label: 'Biznes va Savdo tushumlari', icon: 'fa-briefcase' },
        { value: 'Freelance', label: 'Frilans / Qo\'shimcha loyihalar', icon: 'fa-laptop-code' },
        { value: 'Investitsiya', label: 'Investitsiya va Dividendlar', icon: 'fa-chart-line' },
        { value: 'Sovg\'a', label: 'Sovg\'a va Mukofotlar', icon: 'fa-gift' },
        { value: 'Boshqa_daromad', label: 'Boshqa daromad manbalari', icon: 'fa-vault' }
    ];

    const expenseCategories = [
        { value: 'Oziq-ovqat', label: 'Oziq-ovqat va Supermarket', icon: 'fa-basket-shopping' },
        { value: 'Transport', label: 'Transport va Yoqilg\'i', icon: 'fa-gas-pump' },
        { value: 'Kommunal', label: 'Kommunal va Uy ijarasi', icon: 'fa-house' },
        { value: 'Ko\'ngilochar', label: 'Ko\'ngilochar va Dam olish', icon: 'fa-utensils' },
        { value: 'Salomatlik', label: 'Salomatlik va Tibbiyot', icon: 'fa-heart-pulse' },
        { value: 'Kiyim', label: 'Kiyim-kechak va Xaridlar', icon: 'fa-shirt' },
        { value: 'Ta\'lim', label: 'Ta\'lim va Kurslar', icon: 'fa-graduation-cap' },
        { value: 'Boshqa_chiqim', label: 'Boshqa xarajatlar', icon: 'fa-credit-card' }
    ];

    const categoryLabels = {
        'Maosh': 'Maosh (Oylik ish haqi)',
        'Biznes': 'Biznes va Savdo',
        'Freelance': 'Frilans / Qo\'shimcha ish',
        'Investitsiya': 'Investitsiya va Dividend',
        'Sovg\'a': 'Sovg\'a va Mukofot',
        'Boshqa_daromad': 'Boshqa daromad',
        'Oziq-ovqat': 'Oziq-ovqat va Supermarket',
        'Transport': 'Transport va Yoqilg\'i',
        'Kommunal': 'Kommunal to\'lovlar',
        'Ko\'ngilochar': 'Ko\'ngilochar va Dam olish',
        'Salomatlik': 'Salomatlik va Tibbiyot',
        'Kiyim': 'Kiyim-kechak',
        'Ta\'lim': 'Ta\'lim va Kurslar',
        'Boshqa_chiqim': 'Boshqa xarajat',
        'Boshqa': 'Boshqa'
    };

    // ------------------------------------------------------------------------
    // 3. CORE INITIALIZATION & UI SYNC
    // ------------------------------------------------------------------------
    function initApp() {
        populateCategorySelects();
        populateWalletSelects();
        applyTheme(settings.theme);
        updateAllViews();
        setupEventListeners();
        setupCommandPalette();
        initDefaultDateInputs();
    }

    function updateAllViews() {
        saveState();
        renderKPIs();
        renderWallets();
        renderTransactionsTable();
        renderExpenseChart();
        renderBudgetProgress();
        renderGoals();
        renderRecurring();
        renderAnalytics();
        renderAIAdvisor();
        renderNotifications();
    }

    function saveState() {
        localStorage.setItem(STORAGE_KEYS.WALLETS, JSON.stringify(wallets));
        localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
        localStorage.setItem(STORAGE_KEYS.TRANSFERS, JSON.stringify(transfers));
        localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(goals));
        localStorage.setItem(STORAGE_KEYS.RECURRING, JSON.stringify(recurring));
        localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    }

    // ------------------------------------------------------------------------
    // 4. TAB NAVIGATION ENGINE
    // ------------------------------------------------------------------------
    window.switchMainTab = function(tabId) {
        document.querySelectorAll('.tab-content').forEach(section => {
            section.classList.remove('active');
        });
        document.querySelectorAll('.nav-tab-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.getAttribute('data-tab') === tabId) {
                btn.classList.add('active');
            }
        });

        const targetSection = document.getElementById(`tab-${tabId}`);
        if (targetSection) {
            targetSection.classList.add('active');
            window.scrollTo({ top: 0, behavior: 'smooth' });

            // Re-render chart if analytics or dashboard opened
            if (tabId === 'dashboard') {
                setTimeout(renderExpenseChart, 150);
            } else if (tabId === 'analytics') {
                setTimeout(renderAnalyticsCharts, 150);
            } else if (tabId === 'ai-advisor') {
                renderAIAdvisor();
            }
        }
    };

    // ------------------------------------------------------------------------
    // 5. KPI & METRICS CALCULATIONS
    // ------------------------------------------------------------------------
    function renderKPIs() {
        const totalIncome = transactions
            .filter(t => t.type === 'income')
            .reduce((acc, t) => acc + t.amount, 0);

        const totalExpense = transactions
            .filter(t => t.type === 'expense')
            .reduce((acc, t) => acc + t.amount, 0);

        // Sum of all wallets balances
        const totalWalletBalance = wallets.reduce((acc, w) => acc + w.balance, 0);

        const balanceEl = document.getElementById('total-balance');
        const incomeEl = document.getElementById('total-income');
        const expenseEl = document.getElementById('total-expense');
        const savingsRateEl = document.getElementById('savings-rate');

        if (balanceEl) balanceEl.innerText = formatMoney(totalWalletBalance);
        if (incomeEl) incomeEl.innerText = formatMoney(totalIncome);
        if (expenseEl) expenseEl.innerText = formatMoney(totalExpense);

        if (savingsRateEl) {
            const savings = totalIncome > 0 ? Math.max(0, Math.round(((totalIncome - totalExpense) / totalIncome) * 100)) : 0;
            savingsRateEl.innerText = `${savings}%`;
        }
    }

    // ------------------------------------------------------------------------
    // 6. WALLET MANAGEMENT & TRANSFERS
    // ------------------------------------------------------------------------
    function renderWallets() {
        const dashboardCarousel = document.getElementById('dashboard-wallets-carousel');
        const fullGrid = document.getElementById('wallets-full-grid');

        let carouselHtml = '';
        let fullGridHtml = '';

        wallets.forEach(w => {
            const cardContent = `
                <div class="wallet-card ${w.color} flex flex-col justify-between h-40 cursor-pointer" role="button" tabindex="0" onclick="openWalletTransactionModal('${w.id}')" onkeydown="if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openWalletTransactionModal('${w.id}'); }">
                    <div class="flex items-center justify-between">
                        <div class="flex items-center gap-2">
                            <i class="fa-solid ${w.icon || 'fa-credit-card'} text-lg opacity-90"></i>
                            <span class="font-bold text-xs tracking-wide">${escapeHtml(w.name)}</span>
                        </div>
                        <span class="text-[10px] uppercase font-bold bg-white/20 px-2 py-0.5 rounded-full backdrop-blur-sm">
                            ${w.type}
                        </span>
                    </div>
                    <div>
                        <p class="text-[10px] opacity-80 uppercase tracking-widest font-mono">Mavjud Balans</p>
                        <h4 class="text-xl font-black mt-0.5 tracking-tight">${formatMoney(w.balance)}</h4>
                    </div>
                    <div class="flex items-center justify-between text-[11px] opacity-80 pt-1 border-t border-white/10">
                        <span>**** ${w.id.slice(-4)}</span>
                        <span class="font-mono">EXP 12/28</span>
                    </div>
                </div>
            `;

            carouselHtml += cardContent;

            fullGridHtml += `
                <div class="relative group">
                    ${cardContent}
                    <div class="mt-3 flex items-center justify-between px-2 text-xs">
                        <button onclick="quickDepositWallet('${w.id}')" class="text-brand-400 hover:text-brand-300 font-semibold flex items-center gap-1">
                            <i class="fa-solid fa-plus-circle"></i> Balans to'ldirish
                        </button>
                        <button onclick="deleteWallet('${w.id}')" class="text-rose-400 hover:text-rose-300 p-1">
                            <i class="fa-solid fa-trash-can"></i>
                        </button>
                    </div>
                </div>
            `;
        });

        if (dashboardCarousel) dashboardCarousel.innerHTML = carouselHtml;
        if (fullGrid) fullGrid.innerHTML = fullGridHtml;

        renderTransferHistory();
        populateWalletSelects();
    }

    window.openWalletTransactionModal = function(walletId) {
        openModal('modal-transaction');
        const walletSelect = document.getElementById('modal-tx-wallet');
        if (walletSelect) walletSelect.value = walletId;
    };

    window.quickDepositWallet = function(walletId) {
        const wallet = wallets.find(w => w.id === walletId);
        if (!wallet) return;

        const amountStr = prompt(`${wallet.name} hamyoniga qancha summa qo'shmoqchisiz (so'm)?`);
        const amount = parseFloat(amountStr);
        if (!isNaN(amount) && amount > 0) {
            wallet.balance += amount;
            transactions.push({
                id: Date.now(),
                name: `Balans to'ldirish (${wallet.name})`,
                amount: amount,
                type: 'income',
                category: 'Boshqa_daromad',
                walletId: wallet.id,
                date: getTodayDateString(),
                tags: '#depozit'
            });
            showToast(`${wallet.name} balansi ${formatMoney(amount)} ga to'ldirildi!`, 'success');
            updateAllViews();
        }
    };

    window.deleteWallet = function(walletId) {
        if (confirm('Ushbu hamyonni o\'chirmoqchimisiz?')) {
            wallets = wallets.filter(w => w.id !== walletId);
            showToast('Hamyon o\'chirildi', 'info');
            updateAllViews();
        }
    };

    function renderTransferHistory() {
        const list = document.getElementById('transfer-history-list');
        if (!list) return;

        if (transfers.length === 0) {
            list.innerHTML = `
                <tr><td colspan="5" class="py-4 text-center text-slate-500">Hozircha o'tkazmalar amalga oshirilmagan.</td></tr>
            `;
            return;
        }

        list.innerHTML = transfers.slice().reverse().map(t => {
            const fromW = wallets.find(w => w.id === t.fromId)?.name || 'Noma\'lum';
            const toW = wallets.find(w => w.id === t.toId)?.name || 'Noma\'lum';
            return `
                <tr class="hover:bg-slate-800/50">
                    <td class="py-2.5 px-3 text-slate-400 font-mono">${t.date}</td>
                    <td class="py-2.5 px-3 font-semibold text-rose-300">${escapeHtml(fromW)}</td>
                    <td class="py-2.5 px-3 font-semibold text-emerald-300">${escapeHtml(toW)}</td>
                    <td class="py-2.5 px-3 font-bold text-slate-100">${formatMoney(t.amount)}</td>
                    <td class="py-2.5 px-3 text-slate-400">${escapeHtml(t.note || '-')}</td>
                </tr>
            `;
        }).join('');
    }

    // ------------------------------------------------------------------------
    // 7. TRANSACTIONS MANAGEMENT & FILTERING
    // ------------------------------------------------------------------------
    function renderTransactionsTable(data = null) {
        const list = document.getElementById('transaction-list');
        const countLabel = document.getElementById('tx-count-label');
        if (!list) return;

        const targetData = data || transactions;
        if (countLabel) countLabel.innerText = `Jami ${targetData.length} ta tranzaksiya`;

        list.innerHTML = '';

        if (targetData.length === 0) {
            list.innerHTML = `
                <tr>
                    <td colspan="6" class="py-8 text-center text-slate-500 text-xs">
                        Tranzaksiyalar topilmadi.
                    </td>
                </tr>
            `;
            return;
        }

        targetData.slice().reverse().forEach(t => {
            const tr = document.createElement('tr');
            tr.className = "hover:bg-slate-800/60 transition border-b border-slate-800/80";

            const isIncome = t.type === 'income';
            const sign = isIncome ? '+' : '-';
            const amountColor = isIncome ? 'text-emerald-400' : 'text-rose-400';
            const badgeClass = isIncome ? 'badge-income' : 'badge-expense';
            const walletObj = wallets.find(w => w.id === t.walletId);
            const walletName = walletObj ? walletObj.name : 'Asosiy hisob';

            tr.innerHTML = `
                <td class="py-3 px-3">
                    <div class="font-semibold text-slate-200 text-xs">${escapeHtml(t.name)}</div>
                    ${t.tags ? `<div class="text-[10px] text-brand-400 font-mono mt-0.5">${escapeHtml(t.tags)}</div>` : ''}
                </td>
                <td class="py-3 px-3">
                    <span class="badge ${badgeClass}">
                        ${escapeHtml(categoryLabels[t.category] || t.category)}
                    </span>
                </td>
                <td class="py-3 px-3 text-xs text-slate-300 font-medium">
                    <i class="fa-solid fa-wallet text-[10px] text-slate-500 mr-1"></i>${escapeHtml(walletName)}
                </td>
                <td class="py-3 px-3 text-xs text-slate-400 font-mono">
                    ${t.date || 'Bugun'}
                </td>
                <td class="py-3 px-3 font-bold ${amountColor} text-xs">
                    ${sign}${formatMoney(t.amount)}
                </td>
                <td class="py-3 px-3 text-right">
                    <button onclick="deleteTransaction(${t.id})" class="text-slate-500 hover:text-rose-400 transition p-1.5 rounded-lg" title="O'chirish">
                        <i class="fa-solid fa-trash-can text-xs"></i>
                    </button>
                </td>
            `;
            list.appendChild(tr);
        });
    }

    window.deleteTransaction = function(id) {
        const tx = transactions.find(t => t.id === id);
        if (!tx) return;

        // Restore or deduct wallet balance on deletion
        const wallet = wallets.find(w => w.id === tx.walletId);
        if (wallet) {
            if (tx.type === 'income') {
                wallet.balance -= tx.amount;
            } else {
                wallet.balance += tx.amount;
            }
        }

        transactions = transactions.filter(t => t.id !== id);
        showToast('Tranzaksiya o\'chirildi va balans qayta hisoblandi', 'info');
        updateAllViews();
    };

    window.clearAllTransactionsConfirm = function() {
        if (confirm('Haqiqatdan ham barcha tranzaksiyalar tarixini tozalashni xohlaysizmi?')) {
            transactions = [];
            showToast('Barcha tranzaksiyalar o\'chirildi', 'warning');
            updateAllViews();
        }
    };

    // Filter & Search
    function filterTransactions() {
        const searchInput = document.getElementById('search-input');
        const filterSelect = document.getElementById('filter-select');
        const filterWalletSelect = document.getElementById('filter-wallet-select');

        const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
        const typeFilter = filterSelect ? filterSelect.value : 'all';
        const walletFilter = filterWalletSelect ? filterWalletSelect.value : 'all';

        const filtered = transactions.filter(t => {
            const categoryTitle = (categoryLabels[t.category] || t.category).toLowerCase();
            const nameMatch = t.name.toLowerCase().includes(query) || (t.tags && t.tags.toLowerCase().includes(query)) || categoryTitle.includes(query);
            const typeMatch = typeFilter === 'all' || t.type === typeFilter;
            const walletMatch = walletFilter === 'all' || t.walletId === walletFilter;
            return nameMatch && typeMatch && walletMatch;
        });

        renderTransactionsTable(filtered);
    }

    // ------------------------------------------------------------------------
    // 8. CHART.JS DIAGRAMS ENGINE
    // ------------------------------------------------------------------------
    function renderExpenseChart() {
        const canvas = document.getElementById('expenseChart');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const emptyState = document.getElementById('chart-empty-state');
        const chartTitleEl = document.getElementById('chart-title');

        if (expenseChartInstance) {
            expenseChartInstance.destroy();
            expenseChartInstance = null;
        }

        let labels = [];
        let data = [];
        let colors = [];
        let hasData = false;

        const incomeTotal = transactions
            .filter(t => t.type === 'income')
            .reduce((acc, t) => acc + t.amount, 0);

        const expenseTotal = transactions
            .filter(t => t.type === 'expense')
            .reduce((acc, t) => acc + t.amount, 0);

        if (currentChartMode === 'all') {
            if (chartTitleEl) chartTitleEl.textContent = 'Umumiy Balans Taqsimoti';
            hasData = incomeTotal > 0 || expenseTotal > 0;

            if (hasData) {
                labels = ['Kirim (Daromad)', 'Chiqim (Xarajat)'];
                data = [incomeTotal, expenseTotal];
                colors = ['#10b981', '#f43f5e'];
            } else {
                if (emptyState) emptyState.textContent = "Hozircha ma'lumotlar mavjud emas. Tranzaksiya kiritilgach grafik paydo bo'ladi.";
            }
        } else if (currentChartMode === 'income') {
            if (chartTitleEl) chartTitleEl.textContent = 'Daromadlar (Maosh va Kirimlar)';
            const incomeTx = transactions.filter(t => t.type === 'income' && t.amount > 0);
            const categoryMap = {};

            incomeTx.forEach(t => {
                categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amount;
            });

            const activeCats = Object.keys(categoryMap);
            hasData = activeCats.length > 0;

            if (hasData) {
                labels = activeCats.map(cat => categoryLabels[cat] || cat);
                data = activeCats.map(cat => categoryMap[cat]);
                colors = ['#10b981', '#06b6d4', '#3b82f6', '#6366f1', '#14b8a6', '#84cc16'];
            } else {
                if (emptyState) emptyState.textContent = "Hozircha daromadlar (maosh) kiritilmagan.";
            }
        } else if (currentChartMode === 'expense') {
            if (chartTitleEl) chartTitleEl.textContent = 'Xarajatlar Statistikasi';
            const expenseTx = transactions.filter(t => t.type === 'expense' && t.amount > 0);
            const categoryMap = {};

            expenseTx.forEach(t => {
                categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amount;
            });

            const activeCats = Object.keys(categoryMap);
            hasData = activeCats.length > 0;

            if (hasData) {
                labels = activeCats.map(cat => categoryLabels[cat] || cat);
                data = activeCats.map(cat => categoryMap[cat]);
                colors = ['#f43f5e', '#f59e0b', '#8b5cf6', '#ec4899', '#3b82f6', '#e11d48', '#10b981', '#64748b'];
            } else {
                if (emptyState) emptyState.textContent = "Hozircha chiqimlar mavjud emas.";
            }
        }

        if (emptyState) emptyState.classList.toggle('hidden', hasData);
        canvas.classList.toggle('hidden', !hasData);

        if (!hasData) return;

        const isLight = !document.documentElement.classList.contains('dark');
        const textColor = isLight ? '#475569' : '#94a3b8';

        expenseChartInstance = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: colors.slice(0, data.length),
                    borderWidth: 0,
                    hoverOffset: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '68%',
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: textColor,
                            boxWidth: 12,
                            padding: 12,
                            font: { size: 11, family: "'Inter', sans-serif" }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const val = context.raw || 0;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const pct = total > 0 ? ((val / total) * 100).toFixed(1) : 0;
                                return ` ${context.label}: ${formatMoney(val)} (${pct}%)`;
                            }
                        }
                    }
                }
            }
        });
    }

    // Advanced Analytics Charts (Trend & Comparison)
    function renderAnalyticsCharts() {
        renderTrendLineChart();
        renderComparisonBarChart();
    }

    function renderTrendLineChart() {
        const canvas = document.getElementById('trendLineChart');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        if (trendChartInstance) {
            trendChartInstance.destroy();
            trendChartInstance = null;
        }

        // Mock 6 months rolling balance trend
        const months = ['Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Avgust'];
        const balanceTrend = [12000000, 14500000, 16200000, 18900000, 17800000, wallets.reduce((a, w) => a + w.balance, 0)];

        trendChartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: months,
                datasets: [{
                    label: 'Sof Jamg\'arma (so\'m)',
                    data: balanceTrend,
                    borderColor: '#6366f1',
                    backgroundColor: 'rgba(99, 102, 241, 0.15)',
                    fill: true,
                    tension: 0.35,
                    borderWidth: 3,
                    pointBackgroundColor: '#818cf8',
                    pointRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: {
                        grid: { color: 'rgba(255, 255, 255, 0.05)' },
                        ticks: { color: '#64748b', font: { size: 10 } }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { color: '#64748b', font: { size: 10 } }
                    }
                }
            }
        });
    }

    function renderComparisonBarChart() {
        const canvas = document.getElementById('comparisonBarChart');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        if (comparisonChartInstance) {
            comparisonChartInstance.destroy();
            comparisonChartInstance = null;
        }

        const months = ['Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust'];
        const incomeData = [8500000, 11000000, 13000000, 9500000, 14000000, transactions.filter(t => t.type === 'income').reduce((a, t) => a + t.amount, 0)];
        const expenseData = [4200000, 5600000, 6800000, 5100000, 7200000, transactions.filter(t => t.type === 'expense').reduce((a, t) => a + t.amount, 0)];

        comparisonChartInstance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: months,
                datasets: [
                    {
                        label: 'Kirim',
                        data: incomeData,
                        backgroundColor: '#10b981',
                        borderRadius: 6
                    },
                    {
                        label: 'Chiqim',
                        data: expenseData,
                        backgroundColor: '#f43f5e',
                        borderRadius: 6
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: { color: '#94a3b8', boxWidth: 12, font: { size: 11 } }
                    }
                },
                scales: {
                    y: {
                        grid: { color: 'rgba(255, 255, 255, 0.05)' },
                        ticks: { color: '#64748b', font: { size: 10 } }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { color: '#64748b', font: { size: 10 } }
                    }
                }
            }
        });
    }

    // ------------------------------------------------------------------------
    // 9. BUDGET PROGRESS & GOALS
    // ------------------------------------------------------------------------
    function renderBudgetProgress() {
        const totalExpense = transactions
            .filter(t => t.type === 'expense')
            .reduce((acc, t) => acc + t.amount, 0);

        const limit = settings.budgetLimit || 5000000;
        let percentage = (totalExpense / limit) * 100;
        if (percentage > 100) percentage = 100;

        const progressEl = document.getElementById('budget-progress');
        const limitTextEl = document.getElementById('budget-limit-text');
        const statusTextEl = document.getElementById('budget-status-text');
        const remainingTextEl = document.getElementById('budget-remaining-text');

        if (progressEl) {
            progressEl.style.width = `${percentage}%`;
            if (percentage >= 90) {
                progressEl.className = "progress-fill bg-rose-500";
            } else if (percentage >= 70) {
                progressEl.className = "progress-fill bg-amber-500";
            } else {
                progressEl.className = "progress-fill bg-brand-500";
            }
        }

        if (limitTextEl) limitTextEl.innerText = `${formatMoney(totalExpense)} / ${formatMoney(limit)}`;
        if (remainingTextEl) {
            const rem = Math.max(0, limit - totalExpense);
            remainingTextEl.innerText = `Qolgan: ${formatMoney(rem)}`;
        }
        if (statusTextEl) {
            if (totalExpense > limit) {
                statusTextEl.innerText = 'Limit oshib ketdi!';
                statusTextEl.className = 'text-rose-400 font-bold';
            } else if (percentage > 80) {
                statusTextEl.innerText = 'Xavfli chegara yaqin';
                statusTextEl.className = 'text-amber-400 font-bold';
            } else {
                statusTextEl.innerText = 'Xavfsiz daraja';
                statusTextEl.className = 'text-emerald-400 font-medium';
            }
        }
    }

    window.editBudgetLimitPrompt = function() {
        const current = settings.budgetLimit || 5000000;
        const newLimitStr = prompt('Yangi oylik xarajat limitini kiriting (so\'m):', current);
        const newLimit = parseFloat(newLimitStr);
        if (!isNaN(newLimit) && newLimit > 0) {
            settings.budgetLimit = newLimit;
            showToast('Oylik budjet limiti muvaffaqiyatli yangilandi!', 'success');
            updateAllViews();
        }
    };

    function renderGoals() {
        const grid = document.getElementById('goals-grid');
        if (!grid) return;

        if (goals.length === 0) {
            grid.innerHTML = `
                <div class="col-span-full py-12 text-center text-slate-500 glass-panel">
                    Hozircha maqsadlar kiritilmagan. "Yangi Maqsad Qo'shish" tugmasini bosing.
                </div>
            `;
            return;
        }

        grid.innerHTML = goals.map(g => {
            const pct = Math.min(100, Math.round((g.current / g.target) * 100));
            const remaining = Math.max(0, g.target - g.current);
            return `
                <div class="glass-panel p-6 space-y-4 card-hover-lift">
                    <div class="flex items-start justify-between">
                        <div>
                            <span class="text-[10px] font-bold uppercase tracking-wider text-cyan-400">Jamg'arma Maqsadi</span>
                            <h4 class="text-base font-bold text-slate-100 mt-1">${escapeHtml(g.name)}</h4>
                        </div>
                        <button onclick="deleteGoal('${g.id}')" class="text-slate-500 hover:text-rose-400 p-1">
                            <i class="fa-solid fa-trash-can text-xs"></i>
                        </button>
                    </div>

                    <div>
                        <div class="flex justify-between text-xs text-slate-400 mb-1.5">
                            <span class="font-bold text-slate-200">${formatMoney(g.current)}</span>
                            <span>${formatMoney(g.target)} (${pct}%)</span>
                        </div>
                        <div class="progress-track">
                            <div class="progress-fill bg-gradient-to-r from-cyan-500 to-indigo-500" style="width: ${pct}%"></div>
                        </div>
                    </div>

                    <div class="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800">
                        <span>Muddat: ${g.deadline || 'Belgilanmagan'}</span>
                        <button onclick="depositGoalPrompt('${g.id}')" class="btn-primary text-xs py-1.5 px-3">
                            <i class="fa-solid fa-plus text-[10px]"></i> Jamg'arish
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    window.depositGoalPrompt = function(goalId) {
        const goal = goals.find(g => g.id === goalId);
        if (!goal) return;

        const amountStr = prompt(`"${goal.name}" maqsadiga qancha pul qo'shmoqchisiz (so'm)?`);
        const amount = parseFloat(amountStr);
        if (!isNaN(amount) && amount > 0) {
            goal.current += amount;
            showToast(`"${goal.name}" ga ${formatMoney(amount)} qo'shildi!`, 'success');
            updateAllViews();
        }
    };

    window.deleteGoal = function(goalId) {
        if (confirm('Ushbu maqsadni o\'chirmoqchimisiz?')) {
            goals = goals.filter(g => g.id !== goalId);
            showToast('Maqsad o\'chirildi', 'info');
            updateAllViews();
        }
    };

    // ------------------------------------------------------------------------
    // 10. RECURRING SUBSCRIPTIONS
    // ------------------------------------------------------------------------
    function renderRecurring() {
        const grid = document.getElementById('recurring-grid');
        const dashUpcoming = document.getElementById('dashboard-upcoming-bills');

        if (grid) {
            if (recurring.length === 0) {
                grid.innerHTML = `<div class="col-span-full py-12 text-center text-slate-500 glass-panel">Hozircha obunalar mavjud emas.</div>`;
            } else {
                grid.innerHTML = recurring.map(r => `
                    <div class="glass-panel p-5 space-y-3 card-hover-lift">
                        <div class="flex items-center justify-between">
                            <h4 class="font-bold text-sm text-slate-200">${escapeHtml(r.name)}</h4>
                            <span class="badge badge-info uppercase text-[10px]">${r.period}</span>
                        </div>
                        <div class="text-lg font-black text-rose-400">-${formatMoney(r.amount)}</div>
                        <div class="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800">
                            <span>To'lov kuni: <b class="text-slate-200">${r.nextDate}</b></span>
                            <button onclick="payRecurringInstant('${r.id}')" class="btn-primary text-xs py-1 px-2.5">
                                <i class="fa-solid fa-check text-[10px]"></i> To'lash
                            </button>
                        </div>
                    </div>
                `).join('');
            }
        }

        if (dashUpcoming) {
            if (recurring.length === 0) {
                dashUpcoming.innerHTML = `<p class="text-xs text-slate-500">Rejalashtirilgan to'lovlar yo'q.</p>`;
            } else {
                dashUpcoming.innerHTML = recurring.slice(0, 3).map(r => `
                    <div class="flex items-center justify-between p-2.5 bg-slate-900/60 rounded-xl border border-slate-800 text-xs">
                        <div>
                            <p class="font-bold text-slate-200">${escapeHtml(r.name)}</p>
                            <p class="text-[10px] text-slate-500 mt-0.5">${r.nextDate}</p>
                        </div>
                        <span class="font-bold text-rose-400">-${formatMoney(r.amount)}</span>
                    </div>
                `).join('');
            }
        }
    }

    window.payRecurringInstant = function(recId) {
        const rec = recurring.find(r => r.id === recId);
        if (!rec) return;

        transactions.push({
            id: Date.now(),
            name: `${rec.name} (Obuna to'lovi)`,
            amount: rec.amount,
            type: 'expense',
            category: rec.category || 'Kommunal',
            walletId: wallets[0] ? wallets[0].id : 'w1',
            date: getTodayDateString(),
            tags: '#obuna'
        });

        // Deduct from primary wallet
        if (wallets[0]) wallets[0].balance -= rec.amount;

        showToast(`"${rec.name}" uchun ${formatMoney(rec.amount)} to'landi!`, 'success');
        updateAllViews();
    };

    // ------------------------------------------------------------------------
    // 11. AI FINANCIAL ADVISOR & PREDICTIONS
    // ------------------------------------------------------------------------
    function renderAIAdvisor() {
        const totalIncome = transactions.filter(t => t.type === 'income').reduce((a, t) => a + t.amount, 0);
        const totalExpense = transactions.filter(t => t.type === 'expense').reduce((a, t) => a + t.amount, 0);

        // AI Health Score Algorithm (0-100)
        let score = 50;
        if (totalIncome > 0) {
            const savingsRatio = (totalIncome - totalExpense) / totalIncome;
            if (savingsRatio >= 0.5) score = 95;
            else if (savingsRatio >= 0.3) score = 85;
            else if (savingsRatio >= 0.1) score = 70;
            else if (savingsRatio >= 0) score = 55;
            else score = 30;
        }

        const scoreEl = document.getElementById('ai-health-score');
        const scoreBadge = document.getElementById('health-score-badge');
        const healthTextEl = document.getElementById('ai-health-text');
        const forecastAmountEl = document.getElementById('ai-forecast-amount');
        const recommendationsList = document.getElementById('ai-recommendations-list');

        if (scoreEl) scoreEl.innerText = score;
        if (scoreBadge) scoreBadge.innerText = `${score}/100`;

        if (healthTextEl) {
            if (score >= 85) {
                healthTextEl.innerText = "A'lo daraja! Sizning daromadingiz xarajatlaringizdan sezilarli darajada ustun va jamg'arma fondingiz mustahkam.";
            } else if (score >= 60) {
                healthTextEl.innerText = "Yaxshi ko'rsatkich. Xarajatlar nazoratda, ammo oziq-ovqat va dam olish xarajatlarini optimallashtirish mumkin.";
            } else {
                healthTextEl.innerText = "Diqqat: Xarajatlar daromadga nisbatan juda yuqori. Zudlik bilan keraksiz to'lovlarni kamaytirish tavsiya etiladi.";
            }
        }

        // Predicted next month expense
        const predictedExpense = Math.round(totalExpense * 1.05 + 150000);
        if (forecastAmountEl) forecastAmountEl.innerText = `~${formatMoney(predictedExpense)}`;

        // Dynamic Recommendations
        if (recommendationsList) {
            recommendationsList.innerHTML = `
                <div class="p-4 bg-slate-900/70 border border-slate-800 rounded-xl flex items-start gap-3">
                    <div class="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg"><i class="fa-solid fa-chart-pie"></i></div>
                    <div>
                        <h4 class="text-xs font-bold text-slate-200">50/30/20 Qoidasini Qo'llang</h4>
                        <p class="text-xs text-slate-400 mt-1">Daromadingizning 50% ni asosiy ehtiyojlarga, 30% ni shaxsiy istaklarga va kamida 20% ni jamg'armaga yo'naltiring.</p>
                    </div>
                </div>
                <div class="p-4 bg-slate-900/70 border border-slate-800 rounded-xl flex items-start gap-3">
                    <div class="p-2 bg-indigo-500/10 text-brand-400 rounded-lg"><i class="fa-solid fa-piggy-bank"></i></div>
                    <div>
                        <h4 class="text-xs font-bold text-slate-200">Avtomatik Jamg'arma Omonati</h4>
                        <p class="text-xs text-slate-400 mt-1">Har bir maosh tushganda 10% ini avtomatik ravishda 22% stavkali depozit hamyoningizga o'tkazishni yo'lga qo'ying.</p>
                    </div>
                </div>
                <div class="p-4 bg-slate-900/70 border border-slate-800 rounded-xl flex items-start gap-3">
                    <div class="p-2 bg-amber-500/10 text-amber-400 rounded-lg"><i class="fa-solid fa-triangle-exclamation"></i></div>
                    <div>
                        <h4 class="text-xs font-bold text-slate-200">Mikro-xarajatlar Nazorati</h4>
                        <p class="text-xs text-slate-400 mt-1">Kunlik qahva, taksi va mayda xaridlar oyiga o'rtacha 500,000 so'mdan ortiq summani tashkil etmoqda.</p>
                    </div>
                </div>
            `;
        }
    }

    window.refreshAIInsights = function() {
        showToast('AI Tahlilchi yangi ma\'lumotlar asosida hisob-kitob qildi!', 'info');
        renderAIAdvisor();
    };

    // ------------------------------------------------------------------------
    // 12. ADVANCED ANALYTICS TABLE
    // ------------------------------------------------------------------------
    function renderAnalytics() {
        const table = document.getElementById('analytics-categories-table');
        if (!table) return;

        const categoryStats = {};
        let grandTotal = 0;

        transactions.forEach(t => {
            if (!categoryStats[t.category]) {
                categoryStats[t.category] = { count: 0, amount: 0, type: t.type };
            }
            categoryStats[t.category].count += 1;
            categoryStats[t.category].amount += t.amount;
            grandTotal += t.amount;
        });

        const sorted = Object.entries(categoryStats).sort((a, b) => b[1].amount - a[1].amount);

        table.innerHTML = sorted.map(([cat, stat]) => {
            const pct = grandTotal > 0 ? ((stat.amount / grandTotal) * 100).toFixed(1) : 0;
            const isIncome = stat.type === 'income';
            return `
                <tr class="hover:bg-slate-800/50">
                    <td class="py-3 px-3 font-semibold text-slate-200">${escapeHtml(categoryLabels[cat] || cat)}</td>
                    <td class="py-3 px-3">
                        <span class="badge ${isIncome ? 'badge-income' : 'badge-expense'}">${isIncome ? 'Kirim' : 'Chiqim'}</span>
                    </td>
                    <td class="py-3 px-3 text-slate-400">${stat.count} ta</td>
                    <td class="py-3 px-3 font-bold ${isIncome ? 'text-emerald-400' : 'text-rose-400'}">${formatMoney(stat.amount)}</td>
                    <td class="py-3 px-3 font-mono text-slate-300">${pct}%</td>
                </tr>
            `;
        }).join('');
    }

    // ------------------------------------------------------------------------
    // 13. NOTIFICATIONS SYSTEM
    // ------------------------------------------------------------------------
    function renderNotifications() {
        const badge = document.getElementById('notif-badge');
        const list = document.getElementById('notif-list');
        if (!badge || !list) return;

        badge.innerText = notifications.length;
        badge.classList.toggle('hidden', notifications.length === 0);

        if (notifications.length === 0) {
            list.innerHTML = `<p class="text-xs text-slate-500 text-center py-4">Xabarnomalar mavjud emas.</p>`;
            return;
        }

        list.innerHTML = notifications.map(n => `
            <div class="p-2.5 bg-slate-900/60 rounded-xl border border-slate-800 text-xs">
                <p class="font-bold text-slate-200">${escapeHtml(n.title)}</p>
                <p class="text-slate-400 text-[11px] mt-0.5">${escapeHtml(n.message)}</p>
                <span class="text-[10px] text-slate-500 mt-1 block">${n.date}</span>
            </div>
        `).join('');
    }

    window.clearNotifications = function() {
        notifications = [];
        renderNotifications();
        showToast('Xabarnomalar tozalandi', 'info');
    };

    // ------------------------------------------------------------------------
    // 14. MODALS & POPUPS SYSTEM
    // ------------------------------------------------------------------------
    window.openModal = function(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('open');
            populateCategorySelects();
            populateWalletSelects();
            initDefaultDateInputs();
        }
    };

    window.closeModal = function(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) modal.classList.remove('open');
    };

    // Close on backdrop click
    document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
        backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) backdrop.classList.remove('open');
        });
    });

    // Populate category dropdowns
    function populateCategorySelects() {
        const txType = document.getElementById('tx-type');
        const txCategory = document.getElementById('tx-category');
        const modalType = document.getElementById('modal-tx-type');
        const modalCategory = document.getElementById('modal-tx-category');

        if (txType && txCategory) {
            const cats = txType.value === 'income' ? incomeCategories : expenseCategories;
            txCategory.innerHTML = cats.map(c => `<option value="${c.value}">${c.label}</option>`).join('');
        }

        if (modalType && modalCategory) {
            const cats = modalType.value === 'income' ? incomeCategories : expenseCategories;
            modalCategory.innerHTML = cats.map(c => `<option value="${c.value}">${c.label}</option>`).join('');
        }
    }

    function populateWalletSelects() {
        const selects = [
            document.getElementById('tx-wallet'),
            document.getElementById('modal-tx-wallet'),
            document.getElementById('transfer-from'),
            document.getElementById('transfer-to'),
            document.getElementById('filter-wallet-select')
        ];

        selects.forEach(sel => {
            if (!sel) return;
            const isFilter = sel.id === 'filter-wallet-select';
            let options = isFilter ? `<option value="all">Barcha Hamyonlar</option>` : '';
            options += wallets.map(w => `<option value="${w.id}">${w.name} (${formatMoney(w.balance)})</option>`).join('');
            sel.innerHTML = options;
        });

        // Set default different to/from
        const fromSel = document.getElementById('transfer-from');
        const toSel = document.getElementById('transfer-to');
        if (fromSel && toSel && wallets.length > 1) {
            fromSel.selectedIndex = 0;
            toSel.selectedIndex = 1;
        }
    }

    // ------------------------------------------------------------------------
    // 15. FORM SUBMISSIONS
    // ------------------------------------------------------------------------
    // 1. Dashboard Form
    const txForm = document.getElementById('transaction-form');
    if (txForm) {
        txForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('tx-name').value.trim();
            const amount = parseFloat(document.getElementById('tx-amount').value);
            const type = document.getElementById('tx-type').value;
            const category = document.getElementById('tx-category').value;
            const walletId = document.getElementById('tx-wallet').value;
            const date = document.getElementById('tx-date').value || getTodayDateString();
            const tags = document.getElementById('tx-tags').value.trim();

            if (!name || isNaN(amount) || amount <= 0) {
                showToast('Iltimos, barcha maydonlarni to\'g\'ri to\'ldiring!', 'error');
                return;
            }

            const targetWallet = wallets.find(w => w.id === walletId) || wallets[0];
            if (type === 'expense' && targetWallet && targetWallet.balance < amount) {
                if (!confirm(`Diqqat! ${targetWallet.name} hamyonida yetarli mablag' yo'q. Baribir davom ettirilsinmi?`)) {
                    return;
                }
            }

            // Update wallet balance
            if (targetWallet) {
                if (type === 'income') targetWallet.balance += amount;
                else targetWallet.balance -= amount;
            }

            transactions.push({
                id: Date.now(),
                name,
                amount,
                type,
                category,
                walletId: targetWallet ? targetWallet.id : 'w1',
                date,
                tags
            });

            showToast('Tranzaksiya muvaffaqiyatli saqlandi!', 'success');
            txForm.reset();
            populateCategorySelects();
            initDefaultDateInputs();
            updateAllViews();
        });
    }

    // 2. Modal Transaction Form
    const modalTxForm = document.getElementById('modal-transaction-form');
    if (modalTxForm) {
        modalTxForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('modal-tx-name').value.trim();
            const amount = parseFloat(document.getElementById('modal-tx-amount').value);
            const type = document.getElementById('modal-tx-type').value;
            const category = document.getElementById('modal-tx-category').value;
            const walletId = document.getElementById('modal-tx-wallet').value;
            const date = document.getElementById('modal-tx-date').value || getTodayDateString();
            const tags = document.getElementById('modal-tx-tags').value.trim();

            if (!name || isNaN(amount) || amount <= 0) return;

            const targetWallet = wallets.find(w => w.id === walletId) || wallets[0];
            if (targetWallet) {
                if (type === 'income') targetWallet.balance += amount;
                else targetWallet.balance -= amount;
            }

            transactions.push({
                id: Date.now(),
                name,
                amount,
                type,
                category,
                walletId: targetWallet ? targetWallet.id : 'w1',
                date,
                tags
            });

            showToast('Amaliyot muvaffaqiyatli bajarildi!', 'success');
            modalTxForm.reset();
            closeModal('modal-transaction');
            updateAllViews();
        });
    }

    // 3. Modal Wallet Form
    const modalWalletForm = document.getElementById('modal-wallet-form');
    if (modalWalletForm) {
        modalWalletForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('wallet-name').value.trim();
            const balance = parseFloat(document.getElementById('wallet-balance').value) || 0;
            const type = document.getElementById('wallet-type').value;
            const color = document.getElementById('wallet-color').value;

            if (!name) return;

            const newWallet = {
                id: 'w_' + Date.now(),
                name,
                balance,
                type,
                color,
                icon: type === 'cash' ? 'fa-money-bill-wave' : (type === 'savings' ? 'fa-piggy-bank' : 'fa-credit-card')
            };

            wallets.push(newWallet);
            showToast(`Yangi "${name}" hamyoni yaratildi!`, 'success');
            modalWalletForm.reset();
            closeModal('modal-wallet');
            updateAllViews();
        });
    }

    // 4. Modal Transfer Form
    const modalTransferForm = document.getElementById('modal-transfer-form');
    if (modalTransferForm) {
        modalTransferForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const fromId = document.getElementById('transfer-from').value;
            const toId = document.getElementById('transfer-to').value;
            const amount = parseFloat(document.getElementById('transfer-amount').value);
            const note = document.getElementById('transfer-note').value.trim();

            if (fromId === toId) {
                showToast('Chiqim va kirim hamyonlari bir xil bo\'lishi mumkin emas!', 'error');
                return;
            }

            const fromW = wallets.find(w => w.id === fromId);
            const toW = wallets.find(w => w.id === toId);

            if (!fromW || !toW || isNaN(amount) || amount <= 0) return;

            if (fromW.balance < amount) {
                if (!confirm(`${fromW.name} balansida yetarli mablag' yo'q. O'tkazilsinmi?`)) return;
            }

            fromW.balance -= amount;
            toW.balance += amount;

            transfers.push({
                id: Date.now(),
                fromId,
                toId,
                amount,
                note,
                date: getTodayDateString()
            });

            showToast(`${formatMoney(amount)} o'tkazma muvaffaqiyatli amalga oshirildi!`, 'success');
            modalTransferForm.reset();
            closeModal('modal-transfer');
            updateAllViews();
        });
    }

    // 5. Modal Goal Form
    const modalGoalForm = document.getElementById('modal-goal-form');
    if (modalGoalForm) {
        modalGoalForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('goal-name').value.trim();
            const target = parseFloat(document.getElementById('goal-target').value);
            const current = parseFloat(document.getElementById('goal-current').value) || 0;
            const deadline = document.getElementById('goal-deadline').value;

            if (!name || isNaN(target) || target <= 0) return;

            goals.push({
                id: 'g_' + Date.now(),
                name,
                target,
                current,
                deadline
            });

            showToast(`Yangi "${name}" maqsadi qo'shildi!`, 'success');
            modalGoalForm.reset();
            closeModal('modal-goal');
            updateAllViews();
        });
    }

    // 6. Modal Recurring Form
    const modalRecurringForm = document.getElementById('modal-recurring-form');
    if (modalRecurringForm) {
        modalRecurringForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('recurring-name').value.trim();
            const amount = parseFloat(document.getElementById('recurring-amount').value);
            const period = document.getElementById('recurring-period').value;
            const nextDate = document.getElementById('recurring-date').value;
            const category = document.getElementById('recurring-category').value;

            if (!name || isNaN(amount) || amount <= 0) return;

            recurring.push({
                id: 'r_' + Date.now(),
                name,
                amount,
                period,
                nextDate,
                category
            });

            showToast(`Yangi "${name}" obunasi ro'yxatga olindi!`, 'success');
            modalRecurringForm.reset();
            closeModal('modal-recurring');
            updateAllViews();
        });
    }

    // ------------------------------------------------------------------------
    // 16. COMMAND PALETTE (CTRL + K)
    // ------------------------------------------------------------------------
    function setupCommandPalette() {
        const palette = document.getElementById('command-palette');
        const cmdInput = document.getElementById('command-input');
        const cmdResults = document.getElementById('command-results');
        const openBtn = document.getElementById('open-command-palette-btn');
        const closeBtn = document.getElementById('command-close-btn');

        const commands = [
            { title: 'Yangi Amaliyot Qo\'shish', icon: 'fa-plus', action: () => openModal('modal-transaction') },
            { title: 'Hamyonlararo O\'tkazma', icon: 'fa-arrow-right-arrow-left', action: () => openModal('modal-transfer') },
            { title: 'Yangi Hamyon Yaratish', icon: 'fa-wallet', action: () => openModal('modal-wallet') },
            { title: 'Yangi Jamg\'arma Maqsadi', icon: 'fa-bullseye', action: () => openModal('modal-goal') },
            { title: 'Yangi Obuna / To\'lov', icon: 'fa-repeat', action: () => openModal('modal-recurring') },
            { title: 'Dashboard Sahifasiga O\'tish', icon: 'fa-chart-pie', action: () => switchMainTab('dashboard') },
            { title: 'Hamyonlar Boshqaruviga O\'tish', icon: 'fa-credit-card', action: () => switchMainTab('wallets') },
            { title: 'Maqsadlar Sahifasiga O\'tish', icon: 'fa-flag-checkered', action: () => switchMainTab('goals') },
            { title: 'Kengaytirilgan Analitikaga O\'tish', icon: 'fa-chart-line', action: () => switchMainTab('analytics') },
            { title: 'AI Moliyaviy Maslahatchiga O\'tish', icon: 'fa-wand-magic-sparkles', action: () => switchMainTab('ai-advisor') },
            { title: 'Doimiy Obunalarga O\'tish', icon: 'fa-calendar-check', action: () => switchMainTab('recurring') },
            { title: 'CSV Formatida Yuklab Olish', icon: 'fa-file-csv', action: () => exportToCSV() },
            { title: 'Hisobotni Chop Etish (Print)', icon: 'fa-print', action: () => window.print() },
            { title: 'Tarixni Tozalash', icon: 'fa-trash', action: () => clearAllTransactionsConfirm() }
        ];

        function renderCmdList(items) {
            if (!cmdResults) return;
            if (items.length === 0) {
                cmdResults.innerHTML = `<p class="text-xs text-slate-500 py-3 text-center">Buyruq topilmadi.</p>`;
                return;
            }
            cmdResults.innerHTML = items.map(cmd => `
                <div class="command-palette-item" onclick="executeCmd(${commands.indexOf(cmd)})">
                    <div class="flex items-center gap-3">
                        <i class="fa-solid ${cmd.icon} text-slate-400 text-xs"></i>
                        <span class="font-medium text-slate-200">${escapeHtml(cmd.title)}</span>
                    </div>
                    <i class="fa-solid fa-chevron-right text-[10px] text-slate-600"></i>
                </div>
            `).join('');
        }

        window.executeCmd = function(idx) {
            if (commands[idx]) {
                palette.classList.remove('open');
                commands[idx].action();
            }
        };

        if (openBtn) {
            openBtn.addEventListener('click', () => {
                palette.classList.add('open');
                if (cmdInput) {
                    cmdInput.value = '';
                    cmdInput.focus();
                }
                renderCmdList(commands);
            });
        }

        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                palette.classList.remove('open');
            });
        }

        if (cmdInput) {
            cmdInput.addEventListener('input', () => {
                const q = cmdInput.value.toLowerCase().trim();
                const filtered = commands.filter(c => c.title.toLowerCase().includes(q));
                renderCmdList(filtered);
            });
        }

        window.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                palette.classList.toggle('open');
                if (palette.classList.contains('open') && cmdInput) {
                    cmdInput.value = '';
                    cmdInput.focus();
                    renderCmdList(commands);
                }
            } else if (e.key === 'Escape') {
                palette.classList.remove('open');
            }
        });

        if (palette) {
            palette.addEventListener('click', (e) => {
                if (e.target === palette) palette.classList.remove('open');
            });
        }
    }

    // ------------------------------------------------------------------------
    // 17. EXPORT / IMPORT ENGINE
    // ------------------------------------------------------------------------
    window.exportToCSV = function() {
        if (transactions.length === 0) {
            showToast('Eksport qilish uchun tranzaksiyalar mavjud emas', 'warning');
            return;
        }

        let csvContent = '\uFEFF'; // UTF-8 BOM
        csvContent += 'ID,Nomi,Summa (so\'m),Turi,Kategoriya,Hamyon,Sana,Teglar\n';

        transactions.forEach(t => {
            const wName = wallets.find(w => w.id === t.walletId)?.name || 'Noma\'lum';
            const catName = categoryLabels[t.category] || t.category;
            const line = [
                t.id,
                `"${(t.name || '').replace(/"/g, '""')}"`,
                t.amount,
                t.type,
                `"${catName.replace(/"/g, '""')}"`,
                `"${wName.replace(/"/g, '""')}"`,
                t.date || '',
                `"${(t.tags || '').replace(/"/g, '""')}"`
            ].join(',');
            csvContent += line + '\n';
        });

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ExpensePro_Tranzaksiyalar_${getTodayDateString()}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast('Tranzaksiyalar CSV faylga yuklab olindi!', 'success');
    };

    // ------------------------------------------------------------------------
    // 18. EVENT LISTENERS & SETUP
    // ------------------------------------------------------------------------
    function setupEventListeners() {
        // Type toggle selects
        const txType = document.getElementById('tx-type');
        if (txType) txType.addEventListener('change', populateCategorySelects);

        const modalType = document.getElementById('modal-tx-type');
        if (modalType) modalType.addEventListener('change', populateCategorySelects);

        // Filters
        const searchInput = document.getElementById('search-input');
        if (searchInput) searchInput.addEventListener('input', filterTransactions);

        const filterSelect = document.getElementById('filter-select');
        if (filterSelect) filterSelect.addEventListener('change', filterTransactions);

        const filterWallet = document.getElementById('filter-wallet-select');
        if (filterWallet) filterWallet.addEventListener('change', filterTransactions);

        // Chart tab filter buttons
        const chartTabAll = document.getElementById('chart-tab-all');
        const chartTabIncome = document.getElementById('chart-tab-income');
        const chartTabExpense = document.getElementById('chart-tab-expense');

        if (chartTabAll) chartTabAll.addEventListener('click', () => setChartFilterMode('all'));
        if (chartTabIncome) chartTabIncome.addEventListener('click', () => setChartFilterMode('income'));
        if (chartTabExpense) chartTabExpense.addEventListener('click', () => setChartFilterMode('expense'));

        // Notification dropdown toggle
        const notifBtn = document.getElementById('notif-btn');
        const notifDropdown = document.getElementById('notif-dropdown');
        if (notifBtn && notifDropdown) {
            notifBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                notifDropdown.classList.toggle('hidden');
            });
            document.addEventListener('click', () => notifDropdown.classList.add('hidden'));
        }

        // Currency Selector
        const currSelect = document.getElementById('currency-select');
        if (currSelect) {
            currSelect.value = settings.currency || 'UZS';
            currSelect.addEventListener('change', () => {
                settings.currency = currSelect.value;
                showToast(`Valyuta ${currSelect.value} ga o'zgartirildi`, 'info');
                updateAllViews();
            });
        }

        // Theme Toggle
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                const current = document.documentElement.classList.contains('dark') ? 'dark' : 'light';
                const next = current === 'dark' ? 'light' : 'dark';
                applyTheme(next);
                settings.theme = next;
                saveState();
                showToast(`Mavzu ${next === 'dark' ? 'Tungi' : 'Kunduzgi'} rejimga o'tkazildi`, 'info');
            });
        }
    }

    function setChartFilterMode(mode) {
        currentChartMode = mode;
        const tabs = [
            { id: 'chart-tab-all', mode: 'all' },
            { id: 'chart-tab-income', mode: 'income' },
            { id: 'chart-tab-expense', mode: 'expense' }
        ];

        tabs.forEach(t => {
            const btn = document.getElementById(t.id);
            if (btn) {
                if (t.mode === mode) {
                    btn.className = 'chart-tab px-2.5 py-1 rounded-lg font-medium transition bg-brand-600 text-white shadow';
                } else {
                    btn.className = 'chart-tab px-2.5 py-1 rounded-lg font-medium transition text-slate-400 hover:text-slate-200';
                }
            }
        });

        renderExpenseChart();
    }

    function applyTheme(theme) {
        const themeIcon = document.getElementById('theme-icon');
        if (theme === 'light') {
            document.documentElement.classList.remove('dark');
            if (themeIcon) themeIcon.className = "fa-solid fa-sun text-sm";
        } else {
            document.documentElement.classList.add('dark');
            if (themeIcon) themeIcon.className = "fa-solid fa-moon text-sm";
        }
    }

    // ------------------------------------------------------------------------
    // 19. TOAST NOTIFICATIONS UTILITY
    // ------------------------------------------------------------------------
    function showToast(message, type = 'info', duration = 3500) {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;

        const iconMap = {
            success: 'fa-circle-check text-emerald-400',
            error: 'fa-circle-xmark text-rose-400',
            warning: 'fa-triangle-exclamation text-amber-400',
            info: 'fa-circle-info text-cyan-400'
        };

        toast.innerHTML = `
            <i class="fa-solid ${iconMap[type] || iconMap.info} text-base mt-0.5"></i>
            <div class="flex-grow text-xs text-slate-200 font-medium leading-snug">${escapeHtml(message)}</div>
            <button onclick="this.parentElement.remove()" class="text-slate-500 hover:text-slate-300 ml-1">
                <i class="fa-solid fa-xmark text-xs"></i>
            </button>
        `;

        container.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'toastSlideOut 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards';
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }

    // ------------------------------------------------------------------------
    // 20. HELPER FUNCTIONS
    // ------------------------------------------------------------------------
    function formatMoney(amountInUZS) {
        const curr = settings.currency || 'UZS';
        const rate = currencyRates[curr] || 1;
        const converted = amountInUZS * rate;

        if (curr === 'USD') {
            return `$${converted.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        } else if (curr === 'EUR') {
            return `€${converted.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        } else {
            return `${Math.round(converted).toLocaleString()} so'm`;
        }
    }

    function getTodayDateString() {
        const d = new Date();
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
    }

    function getRecentDate(daysAgo = 0) {
        const d = new Date();
        d.setDate(d.getDate() - daysAgo);
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
    }

    function initDefaultDateInputs() {
        const today = getTodayDateString();
        const txDate = document.getElementById('tx-date');
        const modalTxDate = document.getElementById('modal-tx-date');
        if (txDate && !txDate.value) txDate.value = today;
        if (modalTxDate && !modalTxDate.value) modalTxDate.value = today;
    }

    function escapeHtml(str) {
        return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }

    // Initialize the entire application
    initApp();
});