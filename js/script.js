// ==================== DATA ====================
const baseRates = {
    standard: { bedroom:20, bathroom:35, kitchen:50, dining:16, livingRoom:26, landing:8, other:8, utility:8, smallToilet:8 },
    deep:     { bedroom:30, bathroom:52, kitchen:75, dining:24, livingRoom:39, landing:12, other:12, utility:12, smallToilet:12 },
    post:     { bedroom:32, bathroom:56, kitchen:80, dining:25, livingRoom:42, landing:13, other:13, utility:13, smallToilet:13 }
};

const roomList = [
    {key:"bedroom", label:"Bedroom", icon:"🛏️"},
    {key:"bathroom", label:"Bathroom", icon:"🚿"},
    {key:"kitchen", label:"Kitchen", icon:"🍳"},
    {key:"dining", label:"Dining", icon:"🍽️"},
    {key:"livingRoom", label:"Living Room", icon:"🛋️"},
    {key:"landing", label:"Landing & Stairs", icon:"🪜"},
    {key:"other", label:"Other (corridor)", icon:"🚪"},
    {key:"utility", label:"Utility", icon:"🛠️"},
    {key:"smallToilet", label:"Small Toilet", icon:"🚽"}
];

const servicesData = [
    {id:1, name:"Fridge", price:18, icon:"🧊"},
    {id:2, name:"Window Frames", price:10, icon:"🪟"},
    {id:3, name:"Oven", price:46, icon:"🔥"},
    {id:4, name:"Grill", price:36, icon:"🍖"},
    {id:5, name:"Kitchen Inside", price:35, icon:"🗄️"},
    {id:6, name:"Windows Inside", price:0, type:"tieredInside", icon:"🪟"},
    {id:7, name:"Windows Outside", price:0, type:"tieredOutside", icon:"🪟"}
];

// ХИМЧИСТКА
const chemicalData = [
    {id:101, name:"Mattress Single (one side)", price:45, icon:"🛏️"},
    {id:102, name:"Mattress Single (both sides)", price:75, icon:"🛏️"},
    {id:103, name:"Mattress Double (one side)", price:55, icon:"🛏️"},
    {id:104, name:"Mattress Double (both sides)", price:90, icon:"🛏️"},
    {id:105, name:"Mattress King (one side)", price:65, icon:"🛏️"},
    {id:106, name:"Mattress King (both sides)", price:105, icon:"🛏️"},
    {id:107, name:"Sofa 2-seater", price:95, icon:"🛋️"},
    {id:108, name:"Sofa 3-seater", price:125, icon:"🛋️"},
    {id:109, name:"Corner Sofa", price:160, icon:"🛋️"},
    {id:110, name:"Armchair", price:55, icon:"🪑"},
    {id:111, name:"Carpet (per m²)", price:8, icon:"🧶"}
];

// STATE
let currentType = 'standard';
let rooms = {bedroom:1, bathroom:1, kitchen:1, dining:0, livingRoom:1, landing:0, other:0, utility:0, smallToilet:0};
let order = {};
let discountPercent = 0;

// CALCULATIONS
function calcBasePrice() {
    const rates = baseRates[currentType];
    let sum = 0;
    Object.keys(rooms).forEach(k => sum += (rooms[k]||0) * (rates[k]||0));
    return Math.round(sum);
}
function calcItemPrice(id, qty) {
    const s = [...servicesData, ...chemicalData].find(x => x.id === id);
    if (!s) return 0;
    if (s.type === 'tieredInside') return qty<=5 ? [0,8,15,22,28,34][qty] : 34+(qty-5)*6;
    if (s.type === 'tieredOutside') return qty<=5 ? [0,11,20,28,36,44][qty] : 44+(qty-5)*8;
    return s.price * qty;
}
function calcSubtotal() {
    let sum = calcBasePrice();
    Object.keys(order).forEach(id => { const q = order[id]; if (q>0) sum += calcItemPrice(+id, q); });
    return sum;
}
function calcFinal() {
    return Math.round(calcSubtotal() * (1 - discountPercent/100));
}

