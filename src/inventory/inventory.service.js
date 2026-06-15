
const pool = require('../config/db')


// funcion para listar panelas

async function listarPanelaService () {
  const resultadoListarPanela = await pool.query(
    `SELECT id,nombre, tipo, stock_actual, stock_minimo, precio, updated_at,
            CASE WHEN stock_actual <= stock_minimo THEN true ELSE false END AS alerta
     FROM panela
     WHERE is_active = true
     ORDER BY tipo ASC`
  );
  return resultadoListarPanela.rows;
}


async function obtenerPanelaService(id) {
  const { rows } = await pool.query(
    `SELECT id, nombre, tipo, stock_actual, stock_minimo, precio, updated_at
     FROM panela
     WHERE id = $1 AND is_active = true`,
    [id]
  );
  if (!rows[0]) {
    const error = new Error('Producto no encontrado');
    error.status = 404;
    throw error;
  }
  return rows[0];
}

async function crearPanelaService({ nombre, tipo, stock_actual, stock_minimo, precio }) {
  const { rows } = await pool.query(
    `INSERT INTO panela (nombre,tipo, stock_actual, stock_minimo, precio)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [nombre, tipo, stock_actual, stock_minimo, precio]
  );
  return rows[0];
}

async function editarPanelaService(id, datos) {
  // Verificar que existe
  await obtenerPanela(id);

  const campos = [];
  const valores = [];
  let idx = 1;

  // Solo se actualiza los campos que llegan en el body
  if(datos.nombre !== undefined) { campos.push(`nombre = $${idx++}`);         valores.push(datos.nombre); }
  if (datos.tipo !== undefined)         { campos.push(`tipo = $${idx++}`);         valores.push(datos.tipo); }
  if (datos.stock_minimo !== undefined) { campos.push(`stock_minimo = $${idx++}`); valores.push(datos.stock_minimo); }
  if (datos.precio !== undefined)    { campos.push(`precio = $${idx++}`);    valores.push(datos.precio); }

  if (campos.length === 0) {
    const error = new Error('No hay campos para actualizar');
    error.status = 400;
    throw error;
  }

  campos.push(`updated_at = NOW()`);
  valores.push(id);

  const resultadoEditarPanela = await pool.query(
    `UPDATE panela SET ${campos.join(', ')} WHERE id = $${idx} RETURNING *`,
    valores
  );
  return resultadoEditarPanela.rows[0];
}


async function obtenerAlertasService() {
  const consultarAlertas = await pool.query(
    `SELECT id,nombre, tipo, stock_actual, stock_minimo,
            ROUND(stock_minimo - stock_actual, 2) AS faltante
     FROM panela
     WHERE is_active = true AND stock_actual <= stock_minimo
     ORDER BY (stock_minimo - stock_actual) DESC`
  );
  return  consultarAlertas.rows;
}



async function registrarMovimientoService({ panelaId, nombre, tipo, cantidad, observacion, usuarioId }) {
 
  // se hace una conexion para todas las query de esta funcion si falla alguna se puede reversar todas
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // consultar la panela 
    const consultaPanela = await client.query(
      `SELECT id,nombre, tipo, stock_actual, stock_minimo
       FROM panela WHERE id = $1 AND is_active = true FOR UPDATE`,
      [panelaId]
    );

    if (!consultaPanela.rows[0]) {
      const error = new Error('Producto no encontrado');
      error.status = 404;
      throw error;
    }

    const panela = consultaPanela.rows[0];
    const stockAnterior = Number(panela.stock_actual);
    let stockNuevo;

    //verificar el tipo de movimiento si es salida o entrada
    if (tipo === 'salida') {
      if (stockAnterior < cantidad) {
        const error = new Error(
          `Stock insuficiente disponible: ${stockAnterior} unidades`
        );
        error.status = 400;
        throw error;
      }
      stockNuevo = stockAnterior - cantidad;
    } else {
      stockNuevo = stockAnterior + cantidad;
    }

    // Actualizar stock en panela
    await client.query(
      `UPDATE panela SET stock_actual = $1, updated_at = NOW() WHERE id = $2`,
      [stockNuevo, panelaId]
    );

    // Registrar movimiento 
    const insertarMovimiento = await client.query(
      `INSERT INTO movimientos (panela_id, usuario_id, nombre, tipo, cantidad, observacion)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [panelaId, usuarioId, nombre,tipo, cantidad, observacion || null]
    );

    const movimiento =  insertarMovimiento.rows.mov[0]

    // confirma la que todo salo bien y se hace el registro en base de datos
    await client.query('COMMIT');

    // Verificar si quedo en alerta
    const alerta =
      stockNuevo <= Number(panela.stock_minimo)
        ? ` Stock de "${panela.nombre}" bajo el mínimo (${stockNuevo} uds)`
        : null;

    return {
      movimiento:    movimiento,
      stock_anterior: stockAnterior,
      stock_actual:   stockNuevo,
      alerta,
    };

  } catch (err) {
    // si sale algo mal , reversa todo
    await client.query('ROLLBACK');
    throw err;
  } finally {
    // Siempre devolver la conexión al pool
    client.release();
  }
}



async function listarMovimientosService({ panelaId, page = 1 }) {
  const limit  = 20;
  const offset = (page - 1) * limit;
  const params = [];
  let where = 'WHERE 1=1';
  let idx = 1;

  if (panelaId) {
    where += ` AND m.panela_id = $${idx++}`;
    params.push(panelaId);
  }

  const [{ rows }, { rows: total }] = await Promise.all([
    // se hace una consulta para traer los datos de la panela y quien registro ese movimiento , ademas tambien hace una cobnsulta de los movimiento totales de essa panela
    pool.query(
      `SELECT m.id, m.nombre,  m.tipo, m.cantidad, m.observacion, m.fecha,
              p.tipo      AS panela_tipo,
              p.stock_actual,
              u.nombre    AS usuario_nombre,
              u.role      AS usuario_rol
       FROM movimientos m
       JOIN panela p ON p.id = m.panela_id
       JOIN users  u ON u.id = m.usuario_id
       ${where}
       ORDER BY m.fecha DESC
       LIMIT $${idx++} OFFSET $${idx++}`,
      [...params, limit, offset]
    ),
    pool.query(
      `SELECT COUNT(*)::int AS total
       FROM movimientos m
       JOIN panela p ON p.id = m.panela_id
       ${where}`,
      params
    ),
  ]);

  // retorna los datos encontrados en base de datos
  return {
    total:    total[0].total,
    pagina:   page,
    por_pagina: limit,
    movimientos: rows,
  };
}

module.exports = {
  listarPanelaService,
  obtenerPanelaService,
  crearPanelaService,
  editarPanelaService,
  obtenerAlertasService,
  registrarMovimientoService,
  listarMovimientosService,
};


