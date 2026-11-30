'use client';

import { useState } from 'react';

interface Producto {
  id: number;
  nombre: string;
  categoria: string;
  precio: number;
  stock: number;
}

const CATALOGO_TAMBO: Producto[] = [
  { id: 1, nombre: 'Inca Kola 500ml', categoria: 'Bebidas', precio: 3.50, stock: 24 },
  { id: 2, nombre: 'Papas Lays Clásicas 160g', categoria: 'Snacks', precio: 6.90, stock: 15 },
  { id: 3, nombre: 'Empanada de Carne Tambo', categoria: 'Comida Rápida', precio: 4.50, stock: 12 },
  { id: 4, nombre: 'Cerveza Pilsen 6 Pack', categoria: 'Bebidas', precio: 24.90, stock: 10 },
  { id: 5, nombre: 'Galletas Oreo Paquete', categoria: 'Snacks', precio: 2.50, stock: 30 },
  { id: 6, nombre: 'Combo Hot Dog + Gaseosa', categoria: 'Comida Rápida', precio: 7.90, stock: 18 },
];

export default function TamboNextPage() {
  const [busqueda, setBusqueda] = useState('');
  const [ruc, setRuc] = useState('');
  const [razonSocial, setRazonSocial] = useState('');

  const filtrados = CATALOGO_TAMBO.filter((p) =>
    p.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  const consultarRuc = () => {
    if (ruc === '20601234567' || ruc === '20100070970') {
      setRazonSocial('TIENDAS TAMBO S.A.C. (Contribuyente Activo - SUNAT)');
    } else if (ruc.length === 11) {
      setRazonSocial('EMPRESA REGISTRADA S.A.C. (Validación 11 dígitos OK)');
    } else {
      setRazonSocial('RUC inválido: debe tener 11 dígitos (Ej: 20601234567)');
    }
  };

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', background: '#f6f4f8', minHeight: '100vh', color: '#222' }}>
      <header style={{ background: '#6c2d82', color: '#ffea28', padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0, fontSize: '1.3rem' }}>🏪 TAMBOPOS — Portal Next.js (App Router)</h1>
        <span style={{ background: '#ffea28', color: '#6c2d82', padding: '0.3rem 0.8rem', borderRadius: '999px', fontWeight: 'bold' }}>
          Catálogo &amp; Consulta SUNAT
        </span>
      </header>

      <main style={{ maxWidth: '1000px', margin: '0 auto', padding: '2rem' }}>
        {/* Consulta RUC */}
        <section style={{ background: 'white', padding: '1.2rem', borderRadius: '10px', marginBottom: '1.5rem', boxShadow: '0 2px 6px rgba(0,0,0,0.08)' }}>
          <h2 style={{ marginTop: 0, color: '#6c2d82', fontSize: '1.1rem' }}>🔎 Validación Rápida de RUC (Facturación)</h2>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              type="text"
              maxLength={11}
              value={ruc}
              onChange={(e) => setRuc(e.target.value)}
              placeholder="Ingresa RUC (Ej: 20601234567)"
              style={{ flex: 1, padding: '0.6rem', border: '2px solid #6c2d82', borderRadius: '8px' }}
            />
            <button
              onClick={consultarRuc}
              style={{ background: '#6c2d82', color: '#ffea28', border: 'none', padding: '0.6rem 1.2rem', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}
            >
              Validar RUC
            </button>
          </div>
          {razonSocial && <p style={{ marginTop: '0.6rem', fontWeight: 'bold', color: '#6c2d82' }}>{razonSocial}</p>}
        </section>

        {/* Catálogo */}
        <section>
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Filtrar catálogo en Next.js (useState)..."
            style={{ width: '100%', padding: '0.7rem', border: '2px solid #6c2d82', borderRadius: '8px', marginBottom: '1rem' }}
          />

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1rem' }}>
            {filtrados.map((prod) => (
              <div key={prod.id} style={{ background: 'white', padding: '1rem', borderRadius: '10px', boxShadow: '0 2px 6px rgba(0,0,0,0.08)' }}>
                <span style={{ fontSize: '0.75rem', background: '#eee', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
                  {prod.categoria}
                </span>
                <h3 style={{ margin: '0.5rem 0' }}>{prod.nombre}</h3>
                <p style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#6c2d82', margin: '0.3rem 0' }}>
                  S/ {prod.precio.toFixed(2)}
                </p>
                <p style={{ fontSize: '0.85rem', color: '#666', margin: 0 }}>Disponible: {prod.stock} unid.</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}