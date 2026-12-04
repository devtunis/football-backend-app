
 
let HandelConnect = (io,socket ,onlineUsers,offLineUsers)=>{


    if(!socket.data){
        socket.emit("auth_error",{reason: "TOKEN_EXPIRED"})
        return
    }

 



    const anyy = socket.data // here by username this anny


    if(anyy){

    console.log("connected ⚡",socket.id)

     if(!onlineUsers.has(anyy)){
             onlineUsers.set(socket.data , [])

      }


      offLineUsers.set(socket.id , anyy)
      onlineUsers.get(anyy).push({
         socktId : socket.id ,
        // img:socket.data2.img

        }

        )

    
      console.log(onlineUsers,"✅","accept")








      io.emit("online",[...onlineUsers].map((item)=>({key:item[0],value:item[1]})))

}
}

let  HandelDisconnect = (io,socket,onlineUsers,offLineUsers)=>{

         const username = offLineUsers.get(socket.id);
         if(!username) return;
         const sockets = onlineUsers.get(username) || [];
         const newSockets = sockets.filter(id => id.socktId !== socket.id)
         newSockets.length === 0 ?  
         onlineUsers.delete(username) : 
         onlineUsers.set(username,newSockets) 
         offLineUsers.delete(socket.id)
         io.emit("online",[...onlineUsers].map((item)=>({key:item[0],value:item[1]})))
         console.log("disconnect:", socket.id);
       
          
}

export {HandelConnect,HandelDisconnect}
