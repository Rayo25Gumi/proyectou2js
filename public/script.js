window.onload = () => {
    // Cuando la página carga, cargar las alertas existentes
    cargarAlertas();

    // Escuchar el submit del formulario para crear una alerta
    document.getElementById("formCrear").addEventListener("submit", crearAlerta);
}

// Función para cargar todas las alertas desde el servidor
async function cargarAlertas() {

    let divAlertas = document.getElementById('alertas');
    divAlertas.innerHTML = ''; // Limpiar las alertas actuales

    let respuesta = await fetch('/api/alertes'); // Obtener alertas de la API
    let data = await respuesta.json();

    data.forEach(alerta => {

        // Crear un div para cada alerta
        let divAlerta = document.createElement('div');
        divAlerta.classList.add('alerta');

        // Crear elementos para mostrar los datos de la alerta
        let titulo = document.createElement('h3');
        titulo.textContent = alerta.tipus + " : " + alerta.nivell;

        let area = document.createElement('p');
        area.textContent = "Área: " + alerta.area;

        let descripcion = document.createElement('p');
        descripcion.textContent = alerta.descripcio;

        let estado = document.createElement('p');
        estado.textContent = alerta.activa ? "Activa" : "No activa";

        // Botón para eliminar la alerta
        let botonEliminar = document.createElement('button');
        botonEliminar.textContent = "Eliminar";
        botonEliminar.setAttribute('data-id', alerta._id);

        botonEliminar.addEventListener('click', async (e) => {

            let id = e.target.getAttribute('data-id');

            await fetch(`/api/alertes/${id}`, {
                method: 'DELETE'
            });

            cargarAlertas(); // Recargar alertas
        });


        // Botón para editar la alerta
        let botonEditar = document.createElement('button');
        botonEditar.textContent = "Editar";
        botonEditar.setAttribute('data-id', alerta._id);

        botonEditar.addEventListener('click', () => editarAlerta(alerta)); // Llamar función editar


        // Agregar los elementos al div de la alerta
        divAlerta.appendChild(titulo);
        divAlerta.appendChild(area);
        divAlerta.appendChild(descripcion);
        divAlerta.appendChild(estado);
        divAlerta.appendChild(botonEditar);
        divAlerta.appendChild(botonEliminar);

        // Agregar la alerta al contenedor principal
        divAlertas.appendChild(divAlerta);
    });

}


// Función para crear una nueva alerta
async function crearAlerta(e) {

    e.preventDefault(); // Evitar que el formulario recargue la página

    // Obtener valores del formulario
    let tipo = document.getElementById("tipo").value;
    let nivel = document.getElementById("nivel").value;
    let area = document.getElementById("area").value;
    let descripcion = document.getElementById("descripcion").value;
    let activa = document.getElementById("activa").checked;

    // Crear objeto alerta
    let alerta = {
        tipus: tipo,
        nivell: nivel,
        area: area,
        descripcio: descripcion,
        activa: activa
    };

    // Enviar alerta al servidor
    await fetch('/api/alertes', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(alerta)
    });

    e.target.reset(); // Limpiar formulario

    cargarAlertas(); // Recargar alertas
}


// Función para editar una alerta existente
async function editarAlerta(alerta) {

    // Pedir al usuario los nuevos datos mediante prompt
    let tipo = prompt("Tipo:", alerta.tipus);
    let nivel = prompt("Nivel:", alerta.nivell);
    let area = prompt("Área:", alerta.area);
    let descripcion = prompt("Descripción:", alerta.descripcio);

    let activa = confirm("Está activa la alerta? (Aceptar = Sí, Cancelar = No)");

    // Crear objeto alerta editada
    let alertaEditada = {
        tipus: tipo,
        nivell: nivel,
        area: area,
        descripcio: descripcion,
        activa: activa
    };

    // Enviar actualización al servidor
    await fetch(`/api/alertes/${alerta._id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(alertaEditada)
    });

    cargarAlertas(); // Recargar alertas
}