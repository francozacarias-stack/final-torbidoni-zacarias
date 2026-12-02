import { ObjectId, MongoClient } from "mongodb"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import dotenv from "dotenv"

dotenv.config()

const client = new MongoClient(process.env.MONGO_URI)
const db = client.db(process.env.DB_NAME)

export async function getUsers() {
    const usuarios = await db.collection("usuarios").find({}, { projection: { password: 0 } }).toArray()
    return usuarios
}

export async function saveUser(usuario) {
    const existe = await db.collection("usuarios").findOne({ email: usuario.email })
    if (existe) throw new Error("El email ya está registrado")

    usuario.password = await bcrypt.hash(usuario.password, 10)
    delete usuario.passwordConfirm
    if (!usuario.rol) usuario.rol = "user"
    usuario.favoritosRecetas = []
    usuario.favoritosChefs = []

    await db.collection("usuarios").insertOne(usuario)
    const { password, ...usuarioSinPassword } = usuario
    return usuarioSinPassword
}

export async function login(usuario) {
    const usuarioDB = await db.collection("usuarios").findOne({ email: usuario.email })
    if (!usuarioDB) throw new Error("Usuario o contraseña incorrectos")

    const ok = await bcrypt.compare(usuario.password, usuarioDB.password)
    if (!ok) throw new Error("Usuario o contraseña incorrectos")

    const token = jwt.sign({
        _id: usuarioDB._id,
        email: usuarioDB.email,
        name: usuarioDB.name,
        username: usuarioDB.username,
        rol: usuarioDB.rol
    }, process.env.JWT_SECRET, { expiresIn: "2h" })

    return {
        _id: usuarioDB._id,
        email: usuarioDB.email,
        name: usuarioDB.name,
        username: usuarioDB.username,
        rol: usuarioDB.rol,
        token: token
    }
}

export async function asignarRol(datos) {
    const { email, rol } = datos
    await db.collection("usuarios").updateOne(
        { email },
        { $set: { rol } }
    )
    return { email, rol }
}

export async function reset(usuario) {
    const passwordHasheada = await bcrypt.hash("123456", 10)
    await db.collection("usuarios").updateOne(
        { email: usuario.email },
        { $set: { password: passwordHasheada } }
    )
    return usuario
}

export async function cambiarRolPorId(id, rol) {
    const result = await db.collection("usuarios").updateOne(
        { _id: new ObjectId(id) },
        { $set: { rol } }
    )
    if (result.matchedCount === 0) return null
    return await db.collection("usuarios").findOne(
        { _id: new ObjectId(id) },
        { projection: { password: 0 } }
    )
}

export async function actualizarPerfil(userId, { name, username }) {
    const uId = new ObjectId(userId)
    const nombreLimpio = String(name || "").trim()
    const usernameLimpio = String(username || "").trim()

    if (!nombreLimpio || nombreLimpio.length < 2) {
        throw new Error("El nombre completo debe tener al menos 2 caracteres")
    }
    if (!usernameLimpio || usernameLimpio.length < 3) {
        throw new Error("El nombre de usuario debe tener al menos 3 caracteres")
    }

    const usernameEnUso = await db.collection("usuarios").findOne({
        username: usernameLimpio,
        _id: { $ne: uId }
    })
    if (usernameEnUso) {
        throw new Error("Ese nombre de usuario ya está en uso")
    }

    const result = await db.collection("usuarios").updateOne(
        { _id: uId },
        {
            $set: {
                name: nombreLimpio,
                username: usernameLimpio
            }
        }
    )

    if (result.matchedCount === 0) throw new Error("Usuario no encontrado")

    return await db.collection("usuarios").findOne(
        { _id: uId },
        { projection: { password: 0 } }
    )
}

export async function getFavoritos(userId) {
    const resultado = await db.collection("usuarios").aggregate([
        { $match: { _id: new ObjectId(userId) } },
        {
            $lookup: {
                from: "platos",
                let: {
                    favRecetasIds: {
                        $map: {
                            input: { $ifNull: ["$favoritosRecetas", []] },
                            as: "id",
                            in: { $toString: "$$id" }
                        }
                    }
                },
                pipeline: [
                    {
                        $match: {
                            $expr: {
                                $and: [
                                    { $in: [{ $toString: "$_id" }, "$$favRecetasIds"] },
                                    { $ne: ["$eliminado", true] }
                                ]
                            }
                        }
                    }
                ],
                as: "recetas"
            }
        },
        {
            $lookup: {
                from: "chefs",
                let: {
                    favChefsIds: {
                        $map: {
                            input: { $ifNull: ["$favoritosChefs", []] },
                            as: "id",
                            in: { $toString: "$$id" }
                        }
                    }
                },
                pipeline: [
                    {
                        $match: {
                            $expr: {
                                $and: [
                                    { $in: [{ $toString: "$_id" }, "$$favChefsIds"] },
                                    { $ne: ["$eliminado", true] }
                                ]
                            }
                        }
                    }
                ],
                as: "chefs"
            }
        },
        {
            $project: {
                _id: 0,
                favoritosRecetas: "$recetas._id",
                favoritosChefs: "$chefs._id",
                recetas: 1,
                chefs: 1
            }
        }
    ]).toArray()

    const data = resultado[0] || { favoritosRecetas: [], favoritosChefs: [], recetas: [], chefs: [] }

    await db.collection("usuarios").updateOne(
        { _id: new ObjectId(userId) },
        {
            $set: {
                favoritosRecetas: data.favoritosRecetas,
                favoritosChefs: data.favoritosChefs
            }
        }
    )

    return data
}

export async function toggleFavoritoReceta(userId, recetaId) {
    const uId = new ObjectId(userId)
    const rId = new ObjectId(recetaId)

    const usuario = await db.collection("usuarios").findOne({ _id: uId })
    if (!usuario) throw new Error("Usuario no encontrado")

    const yaExiste = (usuario.favoritosRecetas || []).some(id => String(id) === String(rId))

    if (yaExiste) {
        await db.collection("usuarios").updateOne(
            { _id: uId },
            { $pull: { favoritosRecetas: { $in: [rId, String(rId)] } } }
        )
    } else {
        await db.collection("usuarios").updateOne(
            { _id: uId },
            { $addToSet: { favoritosRecetas: rId } }
        )
    }

    return await getFavoritos(userId)
}

export async function toggleFavoritoChef(userId, chefId) {
    const uId = new ObjectId(userId)
    const cId = new ObjectId(chefId)

    const usuario = await db.collection("usuarios").findOne({ _id: uId })
    if (!usuario) throw new Error("Usuario no encontrado")

    const yaExiste = (usuario.favoritosChefs || []).some(id => String(id) === String(cId))

    if (yaExiste) {
        await db.collection("usuarios").updateOne(
            { _id: uId },
            { $pull: { favoritosChefs: { $in: [cId, String(cId)] } } }
        )
    } else {
        await db.collection("usuarios").updateOne(
            { _id: uId },
            { $addToSet: { favoritosChefs: cId } }
        )
    }

    return await getFavoritos(userId)
}