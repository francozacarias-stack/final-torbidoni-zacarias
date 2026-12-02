import { Router } from "express"
import * as usuarioController from "../controllers/usuarios.api.controller.js"
import { validateRol, validateToken } from "../../middlewares/auth.middleware.js"
import { usuarioValidate } from "../../middlewares/validate.middleware.js"

const router = Router()

router.get("/api/usuarios", [validateToken, validateRol(["superadmin"])], usuarioController.getUsuarios)
router.post("/api/usuarios", [usuarioValidate], usuarioController.saveUser)
router.post("/api/usuarios/login", [], usuarioController.login)
router.post("/api/usuarios/asignar", [validateToken, validateRol(["superadmin"])], usuarioController.asignarRol)
router.patch("/api/usuarios/perfil", [validateToken], usuarioController.actualizarPerfil)
router.patch("/api/usuarios/:id/rol", [validateToken, validateRol(["superadmin"])], usuarioController.cambiarRol)
router.post("/api/usuarios/reset", [validateToken, validateRol(["superadmin"])], usuarioController.reset)

router.get("/api/usuarios/favoritos", [validateToken], usuarioController.getFavoritos)
router.post("/api/usuarios/favoritos/recetas/:id", [validateToken], usuarioController.toggleFavoritoReceta)
router.post("/api/usuarios/favoritos/chefs/:id", [validateToken], usuarioController.toggleFavoritoChef)

export default router