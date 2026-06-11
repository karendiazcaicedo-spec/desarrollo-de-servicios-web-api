// app.js
// Servicio web de registro e inicio de sesión
// Evidencia GA7-220501096-AA5-EV01
// Autor: NOMBRE_APELLIDO

// Importar librerías
const express = require('express');   // Framework para crear el servidor
const bycrypt = require('bcrypt');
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

    bycrypt.hash(contraseña, 10, (err, hash) => {
        if(err) {
            return res.status(500).json({ mensaje: "Error al encriptar la contraseña" });
        }else {
            usuarios.push({ usuario, contraseña: hash})
            console.log("contraseña " , contraseña , " hash " , hash)
        }
    } ) 

    // Guardar usuario en la lista
    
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

app.get('/', (req, res) => {

    res.json(usuarios)

})

// ------------------ INICIAR SERVIDOR ------------------
app.listen(3000, () => {
    console.log("Servidor corriendo en http://localhost:3000");
});