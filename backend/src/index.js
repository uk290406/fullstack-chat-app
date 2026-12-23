import express from "express"
import dotenv from "dotenv"
import cookieParser from "cookie-parser"
import { connectDB } from "./lib/db.js"
import cors from "cors"
import path from "path"
import { fileURLToPath } from "node:url"
import {app, server} from "./lib/socket.js"

import authRoutes from "./routes/auth.route.js"
import messageRoutes from "./routes/message.routes.js"

dotenv.config({ path: fileURLToPath(new URL("../.env", import.meta.url)) })

const PORT = process.env.PORT
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..")
const frontendDist = path.join(projectRoot, "frontend", "vite-project", "dist")

app.use(express.json({ limit: "10mb" }))
app.use(cookieParser())
app.use(cors({
    origin:"http://localhost:5173",
    credentials: true

}))
app.use("/api/auth", authRoutes)
app.use("/api/messages", messageRoutes)

if(process.env.NODE_ENV === "production"){
    app.use(express.static(frontendDist))

    app.get("/{*splat}", (req,res) =>{
        res.sendFile(path.join(frontendDist, "index.html"))
    })
}

connectDB().then(() => {
    server.listen(PORT, () => {
    console.log("server is running on PORT:" + PORT)
    })
}).catch((error) => {
    console.error("Server was not started:", error.message)
    process.exit(1)
})

