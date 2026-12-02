import { useEffect, useState } from "react"
import { Link } from "react-router"
import { toast } from "react-toastify"
import { asignarRolUsuario, getUsuarios } from "../services/usuarios.service.js"
import { getRecetas, eliminarReceta } from "../services/recetas.service.js"
import { getChefs, deleteChef } from "../services/chefs.service.js"

const PLATOS_POR_PAGINA = 10

export default function Usuarios() {
  const [tabActiva, setTabActiva] = useState("usuarios")
  const [usuarios, setUsuarios] = useState([])
  const [recetas, setRecetas] = useState([])
  const [chefs, setChefs] = useState([])
  const [paginaRecetas, setPaginaRecetas] = useState(1)
  const [loading, setLoading] = useState(true)

  async function cargarDatos() {
    try {
      const [dataUsuarios, dataRecetas, dataChefs] = await Promise.all([
        getUsuarios(),
        getRecetas({ limit: 100 }),
        getChefs(),
      ])

      setUsuarios(Array.isArray(dataUsuarios) ? dataUsuarios : [])
      setRecetas(
        Array.isArray(dataRecetas)
          ? dataRecetas
          : dataRecetas?.platos || []
      )
      setChefs(
        Array.isArray(dataChefs)
          ? dataChefs
          : dataChefs?.chefs || []
      )
    } catch (error) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    cargarDatos()
  }, [])

  async function handleCambiarRol(id, nuevoRol) {
    try {
      await asignarRolUsuario(id, nuevoRol)
      toast.success("Rol actualizado")
      setUsuarios((prev) =>
        prev.map((u) => (u._id === id ? { ...u, rol: nuevoRol } : u))
      )
    } catch (error) {
      toast.error(error.message)
    }
  }

  async function handleEliminarReceta(id, nombre) {
    if (!window.confirm(`¿Seguro que querés eliminar la receta "${nombre}"?`)) return
    try {
      await eliminarReceta(id)
      toast.success("Receta eliminada")
      setRecetas((prev) => {
        const restantes = prev.filter((r) => r._id !== id)
        const nuevoTotalPaginas = Math.max(1, Math.ceil(restantes.length / PLATOS_POR_PAGINA))
        if (paginaRecetas > nuevoTotalPaginas) {
          setPaginaRecetas(nuevoTotalPaginas)
        }
        return restantes
      })
    } catch (error) {
      toast.error(error.message)
    }
  }

  async function handleEliminarChef(id, nombre) {
    if (!window.confirm(`¿Seguro que querés eliminar al chef "${nombre}"?`)) return
    try {
      await deleteChef(id)
      toast.success("Chef eliminado")
      setChefs((prev) => prev.filter((c) => c._id !== id))
    } catch (error) {
      toast.error(error.message)
    }
  }

  // Cálculo de paginación para platos
  const totalPaginasRecetas = Math.max(1, Math.ceil(recetas.length / PLATOS_POR_PAGINA))
  const indiceInicio = (paginaRecetas - 1) * PLATOS_POR_PAGINA
  const recetasPaginadas = recetas.slice(indiceInicio, indiceInicio + PLATOS_POR_PAGINA)

  if (loading) return <p className="text-center text-secondary py-5">Cargando panel...</p>

  return (
    <div>
      <div className="mb-4">
        <h1 className="display-5 fw-bold text-dark">Panel de Administración</h1>
        <p className="text-secondary lead">
          Administrá los roles de acceso, las recetas y los chefs del sistema.
        </p>
      </div>

      {/* Pestañas de navegación */}
      <div className="d-flex flex-wrap gap-2 mb-4">
        <button
          type="button"
          onClick={() => setTabActiva("usuarios")}
          className={`btn rounded-pill px-4 ${
            tabActiva === "usuarios" ? "btn-danger" : "btn-outline-danger"
          }`}
        >
          <i className="bi bi-people me-2"></i>Usuarios ({usuarios.length})
        </button>

        <button
          type="button"
          onClick={() => setTabActiva("recetas")}
          className={`btn rounded-pill px-4 ${
            tabActiva === "recetas" ? "btn-danger" : "btn-outline-danger"
          }`}
        >
          <i className="bi bi-journal-text me-2"></i>Platos / Recetas ({recetas.length})
        </button>

        <button
          type="button"
          onClick={() => setTabActiva("chefs")}
          className={`btn rounded-pill px-4 ${
            tabActiva === "chefs" ? "btn-danger" : "btn-outline-danger"
          }`}
        >
          <i className="bi bi-person-badge me-2"></i>Chefs ({chefs.length})
        </button>
      </div>

      {/* TAB 1: USUARIOS */}
      {tabActiva === "usuarios" && (
        <div className="card border-0 shadow-sm rounded-4 bg-danger-subtle">
          <div className="card-body p-4">
            <div
              className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 mb-3"
              style={{ minHeight: "38px" }}
            >
              <h2 className="h4 fw-bold text-dark mb-0">Gestión de Usuarios</h2>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 bg-white rounded-3 overflow-hidden">
                <thead className="table-danger">
                  <tr>
                    <th>Nombre</th>
                    <th>Usuario</th>
                    <th>Email</th>
                    <th>Rol actual</th>
                    <th>Cambiar rol</th>
                  </tr>
                </thead>
                <tbody>
                  {usuarios.map((u) => (
                    <tr key={u._id}>
                      <td className="fw-semibold">{u.name}</td>
                      <td>{u.username}</td>
                      <td>{u.email}</td>
                      <td>
                        <span className="badge bg-danger rounded-pill px-3">{u.rol}</span>
                      </td>
                      <td>
                        <select
                          className="form-select form-select-sm w-auto rounded-pill border-danger"
                          value={u.rol}
                          onChange={(e) => handleCambiarRol(u._id, e.target.value)}
                        >
                          <option value="user">user</option>
                          <option value="admin">admin</option>
                          <option value="superadmin">superadmin</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PLATOS / RECETAS (ABM + PAGINACIÓN + COLUMNAS FIJAS) */}
      {tabActiva === "recetas" && (
        <div className="card border-0 shadow-sm rounded-4 bg-danger-subtle">
          <div className="card-body p-4">
            <div
              className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 mb-3"
              style={{ minHeight: "38px" }}
            >
              <h2 className="h4 fw-bold text-dark mb-0">Gestión de Platos</h2>
              <Link to="/recetas/nueva" className="btn btn-danger rounded-pill px-4">
                <i className="bi bi-plus-circle me-2"></i>Crear plato
              </Link>
            </div>

            <div className="table-responsive">
              <table
                className="table table-hover align-middle mb-0 bg-white rounded-3 overflow-hidden"
                style={{ tableLayout: "fixed", minWidth: "780px" }}
              >
                <thead className="table-danger">
                  <tr>
                    <th style={{ width: "26%" }}>Plato</th>
                    <th style={{ width: "13%" }}>País</th>
                    <th style={{ width: "14%" }}>Categoría</th>
                    <th style={{ width: "14%" }}>Tipo</th>
                    <th style={{ width: "11%" }}>Dificultad</th>
                    <th style={{ width: "22%" }} className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {recetasPaginadas.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center text-secondary py-4">
                        No hay platos cargados.
                      </td>
                    </tr>
                  ) : (
                    recetasPaginadas.map((r) => (
                      <tr key={r._id}>
                        <td className="fw-semibold text-truncate" title={r.name}>
                          <Link
                            to={`/recetas/${r._id}`}
                            className="text-decoration-none text-dark"
                          >
                            {r.name}
                          </Link>
                        </td>
                        <td className="text-truncate">{r.country}</td>
                        <td className="text-truncate">{r.category}</td>
                        <td className="text-truncate">{r.type}</td>
                        <td>
                          <span className="badge border border-danger text-danger rounded-pill">
                            {r.difficulty}
                          </span>
                        </td>
                        <td className="text-end">
                          <div className="d-inline-flex gap-2">
                            <Link
                              to={`/recetas/editar/${r._id}`}
                              className="btn btn-outline-danger btn-sm rounded-pill px-3"
                            >
                              <i className="bi bi-pencil me-1"></i>Editar
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleEliminarReceta(r._id, r.name)}
                              className="btn btn-danger btn-sm rounded-pill px-3"
                            >
                              <i className="bi bi-trash me-1"></i>Eliminar
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Controles de paginación */}
            {recetas.length > PLATOS_POR_PAGINA && (
              <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2 mt-4">
                <span className="text-secondary small">
                  Mostrando {indiceInicio + 1}–
                  {Math.min(indiceInicio + PLATOS_POR_PAGINA, recetas.length)} de{" "}
                  {recetas.length} platos
                </span>

                <div className="d-flex align-items-center gap-2">
                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm rounded-pill px-3"
                    disabled={paginaRecetas === 1}
                    onClick={() => setPaginaRecetas((p) => p - 1)}
                  >
                    <i className="bi bi-arrow-left me-1"></i>Anterior
                  </button>

                  <span className="btn btn-danger btn-sm rounded-pill px-3 pe-none">
                    Página {paginaRecetas} de {totalPaginasRecetas}
                  </span>

                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm rounded-pill px-3"
                    disabled={paginaRecetas === totalPaginasRecetas}
                    onClick={() => setPaginaRecetas((p) => p + 1)}
                  >
                    Siguiente<i className="bi bi-arrow-right ms-1"></i>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: CHEFS (ABM) */}
      {tabActiva === "chefs" && (
        <div className="card border-0 shadow-sm rounded-4 bg-danger-subtle">
          <div className="card-body p-4">
            <div
              className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 mb-3"
              style={{ minHeight: "38px" }}
            >
              <h2 className="h4 fw-bold text-dark mb-0">Gestión de Chefs</h2>
              <Link to="/chefs/nuevo" className="btn btn-danger rounded-pill px-4">
                <i className="bi bi-plus-circle me-2"></i>Crear chef
              </Link>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 bg-white rounded-3 overflow-hidden">
                <thead className="table-danger">
                  <tr>
                    <th>Nombre</th>
                    <th>País</th>
                    <th>Especialidad / Bio</th>
                    <th className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {chefs.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="text-center text-secondary py-4">
                        No hay chefs cargados.
                      </td>
                    </tr>
                  ) : (
                    chefs.map((c) => (
                      <tr key={c._id}>
                        <td className="fw-semibold">{c.name}</td>
                        <td>{c.country}</td>
                        <td className="text-secondary small">
                          {c.specialty || c.bio || "-"}
                        </td>
                        <td className="text-end">
                          <div className="d-inline-flex gap-2">
                            <Link
                              to={`/chefs/editar/${c._id}`}
                              className="btn btn-outline-danger btn-sm rounded-pill px-3"
                            >
                              <i className="bi bi-pencil me-1"></i>Editar
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleEliminarChef(c._id, c.name)}
                              className="btn btn-danger btn-sm rounded-pill px-3"
                            >
                              <i className="bi bi-trash me-1"></i>Eliminar
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}