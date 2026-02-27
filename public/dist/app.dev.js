"use strict";

function _slicedToArray(arr, i) { return _arrayWithHoles(arr) || _iterableToArrayLimit(arr, i) || _nonIterableRest(); }

function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance"); }

function _iterableToArrayLimit(arr, i) { if (!(Symbol.iterator in Object(arr) || Object.prototype.toString.call(arr) === "[object Arguments]")) { return; } var _arr = []; var _n = true; var _d = false; var _e = undefined; try { for (var _i = arr[Symbol.iterator](), _s; !(_n = (_s = _i.next()).done); _n = true) { _arr.push(_s.value); if (i && _arr.length === i) break; } } catch (err) { _d = true; _e = err; } finally { try { if (!_n && _i["return"] != null) _i["return"](); } finally { if (_d) throw _e; } } return _arr; }

function _arrayWithHoles(arr) { if (Array.isArray(arr)) return arr; }

var form = document.getElementById("formRegistro");
var statusEl = document.getElementById("status");
var btnEnviar = document.getElementById("btnEnviar");
var captchaA = 0,
    captchaB = 0;

function setStatus(msg) {
  statusEl.textContent = msg;
}

function genCaptcha() {
  captchaA = Math.floor(Math.random() * 9) + 1;
  captchaB = Math.floor(Math.random() * 9) + 1;
  document.getElementById("captchaPregunta").textContent = "".concat(captchaA, " + ").concat(captchaB, " = ?");
  document.getElementById("captcha").value = "";
}

genCaptcha();

function showFieldError(name, msg) {
  var el = document.querySelector("[data-error-for=\"".concat(name, "\"]"));
  if (el) el.textContent = msg || "";
}

function clearAllErrors() {
  document.querySelectorAll(".error").forEach(function (e) {
    return e.textContent = "";
  });
}

function messageFromValidity(input) {
  if (input.validity.valueMissing) return "Este campo es obligatorio.";
  if (input.validity.typeMismatch && input.type === "email") return "Escribe un correo válido.";
  if (input.validity.patternMismatch) return "Formato inválido. Revisa los requisitos.";
  if (input.validity.tooShort) return "M\xEDnimo ".concat(input.minLength, " caracteres.");
  return "Valor inválido.";
}

form.addEventListener("submit", function _callee(e) {
  var ok, inputs, _i, _inputs, input, p1, p2, captcha, payload, res, data, _i2, _Object$entries, _Object$entries$_i, field, msg;

  return regeneratorRuntime.async(function _callee$(_context) {
    while (1) {
      switch (_context.prev = _context.next) {
        case 0:
          e.preventDefault();
          clearAllErrors();
          setStatus("");
          ok = true;
          inputs = Array.from(form.querySelectorAll("input")); // 1) Validación HTML5

          _i = 0, _inputs = inputs;

        case 6:
          if (!(_i < _inputs.length)) {
            _context.next = 14;
            break;
          }

          input = _inputs[_i];

          if (!(input.name === "website")) {
            _context.next = 10;
            break;
          }

          return _context.abrupt("continue", 11);

        case 10:
          if (!input.checkValidity()) {
            ok = false;
            showFieldError(input.name, messageFromValidity(input));
          }

        case 11:
          _i++;
          _context.next = 6;
          break;

        case 14:
          // 2) Coherencia contraseñas
          p1 = document.getElementById("password").value;
          p2 = document.getElementById("password2").value;

          if (p1 !== p2) {
            ok = false;
            showFieldError("password2", "Las contraseñas no coinciden.");
          } // 3) Captcha local


          captcha = document.getElementById("captcha").value.trim();

          if (Number(captcha) !== captchaA + captchaB) {
            ok = false;
            showFieldError("captcha", "Incorrecto.");
            genCaptcha();
          }

          if (ok) {
            _context.next = 21;
            break;
          }

          return _context.abrupt("return", setStatus("Corrige los errores."));

        case 21:
          // 4) Envío al BackEnd
          payload = {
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
          _context.prev = 24;
          _context.next = 27;
          return regeneratorRuntime.awrap(fetch("/api/register", {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
          }));

        case 27:
          res = _context.sent;
          _context.next = 30;
          return regeneratorRuntime.awrap(res.json());

        case 30:
          data = _context.sent;

          if (!res.ok) {
            if (data.errors) {
              for (_i2 = 0, _Object$entries = Object.entries(data.errors); _i2 < _Object$entries.length; _i2++) {
                _Object$entries$_i = _slicedToArray(_Object$entries[_i2], 2), field = _Object$entries$_i[0], msg = _Object$entries$_i[1];
                showFieldError(field, msg);
              }
            }

            setStatus(data.message);
          } else {
            setStatus("✅ Registro exitoso.");
            form.reset();
            genCaptcha();
          }

          _context.next = 37;
          break;

        case 34:
          _context.prev = 34;
          _context.t0 = _context["catch"](24);
          setStatus("Error de conexión.");

        case 37:
          _context.prev = 37;
          btnEnviar.disabled = false;
          return _context.finish(37);

        case 40:
        case "end":
          return _context.stop();
      }
    }
  }, null, null, [[24, 34, 37, 40]]);
});
//# sourceMappingURL=app.dev.js.map
