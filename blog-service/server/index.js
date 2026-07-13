const app = require('./app')
const { testConnection } = require('./config/db')

const PORT = process.env.PORT || 3002

async function start() {
  await testConnection()
  app.listen(PORT, () => {
    console.log(`Blog service corriendo en http://localhost:${PORT}`)
  })
}

start()