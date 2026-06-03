const express = require('express');
const app = express();
const categoriasRoutes = require('./routes/categorias.routes');

app.use(express.json());
app.use('/api', categoriasRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});