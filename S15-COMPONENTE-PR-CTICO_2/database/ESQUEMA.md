# Esquema de la base de datos - EventPro

Base de datos: **MongoDB** (MongoDB Atlas en la nube)
Nombre de la base: `eventpro`

Se usan dos colecciones. Cada evento se relaciona con el usuario que lo creo mediante el campo `owner` (referencia al `_id` del usuario).

---

## Coleccion: `users`

Almacena los usuarios que se autentican en el sistema.

| Campo      | Tipo     | Reglas                                      |
|------------|----------|---------------------------------------------|
| _id        | ObjectId | Generado automaticamente por MongoDB        |
| name       | String   | Obligatorio, minimo 3 caracteres            |
| email      | String   | Obligatorio, unico, en minusculas           |
| password   | String   | Obligatorio, encriptado con bcrypt (nunca en texto plano) |
| createdAt  | Date     | Automatico (timestamps)                     |
| updatedAt  | Date     | Automatico (timestamps)                     |

---

## Coleccion: `events`

Entidad principal del CRUD. Cada documento es un evento.

| Campo       | Tipo     | Reglas                                                        |
|-------------|----------|--------------------------------------------------------------|
| _id         | ObjectId | Generado automaticamente por MongoDB                         |
| title       | String   | Obligatorio                                                  |
| description | String   | Obligatorio                                                  |
| category    | String   | Obligatorio. Valores: Conferencia, Taller, Concierto, Deportivo, Social, Otro |
| location    | String   | Obligatorio                                                  |
| date        | Date     | Obligatorio                                                  |
| capacity    | Number   | Obligatorio, minimo 1                                        |
| status      | String   | Valores: Programado, En curso, Finalizado, Cancelado        |
| owner       | ObjectId | Referencia al usuario creador (relacion con `users`)        |
| createdAt   | Date     | Automatico (timestamps)                                      |
| updatedAt   | Date     | Automatico (timestamps)                                      |

---

## Relacion

```
users (1) ──────< (N) events
   _id                owner
```

Un usuario puede tener muchos eventos. Cada evento pertenece a un solo usuario.
Esta relacion permite que cada usuario vea y administre unicamente sus propios eventos.
