let produksiData = [
    {
        id: 1,
        date: '11-06-2026',
        product: 'Keripik Pisang Manis',
        bahan: 1230000,
        kerja: 250000,
        ops: 200000,
        output: 500
    }
];

let products = [
    { id: 1, name: 'Keripik Pisang Manis' }
];

const STORAGE_KEYS = {
    produksi: 'siHppProduksiData',
    products: 'siHppProducts'
};

let editItemId = null;

function loadSavedData() {
    try {
        const savedProduksi = localStorage.getItem(STORAGE_KEYS.produksi);
        if (savedProduksi) {
            const parsed = JSON.parse(savedProduksi);
            if (Array.isArray(parsed) && parsed.length) {
                produksiData = parsed;
            }
        }
    } catch (error) {
        console.warn('Gagal memuat data produksi dari localStorage', error);
    }

    try {
        const savedProducts = localStorage.getItem(STORAGE_KEYS.products);
        if (savedProducts) {
            const parsed = JSON.parse(savedProducts);
            if (Array.isArray(parsed) && parsed.length) {
                products = parsed;
            }
        }
    } catch (error) {
        console.warn('Gagal memuat data produk dari localStorage', error);
    }
}

function saveData() {
    try {
        localStorage.setItem(STORAGE_KEYS.produksi, JSON.stringify(produksiData));
        localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
    } catch (error) {
        console.warn('Gagal menyimpan data ke localStorage', error);
    }
}

function formatRupiah(value) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0
    }).format(value);
}

function calcTotal(item) {
    return item.bahan + item.kerja + item.ops;
}

function calcHppWithOverhead(item) {
    // Rumus Baru: HPP = (Bahan + Tenaga Kerja + Alokasi Overhead) / Output
    // Alokasi Overhead = Biaya Operasional × 60% (overhead allocation rate)
    const overheadAllocation = Math.round(item.ops * 0.6);
    const totalWithOverhead = item.bahan + item.kerja + overheadAllocation;
    return Math.round(totalWithOverhead / item.output);
}

function calcHpp(item) {
    // Fungsi lama dipertahankan untuk backward compatibility
    return calcHppWithOverhead(item);
}

function renderStats() {
    const totalOutput = produksiData.reduce((sum, item) => sum + item.output, 0);
    const totalCost = produksiData.reduce((sum, item) => sum + calcTotal(item), 0);
    const profitEstimate = Math.max(0, Math.round(totalCost * 0.35));

    // Hitung dengan rumus baru (Standard Costing dengan Overhead Allocation 60%)
    const totalOverheadAllocation = produksiData.reduce((sum, item) => {
        return sum + Math.round(item.ops * 0.6);
    }, 0);
    const totalDirectCost = produksiData.reduce((sum, item) => {
        return sum + (item.bahan + item.kerja);
    }, 0);
    const totalWithNewFormula = totalDirectCost + totalOverheadAllocation;
    const averageHpp = totalOutput ? Math.round(totalWithNewFormula / totalOutput) : 0;

    document.getElementById('totalProductionValue').textContent = `${totalOutput} Bungkus`;
    document.getElementById('totalCostValue').textContent = formatRupiah(totalCost);
    document.getElementById('unitHppValue').textContent = formatRupiah(averageHpp);
    document.getElementById('profitValue').textContent = formatRupiah(profitEstimate);
    document.getElementById('formulaCalc').textContent = `(Rp${new Intl.NumberFormat('id-ID').format(totalDirectCost)} + Rp${new Intl.NumberFormat('id-ID').format(totalOverheadAllocation)}) ÷ ${totalOutput || 1}`;
    document.getElementById('formulaResult').textContent = `${formatRupiah(averageHpp)}/Bungkus`;
    // Fill laporan section if present
    const lpTotalElem = document.getElementById('laporanTotalProduction');
    if (lpTotalElem) lpTotalElem.textContent = `${totalOutput} Bungkus`;
    const lpCostElem = document.getElementById('laporanTotalCost');
    if (lpCostElem) lpCostElem.textContent = formatRupiah(totalCost);
    const lpHppElem = document.getElementById('laporanUnitHpp');
    if (lpHppElem) lpHppElem.textContent = formatRupiah(averageHpp);
    const lpProfitElem = document.getElementById('laporanProfitValue');
    if (lpProfitElem) lpProfitElem.textContent = formatRupiah(profitEstimate);
    const lpCostRow = document.getElementById('laporanTotalCostRow');
    if (lpCostRow) lpCostRow.textContent = formatRupiah(totalCost);
    const lpOutputRow = document.getElementById('laporanTotalOutputRow');
    if (lpOutputRow) lpOutputRow.textContent = totalOutput;
    const lpHppRow = document.getElementById('laporanHppRow');
    if (lpHppRow) lpHppRow.textContent = formatRupiah(averageHpp);
    const totalOverheadAllocationLap = produksiData.reduce((sum, item) => {
        return sum + Math.round(item.ops * 0.6);
    }, 0);
    const totalDirectCostLap = produksiData.reduce((sum, item) => {
        return sum + (item.bahan + item.kerja);
    }, 0);
    const lpFormulaCalc = document.getElementById('laporanFormulaCalc');
    if (lpFormulaCalc) lpFormulaCalc.textContent = `(Rp${new Intl.NumberFormat('id-ID').format(totalDirectCostLap)} + Rp${new Intl.NumberFormat('id-ID').format(totalOverheadAllocationLap)}) ÷ ${totalOutput || 1}`;
    const lpFormulaResult = document.getElementById('laporanFormulaResult');
    if (lpFormulaResult) lpFormulaResult.textContent = `${formatRupiah(averageHpp)}/Bungkus`;
    // update dashboard quick HPP if present
    const dashHppQuick = document.getElementById('dashHppQuick');
    if (dashHppQuick) dashHppQuick.textContent = formatRupiah(averageHpp);
}

