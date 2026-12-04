import { verifyJWTComingSocket } from "./verifytoken.js";
import * as cookie from "cookie"
export const useAuth =  (socket,next)=>{

 
    const cookieHeader = socket?.handshake?.headers?.cookie
    if(!cookieHeader) return next(new Error("Missing cookies"));
    
    const HeaderCookies = cookie?.parseCookie(cookieHeader) // we can achieve this by split but   somtimes the order of refreshToken and the acces token not the same   
  
    if(!HeaderCookies)  return next(new Error("missing cookies"))
  

    const verify = verifyJWTComingSocket(HeaderCookies.token)
    if(verify ==="missing token")    return next(new Error("invalid token"))


     
    

    socket.data  = verify.user_name || null
    socket.data2  = verify|| null

    next()


}
