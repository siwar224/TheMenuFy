import { io } from "socket.io-client";
const socket = io("http://localhost:5000");

socket.emit("joinChat", { userId, chatId });

socket.on("receiveMessage", (msg) => {
  console.log("Message reçu :", msg);
});
