
// Enhanced frontend JS: cart with quantity controls and auth integration
document.addEventListener('DOMContentLoaded', function(){
  // Product metadata (prices should match displayed values)
  const PRODUCTS = {
    p1: { id:'p1', title:'Pastel - Pintor', price:300.00, img:'images/producto01.png' },
    p2: { id:'p2', title:'Pastel - Gatos', price:300.00, img:'images/producto02.png' },
    p3: { id:'p3', title:'Pastel - Quinceañera', price:1300.00, img:'images/producto03_1.png' },
    p4: { id:'p4', title:'Pastel - Bob Esponja', price:300.00, img:'images/producto04.png' },
    p5: { id:'p5', title:'Pastel Gran Formato', price:4300.00, img:'images/producto05_1.png' }
  };

  const CART_KEY = 'poppy_cart_v1';
  function getCart(){ return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); }
  function saveCart(c){ localStorage.setItem(CART_KEY, JSON.stringify(c)); updateCartCount(); renderCartItems(); }
  function updateCartCount(){ const cart = getCart(); const count = cart.reduce((s,i)=>s+i.qty,0); const el = document.getElementById('cartCount'); if(el) el.textContent = count; }
  function renderCartItems(){
    const cart = getCart();
    const container = document.getElementById('cartItems');
    if(!container) return;
    container.innerHTML = '';
    let total = 0;
    cart.forEach(item => {
      const div = document.createElement('div'); div.className = 'cart-item';
      div.innerHTML = `<img src="${item.img}"><div style="flex:1"><strong>${item.title}</strong><div>Q.${item.price.toFixed(2)} x ${item.qty}</div></div>
      <div style="display:flex;flex-direction:column;gap:6px"><button class="btn small btn-inc" data-id="${item.id}">+</button><button class="btn small btn-dec" data-id="${item.id}">-</button><button class="btn secondary remove" data-id="${item.id}">Quitar</button></div>`;
      container.appendChild(div);
      total += item.price * item.qty;
    });
    const totalEl = document.getElementById('cartTotal');
    if(totalEl) totalEl.textContent = 'Q.' + total.toFixed(2);
  }

  // Add to cart with qty
  function addToCart(productId, qty){
    qty = parseInt(qty) || 1;
    const p = PRODUCTS[productId];
    if(!p) return;
    const cart = getCart();
    const existing = cart.find(i => i.id === productId);
    if(existing){
      existing.qty += qty;
    } else {
      cart.push({ id:p.id, title:p.title, price:p.price, qty: qty, img: p.img });
    }
    saveCart(cart);
  }

  function removeFromCart(productId){
    let cart = getCart();
    cart = cart.filter(i => i.id !== productId);
    saveCart(cart);
  }

  function changeQty(productId, delta){
    const cart = getCart();
    const item = cart.find(i=>i.id===productId);
    if(!item) return;
    item.qty = Math.max(1, item.qty + delta);
    saveCart(cart);
  }

  // Page-level quantity controls (+/-) and add-to-cart button
  document.addEventListener('click', function(e){
    // plus/minus on product card
    if(e.target.matches('.qty-plus')){
      const card = e.target.closest('.product-card');
      if(!card) return;
      const input = card.querySelector('.qty-input');
      input.value = Math.max(1, parseInt(input.value||'1') + 1);
    } else if(e.target.matches('.qty-minus')){
      const card = e.target.closest('.product-card');
      if(!card) return;
      const input = card.querySelector('.qty-input');
      input.value = Math.max(1, parseInt(input.value||'1') - 1);
    } else if(e.target.matches('.add-to-cart')){
      const pid = e.target.dataset.id;
      const card = e.target.closest('.product-card');
      const input = card ? card.querySelector('.qty-input') : null;
      const qty = input ? parseInt(input.value||'1') : 1;
      addToCart(pid, qty);
      alert('Agregado al carrito: ' + qty + ' x ' + (PRODUCTS[pid] ? PRODUCTS[pid].title : pid));
    } else if(e.target.matches('.remove')){
      const id = e.target.dataset.id;
      removeFromCart(id);
    } else if(e.target.matches('.btn-inc')){
      const id = e.target.dataset.id;
      changeQty(id, +1);
    } else if(e.target.matches('.btn-dec')){
      const id = e.target.dataset.id;
      changeQty(id, -1);
    }
  });

  // Cart open/close
  const cartToggle = document.getElementById('cartToggle');
  const cartSidebar = document.getElementById('cartSidebar');
  const closeCart = document.getElementById('closeCart');
  if(cartToggle) cartToggle.addEventListener('click', function(e){ e.preventDefault(); cartSidebar.classList.add('visible'); renderCartItems(); });
  if(closeCart) closeCart.addEventListener('click', ()=> cartSidebar.classList.remove('visible'));

  // Checkout simulated
  const checkoutBtn = document.getElementById('checkoutBtn');
  if(checkoutBtn) checkoutBtn.addEventListener('click', ()=> {
    const cart = getCart();
    if(cart.length === 0){ alert('Carrito vacío'); return; }
    alert('Compra procesada (simulado). Total: ' + (document.getElementById('cartTotal') ? document.getElementById('cartTotal').textContent : 'Q.0.00'));
    localStorage.removeItem(CART_KEY);
    renderCartItems(); updateCartCount();
    cartSidebar.classList.remove('visible');
  });

  // Initialize render
  updateCartCount();
  renderCartItems();

  // --- AUTH stubs: keep existing calls to /api (server handles them) ---
  async function api(path, data){ const resp = await fetch(path, {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(data)}); return resp.json(); }
  async function apiGet(path){ const resp = await fetch(path); return resp.json(); }
  async function refreshUserUI(){ try{ const u = await apiGet('/api/user'); if(u && u.username){ let navUser = document.getElementById('navUser'); if(!navUser){ navUser = document.createElement('div'); navUser.id='navUser'; navUser.style.color='#fff'; navUser.style.fontWeight='700'; navUser.style.marginLeft='12px'; document.querySelector('.header-inner').appendChild(navUser); } navUser.textContent = 'Bienvenido, ' + u.username; document.getElementById('loginModal')?.classList.add('hidden'); } }catch(e){ console.log(e); } }
  refreshUserUI();
});
