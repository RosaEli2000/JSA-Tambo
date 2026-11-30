<script setup>
import { ref, computed } from 'vue'

const busqueda = ref('')
const categoriaActiva = ref('Todos')
const cuponInput = ref('')
const descuento = ref(0)
const mensajeCupon = ref('')
const carrito = ref([])
const boletaGenerada = ref(null)

const productos = ref([
  { id: 1, nombre: 'Inca Kola 500ml', categoria: 'Bebidas', precio: 3.50, stock: 24 },
  { id: 2, nombre: 'Papas Lays Clásicas 160g', categoria: 'Snacks', precio: 6.90, stock: 15 },
  { id: 3, nombre: 'Empanada de Carne Tambo', categoria: 'Comida Rápida', precio: 4.50, stock: 12 },
  { id: 4, nombre: 'Cerveza Pilsen 6 Pack', categoria: 'Bebidas', precio: 24.90, stock: 10 },
  { id: 5, nombre: 'Galletas Oreo Paquete', categoria: 'Snacks', precio: 2.50, stock: 30 },
  { id: 6, nombre: 'Combo Hot Dog + Gaseosa', categoria: 'Comida Rápida', precio: 7.90, stock: 18 }
])

const categorias = ['Todos', 'Bebidas', 'Snacks', 'Comida Rápida']

const productosFiltrados = computed(() => {
  return productos.value.filter(p => {
    const coincideCat = categoriaActiva.value === 'Todos' || p.categoria === categoriaActiva.value
    const coincideTexto = p.nombre.toLowerCase().includes(busqueda.value.toLowerCase())
    return coincideCat && coincideTexto
  })
})

const agregarAlCarrito = (producto) => {
  const existente = carrito.value.find(item => item.id === producto.id)
  if (existente) {
    if (existente.cantidad < producto.stock) existente.cantidad++
  } else {
    carrito.value.push({ ...producto, cantidad: 1 })
  }
}

const quitarDelCarrito = (id) => {
  carrito.value = carrito.value.filter(item => item.id !== id)
}

const aplicarCupon = () => {
  const code = cuponInput.value.trim().toUpperCase()
  if (code === 'TAMBO20') {
    descuento.value = 20
    mensajeCupon.value = 'Cupón TAMBO20 aplicado (-S/ 20.00)'
  } else if (code === 'REACT2026') {
    descuento.value = 25
    mensajeCupon.value = 'Cupón REACT2026 aplicado (-S/ 25.00)'
  } else {
    descuento.value = 0
    mensajeCupon.value = 'Cupón inválido (Prueba TAMBO20 o REACT2026)'
  }
}

const subtotal = computed(() =>
  carrito.value.reduce((acc, item) => acc + item.precio * item.cantidad, 0)
)
const total = computed(() => Math.max(0, subtotal.value - descuento.value))
const igv = computed(() => total.value - total.value / 1.18)

const finalizarVenta = () => {
  if (carrito.value.length === 0) return

  boletaGenerada.value = {
    numero: 'B001-' + String(Math.floor(100000 + Math.random() * 900000)),
    fecha: new Date().toLocaleString('es-PE'),
    items: carrito.value.map(item => ({ ...item })),
    subtotal: subtotal.value,
    descuento: descuento.value,
    igv: igv.value,
    total: total.value
  }

  console.log('Boleta Electrónica (JSON):', JSON.stringify(boletaGenerada.value, null, 2))

  carrito.value = []
  descuento.value = 0
  cuponInput.value = ''
  mensajeCupon.value = ''
}

const imprimirBoleta = () => {
  window.print()
}
</script>

