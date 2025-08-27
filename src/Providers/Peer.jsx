import React, { useMemo, useEffect ,useState, useCallback } from "react";

const PeerContext = React.createContext();

export const usePeer = () => React.useContext(PeerContext);

export const PeerProvider = ({ children }) => {
  const[ remoteStrem , setRemoteStrem] = useState(null)
  const peer = useMemo(
    () =>
      new RTCPeerConnection({
        iceServers: [
          {
            urls: [
              "stun:stun.l.google.com:19302",
              "stun:global.stun.twilio.com:3478",
            ],
          },
        ],
      }),
    []
  );

  const createOffer = async () => {
    const offer = await peer.createOffer();
    await peer.setLocalDescription(offer);
    return offer;
  };

  const aswerCreate = async (offer) =>{
    await peer.setRemoteDescription(offer)
    const answer = await peer.createAnswer();
await peer.setLocalDescription(answer);
return answer;
  }

  const setRemoteAns = async(ans)=>{
await peer.setRemoteDescription(ans)


  }


const sendStream = async (stream) => {
  if (!peer) return;

  stream.getTracks().forEach((track) => {
    const alreadyAdded = peer.getSenders().some(sender => sender.track === track);
    if (!alreadyAdded) {
      peer.addTrack(track, stream);
    }
  });
};

 const handleTrackEvent= useCallback((ev)=>{
const streams = ev.streams
      setRemoteStrem(streams[0])
 },[])


 
  useEffect(()=>{
    peer.addEventListener("track" , handleTrackEvent)


    return ()=>{
      peer.removeEventListener("track",handleTrackEvent)

    }
  },[peer,handleTrackEvent])

  return (
    <PeerContext.Provider value={{ peer, createOffer, aswerCreate,setRemoteAns ,sendStream,remoteStrem}}>
      {children}
    </PeerContext.Provider>
  );
};