function renderTable() {
    const tbody = document.querySelector('#productionTable tbody');
    tbody.innerHTML = produksiData.map(item => `
        <tr>
            <td>${item.date}</td>
            <td>${item.product}</td>
            <td>${formatRupiah(item.bahan)}</td>
            <td>${formatRupiah(item.kerja)}</td>
            <td>${formatRupiah(item.ops)}</td>
            <td>${formatRupiah(calcTotal(item))}</td>
            <td>${item.output} Bungkus</td>
            <td><span class="badge bg-success fs-6">${formatRupiah(calcHpp(item))}</span></td>
            <td class="text-end">
                <button type="button" class="btn btn-sm btn-primary me-1 edit-btn" data-id="${item.id}">
                    <i class="fas fa-edit"></i>
                </button>
                <button type="button" class="btn btn-sm btn-danger delete-btn" data-id="${item.id}">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </td>
        </tr>
    `).join('');

    tbody.querySelectorAll('.edit-btn').forEach(button => {
        button.addEventListener('click', () => openModal('edit', Number(button.dataset.id)));
    });

    tbody.querySelectorAll('.delete-btn').forEach(button => {
        button.addEventListener('click', () => deleteProduction(Number(button.dataset.id)));
    });
}

function renderProductList() {
    const container = document.getElementById('productList');
    if (!container) return;
    container.innerHTML = products.map(p => `
        <div class="d-flex justify-content-between align-items-center mb-2">
            <div>${p.name}</div>
            <div>
                <button class="btn btn-sm btn-outline-secondary me-1 product-edit" data-id="${p.id}">Edit</button>
                <button class="btn btn-sm btn-outline-danger product-delete" data-id="${p.id}">Hapus</button>
            </div>
        </div>
    `).join('');

    container.querySelectorAll('.product-delete').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = Number(btn.dataset.id);
            const idx = products.findIndex(x => x.id === id);
            if (idx !== -1 && confirm('Hapus produk ini?')) {
                products.splice(idx, 1);
                saveData();
                renderProductList();
                populateProductSelect();
            }
        });
    });
}

function populateProductSelect() {
    const sel = document.getElementById('productionProductSelect');
    if (!sel) return;
    sel.innerHTML = products.map(p => `<option value="${p.name}">${p.name}</option>`).join('');
}

function setActiveSection(sectionId) {
    document.querySelectorAll('.page-section').forEach(el => el.classList.remove('active'));
    document.getElementById(sectionId).classList.add('active');

    document.querySelectorAll('.sidebar .nav-link').forEach(link => {
        const isActive = link.dataset.section === sectionId;
        link.classList.toggle('active-menu', isActive);
    });
}

function openModal(mode, id = null) {
    editItemId = mode === 'edit' ? id : null;
    const modal = document.getElementById('productionModal');
    document.getElementById('modalTitle').textContent = mode === 'edit' ? 'Edit Produksi' : 'Tambah Produksi Baru';

    const item = produksiData.find(row => row.id === id);
    document.getElementById('productionDate').value = item?.date || '';
    // set product select value if available
    const prodSel = document.getElementById('productionProductSelect');
    if (prodSel) prodSel.value = item?.product || (products[0] && products[0].name) || '';
    document.getElementById('productionBahan').value = item?.bahan || '';
    document.getElementById('productionKerja').value = item?.kerja || '';
    document.getElementById('productionOps').value = item?.ops || '';
    document.getElementById('productionOutput').value = item?.output || '';

    modal.classList.remove('d-none');
}

