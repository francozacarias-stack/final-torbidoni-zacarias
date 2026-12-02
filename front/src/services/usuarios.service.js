import { apiFetch } from "./api.service.js"

export function loginUsuario(credenciales) {
  return apiFetch("/usuarios/login", {
    method: "POST",
    body: JSON.stringify(credenciales),
  })
}

export function registrarUsuario(datos) {
  return apiFetch("/usuarios", {
    method: "POST",
    body: JSON.stringify(datos),
  })
}

export function getUsuarios() {
  return apiFetch("/usuarios")
}

export function asignarRolUsuario(id, rol) {
  return apiFetch(`/usuarios/${id}/rol`, {
    method: "PATCH",
    body: JSON.stringify({ rol }),
  })
}

export function actualizarPerfil(datos) {
  return apiFetch("/usuarios/perfil", {
    method: "PATCH",
    body: JSON.stringify(datos),
  })
}

export function getFavoritos() {
  return apiFetch("/usuarios/favoritos")
}

export function toggleFavoritoReceta(id) {
  return apiFetch(`/usuarios/favoritos/recetas/${id}`, {
    method: "POST",
  })
}

export function toggleFavoritoChef(id) {
  return apiFetch(`/usuarios/favoritos/chefs/${id}`, {
    method: "POST",
  })
}