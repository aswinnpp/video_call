import express from "express";
import bodyParser from "body-parser";

import { Server } from "socket.io";

const app = express();

const io = new Server({ cors: true });

app.use(bodyParser.json());

const emailToSocketMapping = new Map();
const socketToEmailMapping = new Map()

io.on("connection", (socket) => {
  socket.on("join-room", (data) => {
    const { roomId, email } = data;

    console.log("email", email, "roomid", roomId);

    emailToSocketMapping.set(email, socket.id);
   socketToEmailMapping.set(socket.id , email)
    
    socket.join(roomId);

    socket.emit("joined-room", { roomId });
    socket.broadcast.to(roomId).emit("user-joined", { email });
  });
   socket.on("call-user", (data)=>{
    const {offer , email} =data
    const socketId = emailToSocketMapping.get(email)
    const fromEmail = socketToEmailMapping.get(socket.id)

    socket.to(socketId).emit("incoming-call",{from :fromEmail ,offer})

   })

   socket.on("call-accepted", (data)=>{
    const {email , ans} = data

    const socketId = emailToSocketMapping.get(email)
    socket.to(socketId).emit("call-accepted" ,{ans})

   })
});

app.listen(3000);
io.listen(8001);
