# SmartCatalog PRO — Demo v1.0

Catálogo de belleza tipo aplicación móvil, 100% estático (HTML, CSS y JavaScript). Sin dependencias ni instalación.

## ✨ Funcionalidades
- Pantalla de bienvenida con animación
- Tutorial interactivo (solo la primera vez)
- 5 categorías: Rostro, Ojos, Labios, Brochas, Cuidado Facial
- 28 productos de ejemplo con imágenes generadas (SVG)
- Buscador instantáneo y filtros por categoría
- Carrito lateral con botones + / − y total en tiempo real
- Favoritos
- Etiquetas: Nuevo, Oferta, Más vendido
- Detalle de producto
- Checkout con formulario (nombre, teléfono, dirección, nota)
- Envío del pedido por **WhatsApp**
- Almacenamiento local (carrito y favoritos persisten)
- Diseño responsive

## ▶️ Cómo probarlo
1. **En el navegador:** abre `index.html` con doble clic.
2. **En internet (GitHub Pages):** Settings → Pages → Branch `main` → `/(root)` → Save.

## ⚙️ Configuración
El número de WhatsApp de la tienda se edita en `js/data.js`:

```js
const CONFIG = {
  whatsappNumber: "528119831388", // formato internacional, sin + ni espacios
};
```

## 📂 Estructura
```
smartcatalog-demo/
├── index.html
├── css/styles.css
└── js/
    ├── data.js   (productos y configuración)
    └── app.js    (lógica de la app)
```
