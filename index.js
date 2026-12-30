const express = require('express');
require('dotenv').config(); 
const cors = require('cors');
const path = require('path');
const Clothes = require('./models/ClothesModel');


// BD
const { dbConnection } = require('./DB/config');

// Crear servidor express
const app = express();


// CORS
app.use(cors());

// Lectura del body
app.use( express.json() );
app.use( express.urlencoded({ extended: true }) );

// Frontend estatico
app.use(express.static( path.join(__dirname, 'public') ) );

// Resto de rutas (API)
app.use('/api/auth', require('./routes/auth'));
app.use('/api/clothes', require('./routes/clothes'));
app.use('/api', (req, res) => {
  res.status(404).json({ ok: false, msg: 'Ruta no encontrada' });
});

// SITEMAP DINÁMICO
const siteUrl = ( process.env.SITE_URL || 'https://serendipia.onrender.com' ).replace(/\/+$/, '');

app.get('/sitemap.xml', async (req, res) => {
  try {
    const products = await Clothes.find().select('_id updatedAt category');

    const categories = ['remeras', 'pantalones', 'buzos', 'camperas'];

    const categoryUrls = categories.map(cat => `
      <url>
        <loc>${siteUrl}/categoria/${cat}</loc>
        <changefreq>weekly</changefreq>
        <priority>0.8</priority>
      </url>
    `).join('');

    const productUrls = products.map(prod => {
      const lastmod = prod.updatedAt ? `<lastmod>${prod.updatedAt.toISOString()}</lastmod>` : '';
      return `
        <url>
          <loc>${siteUrl}/producto/${prod._id}</loc>
          ${lastmod}
          <changefreq>weekly</changefreq>
          <priority>0.7</priority>
        </url>
      `;
    }).join('');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
      <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">

        <url>
          <loc>${siteUrl}/</loc>
          <lastmod>${new Date().toISOString()}</lastmod>
          <changefreq>daily</changefreq>
          <priority>1.0</priority>
        </url>

        ${categoryUrls}
        ${productUrls}

      </urlset>
    `;

    res.type('application/xml').send(xml);

  } catch (error) {
    console.error("Error al generar sitemap:", error);
    res.status(500).send("Error generating sitemap");
  }
});



// Fallback a React (SPA)
app.get('/*splat', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'), (error) => {
    if ( error && !res.headersSent ) {
      res.status(404).json({ ok: false, msg: 'Ruta no encontrada' });
    }
  });
});

// Errores no controlados (por ejemplo, un JSON mal formado)
app.use((error, req, res, next) => {
  if ( res.headersSent ) return next(error);

  const status = error.status || 500;
  if ( status >= 500 ) console.error(error);

  res.status(status).json({
    ok: false,
    msg: status >= 500 ? 'Error interno del servidor' : 'La petición no es válida'
  });
});


// Escuchar peticiones una vez conectada la base de datos
const port = process.env.PORT || 4000;

dbConnection()
  .then(() => {
    app.listen(port, () => {
      console.log(`Servidor backend escuchando en http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error(error.message);
    process.exit(1);
  });