<template>
  <div class="tambo-app">
    <header class="navbar">
      <h1>🏪 TAMBOPOS — Módulo Vue.js 3 (Composition API)</h1>
      <span class="badge">Caja Rápida</span>
    </header>

    <main class="layout">
      <!-- Catálogo -->
      <section class="catalogo">
        <div class="filtros">
          <input
            v-model="busqueda"
            type="text"
            placeholder="Buscar producto (v-model)..."
            class="input-busqueda"
          />
          <div class="tabs">
            <button
              v-for="cat in categorias"
              :key="cat"
              :class="['tab', { activa: categoriaActiva === cat }]"
              @click="categoriaActiva = cat"
            >
              {{ cat }}
            </button>
          </div>
        </div>

        <div class="grid-productos">
          <div v-for="prod in productosFiltrados" :key="prod.id" class="card">
            <span class="cat-tag">{{ prod.categoria }}</span>
            <h3>{{ prod.nombre }}</h3>
            <p class="precio">S/ {{ prod.precio.toFixed(2) }}</p>
            <p class="stock">Stock: {{ prod.stock }} unid.</p>
            <button class="btn-agregar" @click="agregarAlCarrito(prod)">
              + Agregar
            </button>
          </div>
        </div>
      </section>

      <!-- Carrito -->
      <aside class="carrito">
        <h2>🛒 Carrito de Venta</h2>
        <div v-if="carrito.length === 0" class="vacio">
          No hay productos en el carrito.
        </div>
        <ul v-else class="lista-carrito">
          <li v-for="item in carrito" :key="item.id" class="item-carrito">
            <div>
              <strong>{{ item.nombre }}</strong>
              <small>S/ {{ item.precio.toFixed(2) }} x {{ item.cantidad }}</small>
            </div>
            <div>
              <span>S/ {{ (item.precio * item.cantidad).toFixed(2) }}</span>
              <button class="btn-quitar" @click="quitarDelCarrito(item.id)">✕</button>
            </div>
          </li>
        </ul>

        <div class="cupon-box">
          <input v-model="cuponInput" placeholder="Cupón (TAMBO20)" />
          <button @click="aplicarCupon">Aplicar</button>
        </div>
        <p v-if="mensajeCupon" class="msg-cupon">{{ mensajeCupon }}</p>

        <div class="totales">
          <p>Subtotal: <strong>S/ {{ subtotal.toFixed(2) }}</strong></p>
          <p>Descuento: <strong>- S/ {{ descuento.toFixed(2) }}</strong></p>
          <p>IGV (18% incluido): <strong>S/ {{ igv.toFixed(2) }}</strong></p>
          <p class="total-final">Total: S/ {{ total.toFixed(2) }}</p>
        </div>

        <button class="btn-pagar" :disabled="carrito.length === 0" @click="finalizarVenta">
          Emitir Boleta
        </button>
      </aside>
    </main>

    <!-- Modal Boleta Electrónica -->
    <div v-if="boletaGenerada" class="modal-overlay" @click.self="boletaGenerada = null">
      <div class="ticket-boleta">
        <div class="ticket-header">
          <h3>TIENDAS TAMBO S.A.C.</h3>
          <p>RUC: 20601234567</p>
          <p>Av. Javier Prado Este 4200 - Surco, Lima</p>
          <hr />
          <strong>BOLETA DE VENTA ELECTRÓNICA</strong>
          <p class="num-boleta">{{ boletaGenerada.numero }}</p>
          <small>Fecha: {{ boletaGenerada.fecha }}</small>
        </div>

        <table class="ticket-tabla">
          <thead>
            <tr>
              <th>Cant.</th>
              <th>Descripción</th>
              <th class="derecha">Importe</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in boletaGenerada.items" :key="item.id">
              <td>{{ item.cantidad }}</td>
              <td>{{ item.nombre }}</td>
              <td class="derecha">S/ {{ (item.precio * item.cantidad).toFixed(2) }}</td>
            </tr>
          </tbody>
        </table>

        <div class="ticket-totales">
          <p><span>OP. GRAVADA:</span> <span>S/ {{ (boletaGenerada.total - boletaGenerada.igv).toFixed(2) }}</span></p>
          <p v-if="boletaGenerada.descuento > 0"><span>DESCUENTO:</span> <span>- S/ {{ boletaGenerada.descuento.toFixed(2) }}</span></p>
          <p><span>IGV (18%):</span> <span>S/ {{ boletaGenerada.igv.toFixed(2) }}</span></p>
          <p class="ticket-total"><span>IMPORTE TOTAL:</span> <span>S/ {{ boletaGenerada.total.toFixed(2) }}</span></p>
        </div>

        <p class="ticket-footer">¡Gracias por su compra en Tambo!<br />Representación impresa de Boleta Electrónica</p>

        <div class="ticket-acciones">
          <button class="btn-imprimir" @click="imprimirBoleta">🖨️ Imprimir</button>
          <button class="btn-cerrar" @click="boletaGenerada = null">Nueva Venta</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tambo-app { font-family: system-ui, sans-serif; background: #f6f4f8; min-height: 100vh; color: #222; }
.navbar { background: #6c2d82; color: #ffea28; padding: 1rem 2rem; display: flex; justify-content: space-between; align-items: center; }
.navbar h1 { margin: 0; font-size: 1.3rem; }
.badge { background: #ffea28; color: #6c2d82; padding: 0.3rem 0.8rem; border-radius: 999px; font-weight: bold; }
.layout { display: grid; grid-template-columns: 2fr 1fr; gap: 1.5rem; padding: 1.5rem 2rem; }
.filtros { display: flex; gap: 1rem; margin-bottom: 1rem; flex-wrap: wrap; }
.input-busqueda { padding: 0.6rem; border: 2px solid #6c2d82; border-radius: 8px; flex: 1; }
.tabs { display: flex; gap: 0.5rem; }
.tab { padding: 0.5rem 1rem; border: 1px solid #6c2d82; background: white; color: #6c2d82; border-radius: 8px; cursor: pointer; font-weight: 600; }
.tab.activa { background: #6c2d82; color: #ffea28; }
.grid-productos { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 1rem; }
.card { background: white; padding: 1rem; border-radius: 10px; box-shadow: 0 2px 6px rgba(0,0,0,0.08); display: flex; flex-direction: column; justify-content: space-between; }
.cat-tag { font-size: 0.75rem; background: #eee; padding: 0.2rem 0.5rem; border-radius: 4px; width: fit-content; }
.precio { font-size: 1.2rem; font-weight: bold; color: #6c2d82; margin: 0.4rem 0; }
.stock { font-size: 0.85rem; color: #666; margin-bottom: 0.8rem; }
.btn-agregar { background: #6c2d82; color: white; border: none; padding: 0.6rem; border-radius: 6px; cursor: pointer; font-weight: bold; }
.carrito { background: white; padding: 1.2rem; border-radius: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); height: fit-content; }
.lista-carrito { list-style: none; padding: 0; margin: 0 0 1rem; }
.item-carrito { display: flex; justify-content: space-between; align-items: center; padding: 0.6rem 0; border-bottom: 1px solid #eee; }
.item-carrito small { display: block; color: #666; }
.btn-quitar { margin-left: 0.5rem; background: #dc3545; color: white; border: none; border-radius: 4px; cursor: pointer; padding: 0.2rem 0.5rem; }
.cupon-box { display: flex; gap: 0.5rem; margin-top: 1rem; }
.cupon-box input { flex: 1; padding: 0.5rem; border: 1px solid #ccc; border-radius: 6px; }
.cupon-box button { background: #ffea28; color: #6c2d82; border: none; padding: 0.5rem 0.8rem; border-radius: 6px; font-weight: bold; cursor: pointer; }
.msg-cupon { font-size: 0.85rem; color: #6c2d82; font-weight: 600; margin-top: 0.4rem; }
.totales { border-top: 2px solid #eee; margin-top: 1rem; padding-top: 0.8rem; }
.total-final { font-size: 1.3rem; font-weight: bold; color: #6c2d82; }
.btn-pagar { width: 100%; background: #ffea28; color: #6c2d82; border: none; padding: 0.8rem; border-radius: 8px; font-size: 1rem; font-weight: bold; cursor: pointer; margin-top: 0.5rem; }
.btn-pagar:disabled { opacity: 0.5; cursor: not-allowed; }

/* Estilos del Ticket de Boleta */
.modal-overlay { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.55); display: flex; justify-content: center; align-items: center; z-index: 1000; padding: 1rem; }
.ticket-boleta { background: #fffdf7; width: 100%; max-width: 360px; padding: 1.5rem; border-radius: 8px; box-shadow: 0 10px 25px rgba(0,0,0,0.3); font-family: 'Courier New', Courier, monospace; color: #111; border-top: 6px solid #6c2d82; }
.ticket-header { text-align: center; font-size: 0.85rem; }
.ticket-header h3 { margin: 0 0 0.2rem; font-size: 1.05rem; color: #6c2d82; }
.ticket-header p { margin: 0.15rem 0; }
.ticket-header hr { border: none; border-top: 1px dashed #999; margin: 0.7rem 0; }
.num-boleta { font-weight: bold; font-size: 0.95rem; }
.ticket-tabla { width: 100%; border-collapse: collapse; margin: 0.8rem 0; font-size: 0.82rem; border-top: 1px dashed #999; border-bottom: 1px dashed #999; }
.ticket-tabla th, .ticket-tabla td { padding: 0.4rem 0.2rem; text-align: left; }
.ticket-tabla .derecha { text-align: right; }
.ticket-totales { font-size: 0.85rem; }
.ticket-totales p { display: flex; justify-content: space-between; margin: 0.25rem 0; }
.ticket-total { font-weight: bold; font-size: 1rem; border-top: 1px dashed #999; padding-top: 0.4rem; margin-top: 0.4rem; color: #6c2d82; }
.ticket-footer { text-align: center; font-size: 0.75rem; color: #555; margin: 1rem 0; }
.ticket-acciones { display: flex; gap: 0.5rem; }
.btn-imprimir { flex: 1; background: #ffea28; color: #6c2d82; border: none; padding: 0.6rem; border-radius: 6px; font-weight: bold; cursor: pointer; font-family: system-ui, sans-serif; }
.btn-cerrar { flex: 1; background: #6c2d82; color: white; border: none; padding: 0.6rem; border-radius: 6px; font-weight: bold; cursor: pointer; font-family: system-ui, sans-serif; }
</style>