// RENDER
function renderTypes() {
    document.getElementById('type-buttons').innerHTML = `
        <button onclick="selectType('standard')" class="type-btn flex-1 py-4 rounded-3xl font-medium ${currentType==='standard'?'bg-emerald-600 text-white border-emerald-600':'bg-white border'}">Standard</button>
        <button onclick="selectType('deep')" class="type-btn flex-1 py-4 rounded-3xl font-medium ${currentType==='deep'?'bg-emerald-600 text-white border-emerald-600':'bg-white border'}">Deep</button>
        <button onclick="selectType('post')" class="type-btn flex-1 py-4 rounded-3xl font-medium ${currentType==='post'?'bg-emerald-600 text-white border-emerald-600':'bg-white border'}">Post-renovation</button>
    `;
}
function renderRooms() {
    const rates = baseRates[currentType];
    let html = '';
    roomList.forEach(r => {
        const qty = rooms[r.key] || 0;
        html += `<div class="room-card bg-white border border-slate-200 rounded-3xl p-4 text-center">
            <div class="text-4xl mb-2">${r.icon}</div>
            <div class="text-sm font-medium mb-2">${r.label}</div>
            <div class="flex justify-center items-center gap-4">
                <button onclick="changeRoom('${r.key}',-1)" class="w-9 h-9 bg-slate-100 rounded-2xl text-2xl">-</button>
                <span class="text-3xl font-semibold tabular-nums">${qty}</span>
                <button onclick="changeRoom('${r.key}',1)" class="w-9 h-9 bg-slate-100 rounded-2xl text-2xl">+</button>
            </div>
            <div class="text-xs text-slate-500 mt-2">€${rates[r.key]||0}</div>
        </div>`;
    });
    document.getElementById('rooms-grid').innerHTML = html;
}
function renderAddons() {
    let html = '';
    servicesData.forEach(s => {
        html += `<div onclick="addService(${s.id})" class="addon-card bg-white border border-slate-200 hover:border-emerald-400 rounded-3xl p-4 text-center cursor-pointer">
            <div class="text-4xl mb-2">${s.icon}</div>
            <div class="text-sm font-medium">${s.name}</div>
            <div class="text-emerald-600 font-semibold mt-3">€${s.price}</div>
        </div>`;
    });
    document.getElementById('addons-grid').innerHTML = html;
}
function renderOrder() {
    const container = document.getElementById('order-list');
    const empty = document.getElementById('empty-state');
    if (Object.keys(order).length === 0) {
        empty.style.display = 'block';
        container.innerHTML = '';
        return;
    }
    empty.style.display = 'none';
    let html = `<div class="bg-emerald-50 rounded-3xl p-4 mb-4 flex justify-between"><span>${currentType.toUpperCase()} • ${Object.values(rooms).reduce((a,b)=>a+b,0)} rooms</span><span>€${calcBasePrice()}</span></div>`;
    Object.keys(order).forEach(id => {
        const qty = order[id];
        const s = [...servicesData, ...chemicalData].find(x => x.id === +id);
        if (!s || qty < 1) return;
        const itemPrice = calcItemPrice(+id, qty);
        html += `<div class="flex justify-between items-center bg-slate-50 rounded-3xl px-4 py-3">
            <div class="flex items-center"><span class="text-3xl mr-3">${s.icon}</span><div><div class="text-sm">${s.name}</div><div class="text-xs text-slate-400">×${qty}</div></div></div>
            <div class="flex items-center gap-3">
                <div class="flex border rounded-3xl"><button onclick="changeQty(${id},-1)" class="px-3">-</button><span class="px-4 font-semibold">${qty}</span><button onclick="changeQty(${id},1)" class="px-3">+</button></div>
                <div class="font-semibold">€${itemPrice}</div>
                <button onclick="removeService(${id})" class="text-red-400 text-3xl">×</button>
            </div>
        </div>`;
    });
    container.innerHTML = html;
}

// ХИМЧИСТКА МОДАЛ
function openChemicalModal() {
    let html = '';
    chemicalData.forEach(item => {
        html += `<div onclick="addChemical(${item.id})" class="addon-card bg-white border border-slate-200 hover:border-emerald-400 rounded-3xl p-5 text-center cursor-pointer">
            <div class="text-4xl mb-2">${item.icon}</div>
            <div class="text-sm font-medium">${item.name}</div>
            <div class="text-emerald-600 font-semibold mt-4">€${item.price}</div>
        </div>`;
    });
    document.getElementById('chemical-grid').innerHTML = html;
    document.getElementById('chemical-modal').classList.remove('hidden');
    document.getElementById('chemical-modal').classList.add('flex');
}
function closeChemicalModal() {
    document.getElementById('chemical-modal').classList.add('hidden');
    document.getElementById('chemical-modal').classList.remove('flex');
}
function addChemical(id) {
    order[id] = (order[id] || 0) + 1;
    closeChemicalModal();
    renderOrder();
    updateTotals();
    if (window.innerWidth < 1024) openCart();
}

// UPDATE
function updateTotals() {
    const total = calcFinal();
    document.getElementById('header-total').textContent = `€${total}`;
    document.getElementById('mobile-cart-total').textContent = `€${total}`;
    document.getElementById('subtotal-display').textContent = `€${calcSubtotal()}`;
    document.getElementById('final-total').textContent = `€${total}`;
    const expl = document.getElementById('discount-explain');
    expl.innerHTML = discountPercent > 0 ? `−€${Math.round(calcSubtotal()*discountPercent/100)} <span class="text-xs">(${discountPercent}%)</span>` : 'no discount';
    renderOrder();
}

