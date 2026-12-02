import { createContext, useContext, useEffect, useState } from "react"
import { toast } from "react-toastify"
import {
  getFavoritos,
  toggleFavoritoReceta as apiToggleReceta,
  toggleFavoritoChef as apiToggleChef,
} from "../services/usuarios.service.js"

const SessionContext = createContext()

export function useSession() {
  return useContext(SessionContext)
}

function normalizarIds(lista = []) {
  if (!Array.isArray(lista)) return []
  return lista
    .map((item) => (item && typeof item === "object" ? item._id : item))
    .filter(
      (id) =>
        id !== null &&
        id !== undefined &&
        String(id).trim() !== "" &&
        String(id) !== "null" &&
        String(id) !== "undefined"
    )
    .map(String)
}

export function SessionProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user")
    return saved ? JSON.parse(saved) : null
  })

  const [token, setToken] = useState(() => localStorage.getItem("token") || null)
  const [favoritosRecetas, setFavoritosRecetas] = useState([])
  const [favoritosChefs, setFavoritosChefs] = useState([])

  useEffect(() => {
    if (!token) {
      setFavoritosRecetas([])
      setFavoritosChefs([])
      return
    }

    getFavoritos()
      .then((data) => {
        setFavoritosRecetas(normalizarIds(data.favoritosRecetas))
        setFavoritosChefs(normalizarIds(data.favoritosChefs))
      })
      .catch(() => {
        setFavoritosRecetas([])
        setFavoritosChefs([])
      })
  }, [token])

  function login(userData) {
    setUser(userData)
    setToken(userData.token)
    localStorage.setItem("user", JSON.stringify(userData))
    localStorage.setItem("token", userData.token)
  }

  function updateUser(datosActualizados) {
    setUser((prev) => {
      if (!prev) return prev
      const actualizado = { ...prev, ...datosActualizados }
      localStorage.setItem("user", JSON.stringify(actualizado))
      return actualizado
    })
  }

  function logout() {
    setUser(null)
    setToken(null)
    setFavoritosRecetas([])
    setFavoritosChefs([])
    localStorage.removeItem("user")
    localStorage.removeItem("token")
  }

  function isAdmin() {
    return user?.rol === "admin" || user?.rol === "superadmin"
  }

  function isSuperAdmin() {
    return user?.rol === "superadmin"
  }

  function esRecetaFavorita(id) {
    return favoritosRecetas.includes(String(id))
  }

  function esChefFavorito(id) {
    return favoritosChefs.includes(String(id))
  }

  async function toggleRecetaFavorita(id) {
    try {
      const yaEstaba = esRecetaFavorita(id)
      const data = await apiToggleReceta(id)
      setFavoritosRecetas(normalizarIds(data.favoritosRecetas))
      toast.success(yaEstaba ? "Receta quitada de favoritos" : "Receta agregada a favoritos")
      return data
    } catch (error) {
      toast.error(error.message || "Error al actualizar favoritos")
    }
  }

  async function toggleChefFavorito(id) {
    try {
      const yaEstaba = esChefFavorito(id)
      const data = await apiToggleChef(id)
      setFavoritosChefs(normalizarIds(data.favoritosChefs))
      toast.success(yaEstaba ? "Chef quitado de favoritos" : "Chef agregado a favoritos")
      return data
    } catch (error) {
      toast.error(error.message || "Error al actualizar favoritos")
    }
  }

  return (
    <SessionContext.Provider
      value={{
        user,
        token,
        login,
        updateUser,
        logout,
        isAdmin,
        isSuperAdmin,
        favoritosRecetas,
        favoritosChefs,
        esRecetaFavorita,
        esChefFavorito,
        toggleRecetaFavorita,
        toggleChefFavorito,
      }}
    >
      {children}
    </SessionContext.Provider>
  )
}