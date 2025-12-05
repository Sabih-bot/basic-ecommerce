
const PRODUCTS_URL = 'assets/data/products.json';

/* Utility */
function readJSON(path, cb){
  $.getJSON(path, cb);
}

/* Cart management in localStorage */
function getCart(){ return JSON.parse(localStorage.getItem('lux_cart')||'[]'); }
function setCart(c){ localStorage.setItem('lux_cart', JSON.stringify(c)); updateCartCount(); }
function updateCartCount(){ $('#cart-count').text(getCart().length); }

/* Render featured products (6) */
function renderFeatured(products){
  const container = $('#featured-products').empty();
  products.slice(0,6).forEach(p=>{
    container.append(`
      <div class="col-md-4 mb-3">
        <div class="card product-card h-100">
          <img src="${p.image}" class="card-img-top hero-small" alt="${p.name}">
          <div class="card-body">
            <h5 class="card-title">${p.name}</h5>
            <p class="card-text">${p.brand} • ${p.size}</p>
            <div class="d-flex justify-content-between align-items-center">
              <strong>$${p.price.toFixed(2)}</strong>
              <a href="product.html?id=${p.id}" class="btn btn-sm btn-outline-primary">View</a>
            </div>
          </div>
        </div>
      </div>
    `);
  });
}

/* Render product grid */
function renderGrid(products, page=1, per=12){
  const grid = $('#product-grid').empty();
  const start=(page-1)*per;
  const slice = products.slice(start, start+per);
  slice.forEach(p=>{
    grid.append(`
      <div class="col-md-3 mb-4">
        <div class="card h-100">
          <img src="${p.image}" class="card-img-top hero-small" alt="${p.name}">
          <div class="card-body d-flex flex-column">
            <h6 class="card-title">${p.name}</h6>
            <p class="mb-2 small">${p.brand} • ${p.size}</p>
            <div class="mt-auto d-flex justify-content-between align-items-center">
              <strong>$${p.price.toFixed(2)}</strong>
              <div>
                <button class="btn btn-sm btn-success add-to-cart" data-id="${p.id}">Buy</button>
                <a href="product.html?id=${p.id}" class="btn btn-sm btn-outline-primary">Details</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    `);
  });
  // pagination
  const pages = Math.ceil(products.length/per);
  const pag = $('#pagination').empty();
  if(pages>1){
    let html='<ul class="pagination">';
    for(let i=1;i<=pages;i++){
      html+=`<li class="page-item ${i===page?'active':''}"><a class="page-link" href="#" data-page="${i}">${i}</a></li>`;
    }
    html+='</ul>';
    pag.append(html);
  }
}

/* Single product detail */
function renderProductDetail(product){
  const container = $('#product-detail').empty();
  container.append(`
    <div class="col-md-6">
      <img src="${product.image}" class="img-fluid rounded" alt="${product.name}">
    </div>
    <div class="col-md-6">
      <h3>${product.name}</h3>
      <p class="text-muted">${product.brand} • ${product.size}</p>
      <h4>$${product.price.toFixed(2)}</h4>
      <p>${product.description}</p>
      <button class="btn btn-primary btn-lg add-to-cart" data-id="${product.id}">Add to Cart</button>
    </div>
  `);
}

/* Cart UI */
function renderCart(){
  const cart = getCart();
  const container = $('#cart-items').empty();
  if(cart.length===0){ container.append('<div class="alert alert-info">Cart is empty.</div>'); $('#checkout-btn').attr('disabled',true); $('#cart-total').text('0.00'); return; }
  $('#checkout-btn').attr('disabled',false);
  let total=0;
  cart.forEach(item=>{
    total += item.price * item.qty;
    container.append(`
      <div class="card mb-2 p-2">
        <div class="d-flex align-items-center">
          <img src="${item.image}" style="width:80px;height:80px;object-fit:cover" class="me-3 rounded">
          <div class="flex-grow-1">
            <div><strong>${item.name}</strong></div>
            <div class="text-muted small">${item.brand}</div>
            <div class="mt-2">
              <button class="btn btn-sm btn-secondary qty-decrease" data-id="${item.id}">-</button>
              <span class="mx-2">${item.qty}</span>
              <button class="btn btn-sm btn-secondary qty-increase" data-id="${item.id}">+</button>
              <button class="btn btn-sm btn-danger float-end remove-item" data-id="${item.id}">Remove</button>
            </div>
          </div>
          <div><strong>$${(item.price*item.qty).toFixed(2)}</strong></div>
        </div>
      </div>
    `);
  });
  $('#cart-total').text(total.toFixed(2));
}

/* Add item to cart */
function addToCartById(id, products){
  const p = products.find(x=>x.id==id);
  if(!p) return;
  const cart = getCart();
  const existing = cart.find(x=>x.id==id);
  if(existing){ existing.qty += 1; }
  else{ cart.push({id:p.id, name:p.name, brand:p.brand, price:p.price, image:p.image, qty:1}); }
  setCart(cart);
  alert('Added to cart');
}

