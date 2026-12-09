const PRODUCTOS = [
  {
    id: 'audifonos-pro',
    nombre: 'Audífonos de Estudio Pro',
    precio: 1400,
    promoTipo: 'porcentaje_15',
    promoTexto: '15% de descuento',
    imagen: 'https://blog-api.landr.com/wp-content/uploads/2019/04/25_Best_Headphones_AudioTechnica_ath_m70x.jpg'
  },
  {
    id: 'cable-xlr',
    nombre: 'Cable XLR Balanceado 3m',
    precio: 300,
    promoTipo: 'dos_por_uno',
    promoTexto: 'Promo 2x1',
    imagen: 'https://m.media-amazon.com/images/I/71xAM1hRKTL._AC_.jpg'
  },
  {
    id: 'interfaz-usb',
    nombre: 'Interfaz de Audio USB 2 canales',
    precio: 1850,
    promoTipo: 'ninguna',
    promoTexto: '',
    imagen: 'https://m.media-amazon.com/images/I/61FOzVjYPCL.jpg'
  },
  {
    id: 'soporte-mesa',
    nombre: 'Soporte Articulado de Escritorio',
    precio: 550,
    promoTipo: 'ninguna',
    promoTexto: '',
    imagen: 'https://tse1.mm.bing.net/th/id/OIF.RyErE375ZrvL4InChttps://i5.walmartimages.com/asr/3a5f597e-b6bd-41ff-b2a1-c3ce5a832924.271d7ce8a21f1f76352eca261f0213ea.jpeg?odnHeight=612&odnWidth=612&odnBg=FFFFFFz0xJiQ?r=0&rs=1&pid=ImgDetMain&o=7&rm=3'
  }
];

let carrito = [];

const gridProductos = document.getElementById('grid-productos');
const itemsCarritoEl = document.getElementById('items-carrito');
const subtotalEl = document.getElementById('subtotal-texto');
const descuentoEl = document.getElementById('descuento-texto');
const totalEl = document.getElementById('total-texto');
const contadorEl = document.getElementById('contador-carrito');
const btnConfirmar = document.getElementById('btn-confirmar');
const estadoCompraEl = document.getElementById('estado-compra');

function formatoMXN(valor) {
  return `$${Number(valor).toFixed(2)} MXN`;
}

function renderCatalogo() {
  gridProductos.innerHTML = PRODUCTOS.map((prod) => `
    <article class="card-producto">
      <img
        src="${prod.imagen}"
        alt="${prod.nombre}"
        onerror="this.onerror=null; this.src='https://placehold.co/400x240/ede4fa/4a148c?text=${encodeURIComponent(prod.nombre)}';"
      />
      <div>
        <h4>${prod.nombre}</h4>
        ${prod.promoTexto ? `<span class="etiqueta-promo">${prod.promoTexto}</span>` : ''}
        <p class="precio">${formatoMXN(prod.precio)}</p>
      </div>
      <button class="btn-agregar" data-id="${prod.id}">Agregar al carrito</button>
    </article>
  `).join('');
}

function agregarProducto(id) {
  const prod = PRODUCTOS.find((p) => p.id === id);
  if (!prod) return;

  const existente = carrito.find((item) => item.id === id);
  if (existente) {
    existente.cantidad += 1;
  } else {
    carrito.push({ ...prod, cantidad: 1 });
  }

  estadoCompraEl.textContent = '';
  renderCarrito();
}

function cambiarCantidad(id, delta) {
  const item = carrito.find((i) => i.id === id);
  if (!item) return;

  item.cantidad += delta;
  if (item.cantidad <= 0) {
    carrito = carrito.filter((i) => i.id !== id);
  }
  renderCarrito();
}

function quitarProducto(id) {
  carrito = carrito.filter((i) => i.id !== id);
  renderCarrito();
}

