import React, { useEffect, useCallback, useState, useRef } from "react";
import { useSocket } from "../Providers/Socket";
import { usePeer } from "../Providers/peer";

function RoomPage() {
  const [myStream, setMyStream] = useState(null);
  const [remoteEmailId, setRemoteEmailId] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);

  const myVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);

  const { socket } = useSocket();
  const {
    peer,
    createOffer,
    aswerCreate,
    setRemoteAns,
    sendStream,
  } = usePeer();

  
  const handleNewUserJoin = useCallback(
    async ({ email }) => {
   
      const offer = await createOffer();
      socket.emit("call-user", { email, offer });
      setRemoteEmailId(email);
    },
    [createOffer, socket]
  );


  const handleIncomingCall = useCallback(
    async ({ from, offer }) => {
   ;
      const ans = await aswerCreate(offer);
      socket.emit("call-accepted", { email: from, ans });
      setRemoteEmailId(from);
    },
    [aswerCreate, socket]
  );

  
  const handleCallAccept = useCallback(
    async ({ ans }) => {
    
      if (peer.signalingState !== "have-local-offer") {
      
        return;
      }
      await setRemoteAns(ans);
    },
    [setRemoteAns, peer]
  );


  const getUserMediaStream = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: true,
      });
      setMyStream(stream);
    } catch (err) {
      console.error("❌ Error accessing media devices:", err);
    }
  }, []);


  const handleNegotiation = useCallback(async () => {
    if (!remoteEmailId) return;
    const offer = await createOffer();
    socket.emit("call-user", { email: remoteEmailId, offer });
  }, [createOffer, remoteEmailId, socket]);


  useEffect(() => {
    peer.onicecandidate = (event) => {
      if (event.candidate) {
        
        socket.emit("ice-candidate", {
          email: remoteEmailId,
          candidate: event.candidate,
        });
      }
    };
  }, [peer, socket, remoteEmailId]);

  
  useEffect(() => {
    socket.on("ice-candidate", async ({ candidate }) => {
      try {
        if (candidate) {
          await peer.addIceCandidate(new RTCIceCandidate(candidate));
          
        }
      } catch (err) {
     
      }
    });

    return () => {
      socket.off("ice-candidate");
    };
  }, [peer, socket]);

 
  useEffect(() => {
    socket.on("user-joined", handleNewUserJoin);
    socket.on("incoming-call", handleIncomingCall);
    socket.on("call-accepted", handleCallAccept);

    return () => {
      socket.off("user-joined", handleNewUserJoin);
      socket.off("incoming-call", handleIncomingCall);
      socket.off("call-accepted", handleCallAccept);
    };
  }, [socket, handleNewUserJoin, handleIncomingCall, handleCallAccept]);

  
  useEffect(() => {
    getUserMediaStream();
  }, [getUserMediaStream]);

  
  useEffect(() => {
    if (myStream && myVideoRef.current) {
    
      myVideoRef.current.srcObject = myStream;
      sendStream(myStream);
    }
  }, [myStream, sendStream]);


  useEffect(() => {
    peer.ontrack = (event) => {
      
      setRemoteStream(event.streams[0]);
    };
  }, [peer]);

  useEffect(() => {
    if (remoteStream && remoteVideoRef.current) {
      console.log("🎥 Setting remote stream");
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  useEffect(() => {
    peer.addEventListener("negotiationneeded", handleNegotiation);
    return () => {
      peer.removeEventListener("negotiationneeded", handleNegotiation);
    };
  }, [peer, handleNegotiation]);

  return (
    <>
      <h1>Room Page</h1>
      <h2>Remote: {remoteEmailId}</h2>

      <video
        ref={myVideoRef}
        autoPlay
        playsInline
        muted
        style={{ width: "100px", border: "2px solid black" , marginTop :"100px" ,zIndex :"1000"  }}
      />

      <video
        ref={remoteVideoRef}
        autoPlay
        playsInline
        style={{
          width: "700px",
          border: "2px solid red",
          marginLeft: "10px",
        }}
      />
    </>
  );
}

export default RoomPage;