function closeModal() {
    document.getElementById('productionModal').classList.add('d-none');
}

function saveProduction(event) {
    event.preventDefault();

    const newData = {
        date: document.getElementById('productionDate').value,
        product: (document.getElementById('productionProductSelect')?.value) || document.getElementById('productionProduct')?.value,
        bahan: Number(document.getElementById('productionBahan').value),
        kerja: Number(document.getElementById('productionKerja').value),
        ops: Number(document.getElementById('productionOps').value),
        output: Number(document.getElementById('productionOutput').value)
    };

    if (!newData.date || !newData.product || newData.bahan <= 0 || newData.kerja < 0 || newData.ops < 0 || newData.output <= 0) {
        alert('Silakan isi semua bagian dengan benar.');
        return;
    }

    if (editItemId) {
        const index = produksiData.findIndex(item => item.id === editItemId);
        if (index !== -1) {
            produksiData[index] = { id: editItemId, ...newData };
        }
    } else {
        const nextId = produksiData.reduce((max, item) => Math.max(max, item.id), 0) + 1;
        produksiData.push({ id: nextId, ...newData });
    }

    saveData();
    renderStats();
    renderTable();
    closeModal();
}

function deleteProduction(id) {
    const row = produksiData.find(item => item.id === id);
    if (!row) return;

    const confirmed = confirm(`Hapus data produksi "${row.product}" tanggal ${row.date}?`);
    if (!confirmed) return;

    const index = produksiData.findIndex(item => item.id === id);
    produksiData.splice(index, 1);
    saveData();
    renderStats();
    renderTable();
}

function initNavigation() {
    document.querySelectorAll('.sidebar .nav-link').forEach(link => {
        link.addEventListener('click', event => {
            event.preventDefault();
            setActiveSection(link.dataset.section);
        });
    });
}

function initPage() {
    loadSavedData();
    renderStats();
    renderTable();
    setActiveSection('dashboardSection');
    initNavigation();

    // product UI
    renderProductList();
    populateProductSelect();
    const addProductForm = document.getElementById('addProductForm');
    if (addProductForm) {
        addProductForm.addEventListener('submit', e => {
            e.preventDefault();
            const nameInput = document.getElementById('newProductName');
            const name = nameInput.value.trim();
            if (!name) return;
            const nextId = products.reduce((m, p) => Math.max(m, p.id), 0) + 1;
            products.push({ id: nextId, name });
            nameInput.value = '';
            saveData();
            renderProductList();
            populateProductSelect();
        });
    }

    const openAddProductBtn = document.getElementById('openAddProductBtn');
    if (openAddProductBtn) {
        openAddProductBtn.addEventListener('click', () => {
            // focus new product input in produksisection
            const nameInput = document.getElementById('newProductName');
            if (nameInput) {
                // switch to produksi section
                setActiveSection('produksiSection');
                nameInput.focus();
            } else {
                const name = prompt('Nama produk baru:');
                if (name) {
                    const nextId = products.reduce((m, p) => Math.max(m, p.id), 0) + 1;
                    products.push({ id: nextId, name: name.trim() });
                    saveData();
                    renderProductList();
                    populateProductSelect();
                }
            }
        });
    }

    document.getElementById('addProductionBtn').addEventListener('click', () => openModal('add'));
    const openProductsBtn = document.getElementById('openProductsBtn');
    if (openProductsBtn) openProductsBtn.addEventListener('click', () => setActiveSection('produksiSection'));
    const addProductionSectionButton = document.getElementById('addProductionBtnSection');
    if (addProductionSectionButton) {
        addProductionSectionButton.addEventListener('click', () => openModal('add'));
    }
    document.getElementById('closeModalBtn').addEventListener('click', closeModal);
    const closeModalBtnFooter = document.getElementById('closeModalBtnFooter');
    if (closeModalBtnFooter) {
        closeModalBtnFooter.addEventListener('click', closeModal);
    }
    document.getElementById('productionForm').addEventListener('submit', saveProduction);
    document.getElementById('productionModal').addEventListener('click', event => {
        if (event.target.id === 'productionModal') closeModal();
    });
}

document.addEventListener('DOMContentLoaded', initPage);
