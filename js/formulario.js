document.addEventListener("DOMContentLoaded", () => {
  const formSeleccion = document.getElementById("form-seleccion");
  const formPago = document.getElementById("formulario-pago");
  const pasoEntradas = document.getElementById("paso-entradas");
  const pasoFormulario = document.getElementById("paso-formulario");
  const inputCantidadFinal = document.getElementById("cantidad-final");
  const contenedorCampos = document.getElementById("campos-usuarios");
  const stripe = Stripe('pk_test_51S1ZVFCM6JuLZ9zFrz1ZXE75RmKP1eb9AtpZhEZs0E4yqug6U8xvlNCrX9gbrQcgIqsoQfwvuvtxYnohUS5vlbaw00VET0skjz');
  



  formSeleccion.addEventListener("submit", (e) => {
    e.preventDefault();

    const cantidad = parseInt(document.getElementById("cantidad").value);

    if (cantidad > 0) {
      pasoEntradas.style.display = "none";
      pasoFormulario.style.display = "block";
      inputCantidadFinal.value = cantidad;
      contenedorCampos.innerHTML = "";

      for (let i = 1; i <= cantidad; i++) {
        const campo = document.createElement("div");
        campo.classList.add("grupo-entrada");
        campo.innerHTML = `
          <h3>Entrada ${i}</h3>

          <label for="nombre-${i}">Nombre</label>
          <input type="text" id="nombre-${i}" name="nombre-${i}" required>

          <label for="apellidos-${i}">Apellidos</label>
          <input type="text" id="apellidos-${i}" name="apellidos-${i}" required>

          <label for="fecha-nacimiento-${i}">Fecha de nacimiento</label>
          <input type="date" id="fecha-nacimiento-${i}" name="fecha-nacimiento-${i}" required>

          <label for="dni-${i}">DNI</label>
          <input type="text" id="dni-${i}" name="dni-${i}" required>

          <label for="correo-${i}">Correo Electrónico</label>
          <input type="email" id="correo-${i}" name="correo-${i}" required>

        `;
        contenedorCampos.appendChild(campo);
      }
    }
  });

  formPago.addEventListener("submit", async (e) => {
    e.preventDefault();

    const cantidad = parseInt(inputCantidadFinal.value);
    const idFiesta = obtenerIdFiestaDesdeURL();
    let resumen = "";

    for (let i = 1; i <= cantidad; i++) {
      const nombre = document.getElementById(`nombre-${i}`).value;
      const apellidos = document.getElementById(`apellidos-${i}`).value;
      const fechaNacimiento = document.getElementById(`fecha-nacimiento-${i}`).value;
      const dni = document.getElementById(`dni-${i}`).value;
      const correo = document.getElementById(`correo-${i}`).value;

      resumen += `Entrada ${i}:\n${nombre} ${apellidos}, DNI: ${dni}, Nacido el: ${fechaNacimiento}\n`;

      // Enviar cada entrada al backend
      try {
        await fetch(`http://localhost:3001/api/fiestas/${idFiesta}/entradas`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            nombre,
            apellidos,
            fecha_nacimiento: fechaNacimiento,
            dni,
            correo,
          })
        });
      } catch (error) {
        console.error(`Error al registrar la entrada ${i}:`, error);
      }
    }

    try {
      //const precioEntrada = 1500 * cantidad
      //const comisionPedro = 200 * cantidad
      
      const response = await fetch('http://localhost:3001/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          amount: cantidad * 1700 , // 10€ por entrada -> ajusta el precio real
          fiestaNombre: 'Fiesta PSM - Entradas + Comision Pedro'
        })
      });

       console.log("Status response:", response.status);

    const text = await response.text();
    console.log("Texto crudo recibido del backend:", text);

    let session;
    try {
      session = JSON.parse(text);
    } catch (err) {
      console.error("No se pudo parsear JSON del backend:", err);
      alert("El servidor no devolvió una respuesta válida.");
      return;
    }

    console.log("Respuesta parseada:", session);

    if (!session.id) {
      alert("El backend no devolvió un ID de sesión de pago.");
      return;
    }

    const result = await stripe.redirectToCheckout({ sessionId: session.id });

    if (result.error) {
      alert(result.error.message);
    }
  } catch (error) {
    console.error("Error creando la sesión de Stripe:", error);
    alert("Hubo un problema con el pago, inténtalo de nuevo.");
  }
});

  function obtenerIdFiestaDesdeURL() {
  const params = new URLSearchParams(window.location.search);
  return params.get("id");
}
});


