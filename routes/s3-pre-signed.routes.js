import express from "express"

import Presigneds3controller from "../ControllerUpload/Pre-signeds3.controller"
import getVideoUrl from "../ControllerUpload/get-video-url.controller";

const router = express.Router()


 
router.post("/get-presigned-url",Presigneds3controller)
router.post("/get-video-url", getVideoUrl);


export default router
 

 