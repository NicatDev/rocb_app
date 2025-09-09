const socketIo = require('socket.io');

const onlineUsers = new Map();

const socketServer = (server) => {
    const io = socketIo(server, {
        cors: {
            origin: '*'
        }
    });

    io.on('connection', (socket) => {
        console.log(`${socket.id} connected`);

        io.emit('online_users', { users: Array.from(onlineUsers.keys()) });

        socket.on('join', (userId) => {
            onlineUsers.set(userId, socket.id);
            io.emit('online_users', { users: Array.from(onlineUsers.keys()) });
        })


        socket.on('send_message', ({ senderId, message, receiverId }) => {
            if (onlineUsers.has(receiverId)) {
                io.to(onlineUsers.get(receiverId)).emit('receive_message', {
                    senderId,
                    message,
                    isNew: true
                })
            }

            else {
                // TODO: Save message in DB
            }
        })


        socket.on('disconnect', () => {
            console.log("Client disconnected.")
            onlineUsers.forEach((val, key) => {
                if (val === socket.id) {
                    onlineUsers.delete(key)
                }
            });

            io.emit('online_users', { users: Array.from(onlineUsers.keys()) });
        })
    })
}

module.exports = socketServer;