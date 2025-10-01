<template>
  <div class="container-fluid mt-3 p-3 bg-white rounded shadow-sm">
    <h2 class="text-center mb-4 text-primary">Registro de Personas</h2>

    <div class="card shadow-sm p-4 mb-5">
      <form @submit.prevent="handleSubmit">
        <div class="mb-3">
          <label class="form-label">DNI (10 dígitos)</label>
          <input
            type="text"
            class="form-control"
            v-model="formData.dni"
            maxlength="10"
            inputmode="numeric"
            pattern="[0-9]*"
            required
          />
        </div>

        <div class="row">
          <div class="col-md-6 mb-3">
            <label class="form-label">Nombres</label>
            <input
              type="text"
              class="form-control"
              v-model="formData.nombres"
              required
            />
          </div>
          <div class="col-md-6 mb-3">
            <label class="form-label">Apellidos</label>
            <input
              type="text"
              class="form-control"
              v-model="formData.apellidos"
              required
            />
          </div>
        </div>

        <div class="mb-3">
          <label class="form-label">Fecha de Nacimiento</label>
          <input
            type="date"
            class="form-control"
            v-model="formData.fecha_nacimiento"
            required
          />
        </div>

        <div class="mb-3">
          <label class="form-label">Género</label><br />
          <div class="form-check form-check-inline">
            <input
              class="form-check-input"
              type="radio"
              id="genM"
              value="Masculino"
              v-model="formData.genero"
              required
            />
            <label class="form-check-label" for="genM">Masculino</label>
          </div>
          <div class="form-check form-check-inline">
            <input
              class="form-check-input"
              type="radio"
              id="genF"
              value="Femenino"
              v-model="formData.genero"
            />
            <label class="form-check-label" for="genF">Femenino</label>
          </div>
        </div>

        <div class="mb-3">
          <label class="form-label">Ciudad (Costa de Ecuador)</label>
          <select class="form-select" v-model="formData.ciudad" required>
            <option value="">Selecciona una ciudad</option>
            <option v-for="ciudad in ciudades" :key="ciudad" :value="ciudad">
              {{ ciudad }}
            </option>
          </select>
        </div>

        <div class="d-grid gap-2 d-md-flex justify-content-md-end">
          <button type="submit" class="btn btn-success px-4">
            {{ formData.id ? 'Actualizar' : 'Guardar' }}
          </button>
          <button
            type="button"
            class="btn btn-outline-secondary px-4"
            @click="handleCancel"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>

    <div class="card shadow-sm">
      <div class="card-header bg-primary text-white">
        <h5 class="mb-0">Personas Registradas</h5>
      </div>
      <div class="card-body">
        <div class="table-responsive">
          <table class="table table-hover">
            <thead class="table-light">
              <tr>
                <th>DNI</th>
                <th>Nombres</th>
                <th>Apellidos</th>
                <th>Fecha Nac.</th>
                <th>Género</th>
                <th>Ciudad</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in personas" :key="p.id">
                <td>{{ p.dni }}</td>
                <td>{{ p.nombres }}</td>
                <td>{{ p.apellidos }}</td>
                <td>{{ p.fecha_nacimiento }}</td>
                <td>{{ p.genero }}</td>
                <td>{{ p.ciudad }}</td>
                <td>
                  <button
                    class="btn btn-sm btn-warning me-1"
                    @click="handleEdit(p)"
                  >
                    Editar
                  </button>
                  <button
                    class="btn btn-sm btn-danger"
                    @click="handleDelete(p.id)"
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
          <p v-if="personas.length === 0" class="text-center text-muted mt-3">
            No hay personas registradas
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const API_URL = 'http://localhost:3000/api/personas';

const personas = ref([]);
const formData = ref({
  id: '',
  dni: '',
  nombres: '',
  apellidos: '',
  fecha_nacimiento: '',
  genero: '',
  ciudad: ''
});

const ciudades = [
  "Guayaquil", "Manta", "Portoviejo", "Machala", "Esmeraldas",
  "Santo Domingo", "Quevedo", "La Libertad", "Salinas", "Playas",
  "Chone", "El Carmen", "Milagro", "Babahoyo", "Pasaje"
];

const cargarPersonas = async () => {
  try {
    const res = await fetch(API_URL);
    const data = await res.json();
    personas.value = data;
  } catch (err) {
    console.error('Error al cargar personas:', err);
  }
};

const handleSubmit = async () => {
  if (!formData.value.dni || formData.value.dni.length !== 10 || !/^\d+$/.test(formData.value.dni)) {
    alert('DNI debe tener 10 dígitos numéricos');
    return;
  }
  if (!formData.value.nombres || !formData.value.apellidos || !formData.value.fecha_nacimiento || !formData.value.genero || !formData.value.ciudad) {
    alert('Todos los campos son obligatorios');
    return;
  }

  try {
    let res;
    if (formData.value.id) {
      res = await fetch(`${API_URL}/${formData.value.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData.value)
      });
    } else {
      res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData.value)
      });
    }

    if (res.ok) {
      alert(formData.value.id ? 'Actualizado correctamente' : 'Guardado correctamente');
      formData.value = { id: '', dni: '', nombres: '', apellidos: '', fecha_nacimiento: '', genero: '', ciudad: '' };
      cargarPersonas();
    } else {
      alert('Error al guardar los datos');
    }
  } catch (err) {
    alert('Error de conexión con el servidor');
    console.error(err);
  }
};

const handleEdit = (persona) => {
  formData.value = { ...persona };
};

const handleDelete = async (id) => {
  if (!confirm('¿Seguro que deseas eliminar?')) return;

  try {
    const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    if (res.ok) {
      alert('Eliminado correctamente');
      cargarPersonas();
    } else {
      alert('Error al eliminar');
    }
  } catch (err) {
    alert('Error de conexión');
    console.error(err);
  }
};

const handleCancel = () => {
  formData.value = { id: '', dni: '', nombres: '', apellidos: '', fecha_nacimiento: '', genero: '', ciudad: '' };
};

onMounted(() => {
  cargarPersonas();
});
</script>