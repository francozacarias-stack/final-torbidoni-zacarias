import { useState, useEffect } from "react"
import { useNavigate, Link } from "react-router"
import { toast } from "react-toastify"
import { useSession } from "../context/SessionContext.jsx"
import { actualizarPerfil } from "../services/usuarios.service.js"

export default function EditarPerfil() {
  const { user, updateUser } = useSession()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: "",
    username: "",
  })
  const [errores, setErrores] = useState({})
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        username: user.username || "",
      })
    }
  }, [user])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm({
      ...form,
      [name]: value,
    })
    if (errores[name]) {
      setErrores({ ...errores, [name]: "" })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const nuevosErrores = {}
    if (!form.name.trim() || form.name.trim().length < 2) {
      nuevosErrores.name = "Ingresá tu nombre completo (mínimo 2 caracteres)"
    }
    if (!form.username.trim() || form.username.trim().length < 3) {
      nuevosErrores.username = "El nombre de usuario debe tener al menos 3 caracteres"
    }

    if (Object.keys(nuevosErrores).length > 0) {
      setErrores(nuevosErrores)
      toast.error("Revisá los campos marcados en el formulario")
      return
    }

    setGuardando(true)
    try {
      const actualizado = await actualizarPerfil({
        name: form.name.trim(),
        username: form.username.trim(),
      })
      updateUser({
        name: actualizado.name,
        username: actualizado.username,
      })
      toast.success("Perfil actualizado correctamente")
      navigate(-1)
    } catch (err) {
      toast.error(err.message || "Error al actualizar el perfil")
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-7 col-lg-6">
          <div className="bg-danger-subtle p-4 p-md-5 rounded-4 shadow-sm">
            <h1 className="fw-bold mb-1">Editar Perfil</h1>
            <p className="text-muted mb-4">
              Modificá tu nombre completo y tu nombre de usuario.
            </p>

            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-3">
                <label className="form-label fw-semibold">Nombre completo</label>
                <input
                  type="text"
                  name="name"
                  className={`form-control rounded-3 ${errores.name ? "is-invalid" : ""}`}
                  value={form.name}
                  onChange={handleChange}
                />
                {errores.name && <div className="invalid-feedback">{errores.name}</div>}
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">Nombre de usuario</label>
                <input
                  type="text"
                  name="username"
                  className={`form-control rounded-3 ${errores.username ? "is-invalid" : ""}`}
                  value={form.username}
                  onChange={handleChange}
                />
                {errores.username && <div className="invalid-feedback">{errores.username}</div>}
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">Email</label>
                <input
                  type="email"
                  className="form-control rounded-3 bg-light text-muted"
                  value={user?.email || ""}
                  disabled
                  readOnly
                />
              </div>

              <div className="mb-4">
                <label className="form-label fw-semibold">Rol</label>
                <input
                  type="text"
                  className="form-control rounded-3 bg-light text-muted"
                  value={user?.rol || ""}
                  disabled
                  readOnly
                />
              </div>

              <div className="d-flex gap-2">
                <button
                  type="submit"
                  disabled={guardando}
                  className="btn btn-danger rounded-pill px-4 fw-semibold flex-grow-1"
                >
                  {guardando ? "Guardando..." : "Guardar cambios"}
                </button>
                <Link to="/recetas" className="btn btn-outline-danger rounded-pill px-4">
                  Cancelar
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}