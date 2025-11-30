// ==========================
//  CONFIG
// ==========================
const API_BASE = "https://portfolio-api-three-black.vercel.app/api/v1";
const token = localStorage.getItem("token");

// Proteger Home
if (!token) {
    window.location.href = "Login.html";
}

// ==========================
//  ELEMENTOS DEL DOM
// ==========================
const btnOpenModal = document.getElementById("openModal");
const modal = document.getElementById("projectModal");
const btnCloseModal = document.getElementById("closeModal");
const projectForm = document.getElementById("projectForm");

const projectIdInput = document.getElementById("projectId");
const titleInput = document.getElementById("projectTitle");
const descriptionInput = document.getElementById("projectDescription");

const projectsList = document.getElementById("projectsList");
const logoutBtn = document.getElementById("logoutBtn");

// ==========================
//     FUNCIONES MODAL
// ==========================
btnOpenModal.addEventListener("click", () => {
    projectForm.reset();
    projectIdInput.value = "";
    document.getElementById("modalTitle").textContent = "Nuevo Proyecto";
    modal.classList.remove("hidden");
});

btnCloseModal.addEventListener("click", () => {
    modal.classList.add("hidden");
});

window.addEventListener("click", (e) => {
    if (e.target === modal) {
        modal.classList.add("hidden");
    }
});

// ==========================
//     OBTENER PROYECTOS
// ==========================
async function loadProjects() {
    console.log("Cargando con token:", token);

    try {
        const res = await fetch(`${API_BASE}/projects`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await res.json();
        console.log("Respuesta API proyectos:", data);

        projectsList.innerHTML = "";

        if (!data.projects || data.projects.length === 0) {
            projectsList.innerHTML = `
                <p class="no-projects">No hay proyectos todavía. Agrega uno.</p>
            `;
            return;
        }

        data.projects.forEach(project => {
            const card = document.createElement("div");
            card.classList.add("project-card");

            card.innerHTML = `
                <h3>${project.title}</h3>
                <p>${project.description}</p>

                <div class="project-actions">
                    <button class="btn-edit" onclick="editProject('${project._id}', \`${project.title}\`, \`${project.description}\`)">Editar</button>
                    <button class="btn-delete" onclick="deleteProject('${project._id}')">Eliminar</button>
                </div>
            `;

            projectsList.appendChild(card);
        });

    } catch (error) {
        console.error("Error al cargar proyectos:", error);
    }
}

loadProjects();

// ==========================
//     CREAR / EDITAR PROYECTO
// ==========================
projectForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const id = projectIdInput.value;
    const title = titleInput.value.trim();
    const description = descriptionInput.value.trim();

    if (!title || !description)
        return alert("No puedes dejar campos vacíos.");

    try {
        const method = id ? "PUT" : "POST";
        const url = id
            ? `${API_BASE}/projects/${id}`
            : `${API_BASE}/projects`;

        console.log("Enviando a:", url);

        const res = await fetch(url, {
            method,
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({ title, description })
        });

        const data = await res.json();
        console.log("Respuesta creación/edición:", data);

        if (!res.ok) {
            alert("Error: " + (data.message || "Acceso denegado"));
            return;
        }

        modal.classList.add("hidden");
        loadProjects();

    } catch (error) {
        console.error("Error guardando proyecto:", error);
        alert("Error al conectar con la API");
    }
});

// ==========================
//      CARGAR PARA EDITAR
// ==========================
window.editProject = function (id, title, description) {
    projectIdInput.value = id;
    titleInput.value = title;
    descriptionInput.value = description;

    document.getElementById("modalTitle").textContent = "Editar Proyecto";
    modal.classList.remove("hidden");
};

// ==========================
//      ELIMINAR PROYECTO
// ==========================
window.deleteProject = async function (id) {
    if (!confirm("¿Eliminar este proyecto?")) return;

    try {
        const res = await fetch(`${API_BASE}/projects/${id}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await res.json();
        console.log("Respuesta eliminar:", data);

        if (!res.ok) {
            alert("Error: " + (data.message || "No autorizado"));
            return;
        }

        loadProjects();

    } catch (error) {
        console.error("Error al eliminar:", error);
    }
};

// ==========================
//           LOGOUT
// ==========================
logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("token");
    window.location.href = "Login.html";
});
