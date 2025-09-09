require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const http = require('http');
const cors = require('cors');

const userRoutes = require('./src/routes/userRoutes');
const postRoutes = require('./src/routes/postRoutes');
const notificationRoutes = require('./src/routes/notificationRoutes');
const socketServer = require('./src/services/socket.io/socket');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.static('./public'))
app.use(express.json());

socketServer(server);

app.use('/api/users', userRoutes);

app.use('/api/posts', postRoutes);

app.use('/api/notifications', notificationRoutes);

mongoose.connect(process.env.MONGODB_URI.toString(), { dbName: 'ROCB' })
    .then(() => server.listen(PORT, () => console.log(`Server is listening on port ${PORT}`)))
    .catch((err) => console.log(err));