/* Checkout summary */
function renderCheckoutSummary(){
  const cart = getCart();
  const container = $('#checkout-summary').empty();
  let total = 0;
  if(cart.length===0){ container.append('<p>No items</p>'); $('#checkout-total').text('0.00'); return;}
  cart.forEach(i=>{
    total += i.qty * i.price;
    container.append(`<div class="d-flex justify-content-between"><div>${i.name} x ${i.qty}</div><div>$${(i.price*i.qty).toFixed(2)}</div></div>`);
  });
  $('#checkout-total').text(total.toFixed(2));
}

/* On document ready - wire up pages */
$(function(){
  updateCartCount();
  // load products
  readJSON(PRODUCTS_URL, function(products){
    // for index
    if($('#featured-products').length) renderFeatured(products);
    // products page
    if($('#product-grid').length){
      let filtered = products;
      const loadPage=(page=1)=> renderGrid(filtered, page);
      loadPage(1);
      $('#filter').on('change', function(){
        const f = $(this).val();
        filtered = (f==='all')? products : products.filter(p=>p.category===f);
        loadPage(1);
      });
      $('#search').on('input', function(){
        const q = $(this).val().toLowerCase();
        filtered = products.filter(p=> p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q));
        loadPage(1);
      });
      $('#pagination').on('click','a.page-link', function(e){
        e.preventDefault();
        const page = Number($(this).data('page'));
        renderGrid(filtered, page);
      });
    }
    // product detail
    if($('#product-detail').length){
      const params = new URLSearchParams(window.location.search);
      const id = params.get('id')||1;
      const product = products.find(p=>p.id==id);
      if(product) renderProductDetail(product);
      // hook add-to-cart on detail
      $(document).on('click','.add-to-cart', function(){
        addToCartById($(this).data('id'), products);
      });
    }
    // general add-to-cart from grid
    $(document).on('click','.add-to-cart', function(){
      addToCartById($(this).data('id'), products);
      renderCart();
    });
    // cart qty change and remove
    if($('#cart-items').length){
      renderCart();
      $('#cart-items').on('click','.qty-increase', function(){
        const id = $(this).data('id');
        const cart = getCart(); const it = cart.find(x=>x.id==id); if(it){ it.qty+=1; setCart(cart); renderCart(); }
      });
      $('#cart-items').on('click','.qty-decrease', function(){
        const id = $(this).data('id');
        const cart = getCart(); const it = cart.find(x=>x.id==id); if(it){ it.qty = Math.max(1,it.qty-1); setCart(cart); renderCart(); }
      });
      $('#cart-items').on('click','.remove-item', function(){
        const id = $(this).data('id');
        let cart = getCart(); cart = cart.filter(x=>x.id!=id); setCart(cart); renderCart();
      });
    }
    // checkout page
    if($('#checkout-summary').length){ renderCheckoutSummary(); }
  });

  // About page populate
  if($('#about-cards').length){
    const info = [
      {title:'Who We Are', text:'A boutique e-commerce brand focusing on curated products.'},
      {title:'Our Mission', text:'Make shopping delightful and simple.'},
      {title:'Best Sellers', text:'Perfumes, watches, jewelry.'},
      {title:'Company Overview', text:'Small team, big ambitions.'}
    ];
    info.forEach(i=>{
      $('#about-cards').append(`<div class="col-md-3 mb-3"><div class="card p-3 h-100"><h5>${i.title}</h5><p class="small">${i.text}</p></div></div>`);
    });
    for(let j=1;j<=8;j++){
      $('#team-members').append(`<div class="col-md-3 mb-3"><div class="card p-2 text-center"><img src="https://picsum.photos/seed/team${j}/200" class="rounded-circle mx-auto d-block" style="width:80px;height:80px"><h6 class="mt-2">Member ${j}</h6><div class="small text-muted">Role ${j}</div></div></div>`);
    }
  }

  // Contact form submit
  $('#contact-form').on('submit', function(e){
    e.preventDefault();
    alert('Thanks! We received your message (demo).');
    $(this)[0].reset();
  });

  // Track order demo
  $('#track-btn').on('click', function(){
    const id = $('#track-id').val().trim();
    if(!id) return $('#track-result').html('<div class="alert alert-warning">Enter ID</div>');
    $('#track-result').html('<div class="alert alert-info">Order '+id+' is being processed (demo).</div>');
  });

  // Checkout submit
  $('#checkout-form').on('submit', function(e){
    e.preventDefault();
    // simple confirm
    localStorage.removeItem('lux_cart');
    updateCartCount();
    window.location.href = 'success.html';
  });

  // populate checkout summary on load
  if($('#checkout-summary').length) renderCheckoutSummary();
});
