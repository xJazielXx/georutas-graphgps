require('dotenv').config();
const express      = require('express');
const path         = require('path');
const config       = require('./config');
const { initDb }   = require('./database/db');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(express.json({ limit: '5mb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/graph',      require('./routes/graph'));
app.use('/api/algorithms', require('./routes/algorithms'));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.use(errorHandler);

// Inicializar DB antes de levantar el servidor
initDb().then(() => {
  app.listen(config.port, () => {
    console.log(`🌐 GeoRutas GraphGPS corriendo en http://localhost:${config.port}`);
  });
}).catch(err => {
  console.error('Error iniciando DB:', err);
  process.exit(1);
});

module.exports = app;
