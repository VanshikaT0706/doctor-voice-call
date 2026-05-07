const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*"
    }
});

app.use(express.static(path.join(__dirname, "public")));

io.on("connection", (socket) => {

    console.log("User Connected");

    socket.on("join-room", (roomId) => {

        socket.join(roomId);

        socket.to(roomId).emit("user-connected");
    });

    socket.on("offer", (data) => {

        socket.to(data.roomId).emit("offer", data.offer);
    });

    socket.on("answer", (data) => {

        socket.to(data.roomId).emit("answer", data.answer);
    });

    socket.on("ice-candidate", (data) => {

        socket.to(data.roomId).emit("ice-candidate", data.candidate);
    });

    socket.on("disconnect", () => {

        console.log("User Disconnected");
    });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {

    console.log(`Server running on port ${PORT}`);
});