const pool = require('../config/db');


const crearCategoria = async (req, res) => {
  try {
    const { nombre, descripcion } = req.body;
    if (!nombre) return res.status(400).json({ mensaje: 'El campo nombre es obligatorio' });

    const [result] = await pool.query(
      'INSERT INTO categorias (nombre, descripcion) VALUES (?, ?)',
      [nombre, descripcion]
    );

    res.status(201).json({ mensaje: 'Categoría creada', id: result.insertId, nombre, descripcion });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al crear categoría', error: error.message });
  }
};


const obtenerCategorias = async (req, res) => {
  try {
    const [categorias] = await pool.query('SELECT * FROM categorias');
    res.status(200).json(categorias);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener categorías', error: error.message });
  }
};


const obtenerCategoriaPorId = async (req, res) => {
  try {
    const { id } = req.params;
    const [categorias] = await pool.query('SELECT * FROM categorias WHERE id = ?', [id]);
    if (categorias.length === 0) return res.status(404).json({ mensaje: 'Categoría no encontrada' });

    const [productos] = await pool.query('SELECT * FROM productos WHERE categoria_id = ?', [id]);
    res.status(200).json({ categoria: categorias[0], productos });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener categoría', error: error.message });
  }
};

// PATCH /categorias/:id
const actualizarCategoria = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, descripcion } = req.body;

    const [categorias] = await pool.query('SELECT * FROM categorias WHERE id = ?', [id]);
    if (categorias.length === 0) return res.status(404).json({ mensaje: 'Categoría no encontrada' });

    await pool.query(
      'UPDATE categorias SET nombre = ?, descripcion = ?, updatedAt = NOW() WHERE id = ?',
      [nombre, descripcion, id]
    );

    res.status(200).json({ mensaje: 'Categoría actualizada', id: Number(id), nombre, descripcion });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al actualizar categoría', error: error.message });
  }
};

// DELETE /categorias/:id
const eliminarCategoria = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { id } = req.params;
    const [categorias] = await connection.query('SELECT * FROM categorias WHERE id = ?', [id]);
    if (categorias.length === 0) return res.status(404).json({ mensaje: 'Categoría no encontrada' });

    await connection.beginTransaction();
    await connection.query('DELETE FROM productos WHERE categoria_id = ?', [id]);
    await connection.query('DELETE FROM categorias WHERE id = ?', [id]);
    await connection.commit();

    res.status(200).json({ mensaje: `Categoría con ID ${id} eliminada junto a sus productos` });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ mensaje: 'Error al eliminar categoría', error: error.message });
  } finally {
    connection.release();
  }
};

module.exports = { crearCategoria, obtenerCategorias, obtenerCategoriaPorId, actualizarCategoria, eliminarCategoria };