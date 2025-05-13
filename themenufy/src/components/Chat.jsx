import React, { useEffect, useState } from "react";
import { io } from "socket.io-client";

const socket = io("http://localhost:5000");

const Chat = () => {
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);

  useEffect(() => {
    socket.on("receiveMessage", (msg) => {
      setChat((prev) => [...prev, msg]);
    });

    return () => socket.off("receiveMessage");
  }, []);

  const sendMessage = () => {
    if (message.trim()) {
      socket.emit("sendMessage", message);
      setMessage("");
    }
  };

  return (
    <div className="fixed bottom-5 right-5 w-80 bg-white rounded shadow-lg p-4">
      <h2 className="font-bold mb-2">💬 Chat</h2>
      <div className="h-48 overflow-y-auto border p-2 mb-2">
        {chat.map((msg, i) => (
          <div key={i} className="text-sm text-gray-700 mb-1">
            {msg}
          </div>
        ))}
      </div>
      <div className="flex">
        <input
          type="text"
          className="flex-1 border px-2 py-1 text-sm"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type message..."
        />
        <button
          className="ml-2 px-3 py-1 bg-blue-500 text-white text-sm rounded"
          onClick={sendMessage}
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default Chat;
