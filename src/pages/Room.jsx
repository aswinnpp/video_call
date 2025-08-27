import React,{useEffect ,useCallback, useState ,useRef  } from "react";
import { useSocket } from "../Providers/Socket";
import { usePeer } from "../Providers/peer";
import ReactPlayer from "react-player"


function RoomPage(){

const [myStreame , setMystreame] = useState(null)
const myVideoRef = useRef(null);
const {socket} = useSocket()
const {peer , createOffer ,aswerCreate ,setRemoteAns} = usePeer()   

const hadleNewUserJoin =useCallback(async (data)=>{
const {email} = data
console.log(email);

const offer = await createOffer()

socket.emit("call-user",{email ,offer})

},[createOffer ,socket]) 

const hadleIncommingCall = useCallback(async (data)=>{
    const {from ,offer} =data
 const ans = await aswerCreate(offer)

 socket.emit("call-accepted", {emai : from , ans})
console.log("sss",from ,offer);

},[aswerCreate ,socket])

const hadleCallAccept = useCallback( async (data)=>{

    const {ans} = data

    await setRemoteAns(ans)

},[setRemoteAns ,socket])

const getUserMediaStreame =useCallback(async ()=>{
  const stream = await navigator.mediaDevices.getUserMedia({audio :true ,video : true}) 
  setMystreame(stream)

},[]) 

useEffect(()=>{
socket.on("user-joined",hadleNewUserJoin)
socket.on("incoming-call",hadleIncommingCall)
socket.on("call-accepted", hadleCallAccept)

return()=>{
    socket.off("user-joined",hadleNewUserJoin)
    socket.off("incoming-call",hadleIncommingCall)
}
   


},[])

useEffect(()=>{
getUserMediaStreame()
},[getUserMediaStreame])


 useEffect(() => {
    if (myStreame && myVideoRef.current) {
      myVideoRef.current.srcObject = myStreame;
    }
  }, [myStreame]);

    return(
        <>
         <h1>Room Page</h1>


  <video
        ref={myVideoRef}
        autoPlay
        playsInline
        muted
        style={{ width: "400px", border: "2px solid black" }}
      />

        
        </>
    )


}


export default RoomPage