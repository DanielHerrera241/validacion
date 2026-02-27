const form = document.getElementById("formRegistro");
const statusEl = document.getElementById("status");
const btnEnviar = document.getElementById("btnEnviar");

let captchaA = 0, captchaB = 0;

function setStatus(msg) { statusEl.textContent = msg; }

function genCaptcha() {
    captchaA = Math.floor(Math.random() * 9) + 1;
    captchaB = Math.floor(Math.random() * 9) + 1;
    document.getElementById("captchaPregunta").textContent = `${captchaA} + ${captchaB} = ?`;
    document.getElementById("captcha").value = "";
}
genCaptcha();

function showFieldError(name, msg) {
    const el = document.querySelector(`[data-error-for="${name}"]`);
    if (el) el.textContent = msg || "";
}

function clearAllErrors() {
    document.querySelectorAll(".error").forEach(e => (e.textContent = ""));
}

function messageFromValidity(input) {
    if (input.validity.valueMissing) return "Este campo es obligatorio.";
    if (input.validity.typeMismatch && input.type === "email") return "Escribe un correo válido.";
    if (input.validity.patternMismatch) return "Formato inválido. Revisa los requisitos.";
    if (input.validity.tooShort) return `Mínimo ${input.minLength} caracteres.`;
    return "Valor inválido.";
}

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearAllErrors();
    setStatus("");

    let ok = true;
    const inputs = Array.from(form.querySelectorAll("input"));

    // 1) Validación HTML5
    for (const input of inputs) {
        if (input.name === "website") continue;
        if (!input.checkValidity()) {
            ok = false;
            showFieldError(input.name, messageFromValidity(input));
        }
    }

    // 2) Coherencia contraseñas
    const p1 = document.getElementById("password").value;
    const p2 = document.getElementById("password2").value;
    if (p1 !== p2) {
        ok = false;
        showFieldError("password2", "Las contraseñas no coinciden.");
    }

    // 3) Captcha local
    const captcha = document.getElementById("captcha").value.trim();
    if (Number(captcha) !== (captchaA + captchaB)) {
        ok = false;
        showFieldError("captcha", "Incorrecto.");
        genCaptcha();
    }

    if (!ok) return setStatus("Corrige los errores.");

    // 4) Envío al BackEnd
    const payload = {
        nombre: document.getElementById("nombre").value,
        email: document.getElementById("email").value,
        telefono: document.getElementById("telefono").value,
        password: p1,
        password2: p2,
        terminos: document.getElementById("terminos").checked,
        website: document.getElementById("website").value,
        captcha: Number(captcha),
        captchaExpected: captchaA + captchaB
    };

    btnEnviar.disabled = true;
    setStatus("Enviando...");

    try {
        const res = await fetch("/api/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const data = await res.json();

        if (!res.ok) {
            if (data.errors) {
                for (const [field, msg] of Object.entries(data.errors)) {
                    showFieldError(field, msg);
                }
            }
            setStatus(data.message);
        } else {
            setStatus("✅ Registro exitoso.");
            form.reset();
            genCaptcha();
        }
    } catch (err) {
        setStatus("Error de conexión.");
    } finally {
        btnEnviar.disabled = false;
    }
});