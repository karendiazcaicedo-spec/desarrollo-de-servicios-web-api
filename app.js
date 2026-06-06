// app.js
// Servicio web de registro e inicio de sesión
// Evidencia GA7-220501096-AA5-EV01
// Autor: NOMBRE_APELLIDO

// Importar librerías
const express = require('express');   // Framework para crear el servidor
const app = express();                // Inicializar aplicación
app.use(express.json());              // Permite recibir datos en formato JSON

// "Base de datos" en memoria (solo para ejemplo)
let usuarios = [];

// ------------------ REGISTRO ------------------
app.post('/registro', (req, res) => {
    const { usuario, contraseña } = req.body;
    // Verificar si el usuario ya existe
    const existe = usuarios.find(u => u.usuario === usuario);
    if (existe) {
        return res.status(400).json({ mensaje: "El usuario ya existe" });
    }

    // Guardar usuario en la lista
    usuarios.push({ usuario, contraseña });
    res.json({ mensaje: "Registro exitoso" });
});

// ------------------ LOGIN ------------------
app.post('/login', (req, res) => {
    const { usuario, contraseña } = req.body;

    // Buscar usuario en la lista
    const encontrado = usuarios.find(u => u.usuario === usuario && u.contraseña === contraseña);
    console.log("encontrado: ", encontrado)
    if (encontrado) {
        res.json({ mensaje: "Autenticación satisfactoria" });
    } else {
        res.status(401).json({ mensaje: "Error en la autenticación" });
    }
});

// ------------------ INICIAR SERVIDOR ------------------
app.listen(3000, () => {
    console.log("Servidor corriendo en http://localhost:3000");
});