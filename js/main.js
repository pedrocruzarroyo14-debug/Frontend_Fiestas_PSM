document.addEventListener("DOMContentLoaded", () => {
  const contenedor = document.getElementById("lista-fiestas");

  fetch("http://localhost:3001/api/fiestas") // <-- Asegúrate de que este puerto coincida con tu backend
    .then(response => {
      if (!response.ok) {
        throw new Error("Error al obtener fiestas");
      }
      return response.json();
    })
    .then(fiestas => {
      fiestas.forEach(fiestas => {
        const div = document.createElement("div");
        div.classList.add("fiesta");

        div.innerHTML = `
          <div class="fiesta-contenido">
            <img src="${fiestas.Imagen}" alt="${fiestas.Titulo}" class="imagen-fiesta">
            <div class="texto-fiesta">
              <h2>${fiestas.Titulo}</h2>
              <p>${fiestas.Resumen}</p>
            </div>
          </div>
        `;

        // Cuando se hace clic, ir al formulario y pasar el ID por la URL
        div.addEventListener("click", () => {
          window.location.href = `formulario.html?id=${fiestas.Id_Fiesta}`;
        });

        contenedor.appendChild(div);
      });
    })
    .catch(error => {
      console.error("Error al cargar las fiestas:", error);
      contenedor.innerHTML = "<p>No se pudieron cargar las fiestas.</p>";
    });
});