function selectType(t){ currentType = t; renderTypes(); renderRooms(); updateTotals(); }
function changeRoom(key, delta){ rooms[key] = Math.max(0, (rooms[key]||0) + delta); renderRooms(); updateTotals(); }
function addService(id){ 
    order[id] = (order[id]||0) + 1; 
    renderOrder(); 
    updateTotals(); 
    if (window.innerWidth < 1024) openCart();
}
function changeQty(id, delta){ 
    if(order[id]){ 
        order[id] += delta; 
        if(order[id]<1) delete order[id]; 
    } 
    renderOrder(); 
    updateTotals(); 
    event.stopPropagation();
}
function removeService(id){ delete order[id]; renderOrder(); updateTotals(); }
function applyDiscount(p){ 
    discountPercent = p; 
    document.getElementById('custom-discount-input').value = ''; 
    // Подсветка активной кнопки
    document.querySelectorAll('.discount-btn').forEach((btn, i) => {
        if ((i===0 && p===0) || (i===1 && p===10) || (i===2 && p===15) || (i===3 && p===40)) {
            btn.classList.add('bg-emerald-600', 'text-white', 'border-emerald-600');
            btn.classList.remove('bg-white', 'bg-amber-100');
        } else {
            btn.classList.remove('bg-emerald-600', 'text-white', 'border-emerald-600');
            btn.classList.add('bg-white');
            if (i===3) btn.classList.add('bg-amber-100');
        }
    });
    updateTotals(); 
}
function applyCustomDiscount(){ 
    discountPercent = Math.min(100, Math.max(0, parseFloat(document.getElementById('custom-discount-input').value)||0)); 
    document.querySelectorAll('.discount-btn').forEach(btn => {
        btn.classList.remove('bg-emerald-600', 'text-white', 'border-emerald-600');
        btn.classList.add('bg-white');
        if (btn.textContent === '40%') btn.classList.add('bg-amber-100');
    });
    updateTotals(); 
}
function resetOrder(){ order = {}; renderOrder(); updateTotals(); }
function resetAll(){ 
    if(confirm('Reset everything?')){ 
        currentType='standard'; 
        rooms={bedroom:1,bathroom:1,kitchen:1,dining:0,livingRoom:1,landing:0,other:0,utility:0,smallToilet:0}; 
        order={}; 
        discountPercent=0; 
        document.getElementById('custom-discount-input').value=''; 
        renderTypes(); 
        renderRooms(); 
        renderAddons(); 
        renderOrder(); 
        updateTotals(); 
        if (window.innerWidth < 1024) closeCart();
    } 
}
function copyToClipboard(){ 
    const t=calcFinal(); 
    navigator.clipboard.writeText(`Total: €${t}\nDiscount: ${discountPercent}%`).then(()=>{ 
        const el=document.getElementById('header-total'); 
        const old=el.textContent; 
        el.textContent='✅ COPIED'; 
        setTimeout(()=>el.textContent=old,1400); 
    }); 
}

// ==================== MOBILE CART SLIDER ====================
let isCartOpen = false;
let isDragging = false;
let startY = 0;
let currentY = 0;
const orderPanel = document.getElementById('order-panel');

function openCart() {
    if (window.innerWidth >= 1024) return;
    orderPanel.style.transform = 'translateY(0)';
    isCartOpen = true;
}

function closeCart() {
    if (window.innerWidth >= 1024) return;
    orderPanel.style.transform = 'translateY(calc(100% - 80px))';
    isCartOpen = false;
}

// Переключатель по тапу на ручку или заголовок
orderPanel.addEventListener('click', (e) => {
    if (window.innerWidth >= 1024) return;
    
    const isHandle = e.target.closest('.w-12.h-1\\.5');
    const isHeader = e.target.closest('.px-4.lg\\:px-6.py-3');
    
    if (isHandle || isHeader) {
        if (!isCartOpen) {
            openCart();
        } else {
            closeCart();
        }
    }
});

// Свайпы
orderPanel.addEventListener('touchstart', (e) => {
    if (window.innerWidth >= 1024) return;
    startY = e.touches[0].clientY;
    isDragging = true;
});

orderPanel.addEventListener('touchmove', (e) => {
    if (window.innerWidth >= 1024 || !isDragging) return;
    
    currentY = e.touches[0].clientY;
    const deltaY = currentY - startY;
    
    if (deltaY > 0) {
        e.preventDefault();
        orderPanel.style.transition = 'none';
        orderPanel.style.transform = `translateY(${deltaY}px)`;
    }
});

orderPanel.addEventListener('touchend', (e) => {
    if (window.innerWidth >= 1024 || !isDragging) return;
    isDragging = false;
    
    const deltaY = currentY - startY;
    orderPanel.style.transition = 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
    
    if (deltaY > 100) {
        closeCart();
    } else {
        if (isCartOpen) {
            openCart();
        } else {
            closeCart();
        }
    }
    
    startY = 0;
    currentY = 0;
});

// INIT
function init() {
    renderTypes();
    renderRooms();
    renderAddons();
    renderOrder();
    updateTotals();
    
    if (window.innerWidth < 1024) {
        closeCart();
    }
    
    // Подсветка 0% по умолчанию
    document.querySelectorAll('.discount-btn')[0].classList.add('bg-emerald-600', 'text-white', 'border-emerald-600');
    document.querySelectorAll('.discount-btn')[0].classList.remove('bg-white');
}

window.onload = init;