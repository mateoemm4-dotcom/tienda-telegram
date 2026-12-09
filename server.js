import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

async function notificarVenta(venta) {
  const token = process.env.TELEGRAM_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    throw new Error('Faltan TELEGRAM_TOKEN o TELEGRAM_CHAT_ID en el archivo .env');
  }

  const detalleProductos = venta.items
    .map((item) => `• ${item.nombre} — Cantidad: ${item.cantidad} — Subtotal: $${Number(item.subtotal).toFixed(2)} MXN`)
    .join('\n');

  const mensaje = [
    '🛒 Nueva venta registrada (Armonia Studio)',
    detalleProductos,
    `Subtotal: $${Number(venta.subtotal).toFixed(2)} MXN`,
    `Descuentos: -$${Number(venta.descuentoTotal).toFixed(2)} MXN`,
    `Total final: $${Number(venta.total).toFixed(2)} MXN`
  ].join('\n');

  const respuesta = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: mensaje
    })
  });

  const resultado = await respuesta.json();
  if (!respuesta.ok || !resultado.ok) {
    throw new Error(resultado.description || 'Error al enviar mensaje a Telegram');
  }
}

app.post('/api/comprar', async (req, res) => {
  try {
    const { items, subtotal, descuentoTotal, total } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        ok: false,
        compraConfirmada: false,
        notificacionEnviada: false,
        error: 'El carrito está vacío.'
      });
    }

    const venta = {
      id: `VENTA-${Date.now()}`,
      fecha: new Date().toISOString(),
      items,
      subtotal,
      descuentoTotal,
      total
    };

    await notificarVenta(venta);

    return res.json({
      ok: true,
      compraConfirmada: true,
      notificacionEnviada: true,
      ventaId: venta.id
    });
  } catch (error) {
    return res.status(502).json({
      ok: false,
      compraConfirmada: true,
      notificacionEnviada: false,
      error: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor activo en http://localhost:${PORT}`);
});