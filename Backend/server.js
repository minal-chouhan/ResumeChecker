require("dotenv").config()
const app = require("./src/app")
const connectoDB = require("./src/config/database")

connectoDB()

const PORT = process.env.PORT || 3000
const HOST = process.env.HOST || '127.0.0.1'

app.listen(PORT, HOST, ()=>{
    console.log(`Server is running on http://${HOST}:${PORT}`)
})