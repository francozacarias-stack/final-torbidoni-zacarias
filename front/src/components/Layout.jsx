import { Link, Outlet, useNavigate } from "react-router"
import { useSession } from "../context/SessionContext.jsx"

export default function Layout() {
  const { user, logout, isSuperAdmin, favoritosRecetas, favoritosChefs } = useSession()
  const navigate = useNavigate()
  const totalFavoritos = favoritosRecetas.length + favoritosChefs.length

  function handleLogout() {
    logout()
    navigate("/login")
  }

  return (
    <div className="bg-light min-vh-100">
      <nav className="navbar navbar-recetas mb-4 bg-danger-subtle shadow-sm py-3">
        <div className="container">
          <div className="row w-100 align-items-center g-0">
            <div className="col-5 d-flex justify-content-start gap-2">
              {user && (
                <>
                  <Link to="/recetas" className="btn btn-outline-danger rounded-pill px-4 text-nowrap">
                    Recetas
                  </Link>
                  <Link to="/chefs" className="btn btn-outline-danger rounded-pill px-4 text-nowrap">
                    Chefs
                  </Link>
                  <Link to="/favoritos" className="btn btn-outline-danger rounded-pill px-4 text-nowrap">
                    <i className="bi bi-heart-fill me-1"></i>
                    Favoritos{totalFavoritos > 0 ? ` (${totalFavoritos})` : ""}
                  </Link>
                </>
              )}
            </div>

            <div className="col-2 d-flex justify-content-center">
              <div className="col-10 col-md-8 col-lg-7 col-xl-6 text-center">
                <Link to="/">
                  <img src="/img/recetas-de-asia-logo.png" className="img-fluid" alt="Logo" />
                </Link>
              </div>
            </div>

            <div className="col-5 d-flex justify-content-end align-items-center gap-2">
              {user ? (
                <>
                  {isSuperAdmin() && (
                    <Link to="/usuarios" className="btn btn-danger rounded-pill px-4 text-nowrap">
                      <i className="bi bi-people me-1"></i>Usuarios
                    </Link>
                  )}
                  <Link
                    to="/perfil"
                    title="Editar mi perfil"
                    className="btn bg-white text-danger border border-danger rounded-pill px-4 text-nowrap"
                  >
                    {user.username} ({user.rol})
                  </Link>
                  <button onClick={handleLogout} className="btn btn-outline-danger rounded-pill px-4 text-nowrap">
                    Salir
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="btn btn-outline-danger rounded-pill px-4 text-nowrap">
                    Ingresar
                  </Link>
                  <Link to="/register" className="btn btn-danger rounded-pill px-4 text-nowrap">
                    Registrarse
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="container pb-5">
        <Outlet />
      </main>
    </div>
  )
}