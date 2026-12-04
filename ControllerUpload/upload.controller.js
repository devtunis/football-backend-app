import cp from "node:child_process"
import path from "node:path";
import { fileURLToPath } from "node:url";
import User from "../Models/User";
import refresh_token from "../Models/refresh_tokens";
import Reels from "../ReelsModels/Reels";
import { writeFile } from 'node:fs/promises';
import { readFile } from "node:fs/promises";


function Producer(BrokerMessages,payload){
   
    BrokerMessages.send(payload)
}

  

const pathLine = path.join(fileURLToPath(import.meta.url),"../../BrokerMessageJob/broker.js")
const Broker = cp.fork(pathLine);



let userOnlineUsers = null 
let useSocket  = null
let userId = null

function ListenWorkerResult(){


 Broker.on("message",async(message)=>{
       console.log(message.result,"test",userId.id)
    let oldData = "";

try {
    oldData = await readFile("example.txt", "utf8");
} catch (error) {
    if (error.code !== "ENOENT") throw error;
}const newData = oldData + message.result + "\n";

await writeFile("example.txt", newData);
       
    const UpdateReelsCategorie = await Reels.findOneAndUpdate({
    roomId : message.stream.roomId,
    videoId:message.stream.videoId,
    userId:userId.id
    },{
    $set:{
        categorie : message.result ,
        status:message.status
    }
    },{returnDocument:"after"})
   
    if(UpdateReelsCategorie){
        console.log("success change categorie")
    }
    let ListIdUser = userOnlineUsers.get(message.stream.name) || []
     
    if(ListIdUser.length>0){
   
        for (const item of ListIdUser) {
        useSocket.to(item.socktId).emit("updateProgress", message);
    }
    } 
 
 })

}
 

ListenWorkerResult()


export  const uploadController = (onlineUsers,io) => {
    return async (req,res)=>{
    const {videoId,roomId,img} = req.body 
 
     useSocket = io 
     userOnlineUsers = onlineUsers
     userId = req.user

    
    Producer(Broker,{name:req.user.user_name,videoId,roomId,img })
    
    return res.status(200).json({status :"Processing"})
    }
  
    
 

}
