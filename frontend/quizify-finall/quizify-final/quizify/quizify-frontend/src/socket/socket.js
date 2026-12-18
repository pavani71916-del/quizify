import { io } from "socket.io-client";

let participantKey = sessionStorage.getItem("quizifyParticipantKey");
if (!participantKey) {
  participantKey = `p_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  sessionStorage.setItem("quizifyParticipantKey", participantKey);
}

const socket = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:5000", {
  autoConnect: true,
  transports: ["websocket", "polling"],
  auth: { participantKey }
});

socket.on("connect", () => console.log("Connected to Quizify Socket.IO:", socket.id));
socket.on("disconnect", () => console.log("Disconnected from Quizify Socket.IO"));
export default socket;
