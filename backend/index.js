const express = require('express')
const cors = require('cors')
const path = require('path')
const authRoutes = require('./routes/auth')
const itemRoutes = require('./routes/items')

const app = express()
const PORT = 3000

app.use(cors())
app.use(express.json())
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

app.use('/api', authRoutes)
app.use('/api', itemRoutes)

app.use((req, res) => {
  res.status(404).json({ status: 'error', message: 'ไม่พบ API เส้นทางนี้', data: null })
})

if (require.main === module) {
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`))
}

module.exports = app
