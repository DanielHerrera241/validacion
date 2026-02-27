import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
app.use(express.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Servir el frontend
app.use(express.static(path.join(__dirname, "public")));

// "Base de datos" en memoria (demo)
const users = new Map(); 
const phones = new Set(); 

// Regex servidor
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRe = /^\d{10}$/;
const passRe = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

function validateRegister(body) {
    const errors = {}; // AQUÍ ESTABA EL ERROR (faltaba el espacio)

    // 1) Obligatorios
    if (!body.nombre || body.nombre.trim().length < 3) errors.nombre = "Nombre obligatorio (mínimo 3 caracteres).";
    if (!body.email) errors.email = "Correo obligatorio.";
    if (!body.telefono) errors.telefono = "Teléfono obligatorio.";
    if (!body.password) errors.password = "Contraseña obligatoria.";
    if (!body.password2) errors.password2 = "Confirma tu contraseña.";
    if (body.terminos !== true) errors.terminos = "Debes aceptar términos.";

    // 2) Formato
    if (body.email && !emailRe.test(body.email)) errors.email = "Formato de correo inválido.";
    if (body.telefono && !phoneRe.test(body.telefono)) errors.telefono = "Teléfono inválido (10 dígitos).";
    if (body.password && !passRe.test(body.password)) errors.password = "Contraseña débil.";

    // 3) Coherencia
    if (body.password && body.password2 && body.password !== body.password2) {
        errors.password2 = "Las contraseñas no coinciden.";
    }

    // 4) Datos únicos
    if (body.email && users.has(body.email.toLowerCase())) errors.email = "Este correo ya existe.";
    if (body.telefono && phones.has(body.telefono)) errors.telefono = "Este teléfono ya existe.";

    // 5) Verificación humano
    if (body.website && body.website.trim().length > 0) errors.website = "Bot detectado.";
    if (typeof body.captcha !== "number" || body.captcha !== body.captchaExpected) {
        errors.captcha = "Captcha incorrecto.";
    }

    return errors;
}

app.post("/api/register", (req, res) => {
    const body = req.body ?? {};
    body.email = (body.email || "").trim().toLowerCase();
    body.telefono = (body.telefono || "").trim();

    const errors = validateRegister(body);
    
    if (Object.keys(errors).length > 0) {
        return res.status(400).json({
            message: "Validación fallida.",
            errors
        });
    }

    // "Guardar" usuario
    users.set(body.email, { nombre: body.nombre, email: body.email });
    phones.add(body.telefono);

    return res.status(201).json({ message: "Usuario registrado con éxito." });
});

app.listen(3000, () => {
    console.log("Servidor listo en http://localhost:3000");
});