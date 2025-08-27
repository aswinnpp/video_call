
import {Routes ,Route} from "react-router-dom"
import Homepage from "./pages/Homepage";
import { SocketProvider } from "./Providers/Socket";
import RoomPage from "./pages/Room";
import { PeerProvider } from "./Providers/peer";

function App() {

  

  return (
   <><PeerProvider>

    <SocketProvider>
   <Routes>
    
    <Route path="/" element={<Homepage />}/> 
    <Route path="/room/:roomid" element={<RoomPage/>}/> 

   </Routes>
    </SocketProvider>

   </PeerProvider>
   
   
   </>
  );
}

export default App;
