import { useEffect, useState } from "react"
import { Link } from "react-router"
import { toast } from "react-toastify"
import { getFavoritos } from "../services/usuarios.service.js"
import { useSession } from "../context/SessionContext.jsx"

export default function Favoritos() {
  const [recetas, setRecetas] = useState([])
  const [chefs, setChefs] = useState([])
  const [loading, setLoading] = useState(true)
  const { toggleRecetaFavorita, toggleChefFavorito } = useSession()

  useEffect(() => {
    setLoading(true)
    getFavoritos()
      .then((data) => {
        setRecetas(data.recetas || [])
        setChefs(data.chefs || [])
      })
      .catch((err) => toast.error(err.message || "Error al cargar favoritos"))
      .finally(() => setLoading(false))
  }, [])

  async function handleQuitarReceta(id) {
    const data = await toggleRecetaFavorita(id)
    if (data?.recetas) setRecetas(data.recetas)
  }

  async function handleQuitarChef(id) {
    const data = await toggleChefFavorito(id)
    if (data?.chefs) setChefs(data.chefs)
  }

  return (
    <div>
      <div className="mb-4">
        <h1 className="display-5 fw-bold text-dark">Mis Favoritos</h1>
        <p className="text-secondary lead">Tus platos y chefs asiáticos guardados.</p>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-danger" role="status" />
        </div>
      ) : (
        <>
          {/* SECCIÓN RECETAS FAVORITAS */}
          <section className="mb-5">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="h4 fw-bold text-danger mb-0">
                <i className="bi bi-heart-fill me-2"></i>Platos favoritos ({recetas.length})
              </h2>
              <Link to="/recetas" className="btn btn-outline-danger btn-sm rounded-pill px-3">
                Explorar recetas
              </Link>
            </div>

            {recetas.length === 0 ? (
              <div className="p-4 bg-white rounded-4 border text-center text-secondary">
                Todavía no agregaste platos a favoritos.
              </div>
            ) : (
              <div className="row row-cols-1 row-cols-md-2 row-cols-lg-4 g-4">
                {recetas.map((item) => (
                  <div className="col" key={item._id}>
                    <div className="card h-100 shadow-sm border-0 rounded-4 overflow-hidden bg-danger-subtle">
                      <img
                        src={item.image}
                        className="card-img-top"
                        alt={item.name}
                        style={{ height: "200px", objectFit: "cover" }}
                      />
                      <div className="card-body d-flex flex-column">
                        <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                          <div className="d-flex flex-wrap gap-1">
                            <span className="btn btn-danger rounded-4 fs-6">{item.country}</span>
                            <span className="btn btn-outline-danger rounded-4 fs-6">{item.category}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleQuitarReceta(item._id)}
                            className="btn btn-light text-danger rounded-circle shadow-sm"
                            title="Quitar de favoritos"
                          >
                            <i className="bi bi-heart-fill"></i>
                          </button>
                        </div>

                        <h5 className="card-title fw-bold text-dark mb-2">{item.name}</h5>
                        <p className="card-text text-muted small mb-3 flex-grow-1">{item.description}</p>

                        <div className="mt-auto d-grid">
                          <Link to={`/recetas/${item._id}`} className="btn btn-outline-danger btn-sm">
                            Detalles del plato
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* SECCIÓN CHEFS FAVORITOS */}
          <section>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="h4 fw-bold text-danger mb-0">
                <i className="bi bi-heart-fill me-2"></i>Chefs favoritos ({chefs.length})
              </h2>
              <Link to="/chefs" className="btn btn-outline-danger btn-sm rounded-pill px-3">
                Explorar chefs
              </Link>
            </div>

            {chefs.length === 0 ? (
              <div className="p-4 bg-white rounded-4 border text-center text-secondary">
                Todavía no agregaste chefs a favoritos.
              </div>
            ) : (
              <div className="row g-4">
                {chefs.map((chef) => (
                  <div key={chef._id} className="col-12 col-sm-6 col-md-4 col-lg-3">
                    <div className="card h-100 border-0 shadow-sm rounded-4 overflow-hidden bg-danger-subtle">
                      <img
                        src={chef.image}
                        alt={chef.name}
                        className="card-img-top"
                        style={{ height: "230px", objectFit: "cover" }}
                      />
                      <div className="card-body d-flex flex-column">
                        <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                          <h5 className="card-title fw-bold mb-0">{chef.name}</h5>
                          <button
                            type="button"
                            onClick={() => handleQuitarChef(chef._id)}
                            className="btn btn-light text-danger rounded-circle shadow-sm"
                            title="Quitar de favoritos"
                          >
                            <i className="bi bi-heart-fill"></i>
                          </button>
                        </div>

                        <p className="mb-1 small">
                          <strong>País:</strong> {chef.country}
                        </p>
                        <p className="mb-1 small">
                          <strong>Especialidad:</strong> {chef.specialty}
                        </p>
                        <p className="mb-0 small">
                          <strong>Estrellas Michelin:</strong> {chef.stars}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}