function calcularTotales() {
  let subtotal = 0;
  let descuentoArticulos = 0;

  const itemsDetallados = carrito.map((item) => {
    const bruto = item.precio * item.cantidad;
    subtotal += bruto;

    let descuentoItem = 0;
    if (item.promoTipo === 'porcentaje_15') {
      descuentoItem = bruto * 0.15;
    } else if (item.promoTipo === 'dos_por_uno') {
      const unidadesGratis = Math.floor(item.cantidad / 2);
      descuentoItem = unidadesGratis * item.precio;
    }

    descuentoArticulos += descuentoItem;
    const subtotalConPromo = bruto - descuentoItem;

    return {
      id: item.id,
      nombre: item.nombre,
      cantidad: item.cantidad,
      precioUnitario: item.precio,
      descuentoItem,
      subtotal: subtotalConPromo
    };
  });

  const baseTrasArticulos = subtotal - descuentoArticulos;
  const descuentoMontoMinimo = subtotal >= 2000 ? Math.min(250, baseTrasArticulos) : 0;
  const descuentoTotal = descuentoArticulos + descuentoMontoMinimo;
  const total = Math.max(0, subtotal - descuentoTotal);

  return {
    itemsDetallados,
    subtotal,
    descuentoTotal,
    total
  };
}

function renderCarrito() {
  const totalUnidades = carrito.reduce((acc, i) => acc + i.cantidad, 0);
  contadorEl.textContent = totalUnidades;
  btnConfirmar.disabled = carrito.length === 0;

  if (carrito.length === 0) {
    itemsCarritoEl.innerHTML = '<p>Tu carrito está vacío.</p>';
    subtotalEl.textContent = formatoMXN(0);
    descuentoEl.textContent = `-${formatoMXN(0)}`;
    totalEl.textContent = formatoMXN(0);
    return;
  }

  const calculo = calcularTotales();

  itemsCarritoEl.innerHTML = calculo.itemsDetallados.map((item) => `
    <div class="fila-carrito">
      <div>
        <strong>${item.nombre}</strong>
        <div>
          Neto: ${formatoMXN(item.subtotal)}
          ${item.descuentoItem > 0 ? `(Ahorro: -${formatoMXN(item.descuentoItem)})` : ''}
        </div>
      </div>
      <div class="controles-qty">
        <button class="btn-qty" data-accion="restar" data-id="${item.id}">-</button>
        <span>${item.cantidad}</span>
        <button class="btn-qty" data-accion="sumar" data-id="${item.id}">+</button>
        <button class="btn-quitar" data-accion="quitar" data-id="${item.id}">Quitar</button>
      </div>
    </div>
  `).join('');

  subtotalEl.textContent = formatoMXN(calculo.subtotal);
  descuentoEl.textContent = `-${formatoMXN(calculo.descuentoTotal)}`;
  totalEl.textContent = formatoMXN(calculo.total);
}

gridProductos.addEventListener('click', (e) => {
  const btn = e.target.closest('.btn-agregar');
  if (btn) agregarProducto(btn.dataset.id);
});

itemsCarritoEl.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const { accion, id } = btn.dataset;
  if (accion === 'sumar') cambiarCantidad(id, 1);
  if (accion === 'restar') cambiarCantidad(id, -1);
  if (accion === 'quitar') quitarProducto(id);
});

btnConfirmar.addEventListener('click', async () => {
  if (carrito.length === 0) return;

  const calculo = calcularTotales();
  btnConfirmar.disabled = true;
  estadoCompraEl.textContent = 'Confirmando compra y enviando notificación a Telegram...';

  try {
    const res = await fetch('/api/comprar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: calculo.itemsDetallados,
        subtotal: calculo.subtotal,
        descuentoTotal: calculo.descuentoTotal,
        total: calculo.total
      })
    });

    const data = await res.json();

    if (res.ok && data.compraConfirmada && data.notificacionEnviada) {
      estadoCompraEl.textContent = `Compra confirmada (${data.ventaId}). Notificación enviada a Telegram.`;
      carrito = [];
      renderCarrito();
    } else if (data.compraConfirmada && !data.notificacionEnviada) {
      estadoCompraEl.textContent = `Compra confirmada (${data.ventaId}), pero falló la notificación a Telegram: ${data.error}`;
      btnConfirmar.disabled = false;
    } else {
      estadoCompraEl.textContent = `No se pudo confirmar la compra: ${data.error || 'Error desconocido'}`;
      btnConfirmar.disabled = false;
    }
  } catch (err) {
    estadoCompraEl.textContent = `Error de red al confirmar la compra: ${err.message}`;
    btnConfirmar.disabled = false;
  }
});

renderCatalogo();
renderCarrito();