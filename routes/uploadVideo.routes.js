import express from "express"
import { uploadController } from "../ControllerUpload/upload.controller.js"
import {uploadVideoController} from "../ControllerUpload/uploadVideo.controller.js"
import { getVideoController } from "../ControllerUpload/getvideos.controller.js"
 
const router = express.Router()


export default function RouteUseUpload(onlineUsers,io){
router.post("/video/analyze",uploadController(onlineUsers,io))
router.post("/video",uploadVideoController)
router.post("/myvideos",getVideoController)

return router
}
 

 