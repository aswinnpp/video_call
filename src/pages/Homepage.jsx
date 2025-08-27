import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";
import { useSocket } from "../Providers/Socket";

function Homepage() {
  const { socket } = useSocket();
  const [email, setEmail] = useState("");
  const [roomId, setRoomId] = useState("");
  const navigate = useNavigate();

  const handleJoined = useCallback(
    ({ roomId }) => {
      console.log(roomId);

      navigate(`/room/${roomId}`);
    },
    [navigate]
  );

  useEffect(() => {
    socket.on("joined-room", handleJoined);

    return () => {
      socket.off("joined-room", handleJoined);
    };
  }, [socket]);

  const handleJoin = () => {
    socket.emit("join-room", { email, roomId });
  };

  return (
    <div className="form-container">
      <input
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
        }}
        type="email"
        placeholder="Enter Email"
        className="input-box"
      />
      <input
        value={roomId}
        onChange={(e) => {
          setRoomId(e.target.value);
        }}
        type="text"
        placeholder="Enter Room Code"
        className="input-box"
      />
      <button onClick={handleJoin} className="btn">
        Enter Room
      </button>
    </div>
  );
}

export default Homepage;
