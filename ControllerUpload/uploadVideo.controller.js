import  Reels from "../ReelsModels/Reels.js" 



 const isError = (...args) => args.some(arg =>!arg )

 
export const uploadVideoController = async(req,res) => {
    const {videoId,caption,roomId,duration,videoLink,fileName,size,bucket,key} = req.body 
    if(isError(videoId,caption,roomId,duration,videoLink,fileName,size,bucket,key))
    {
        return res.status(404).json({
            message:"missing fields"
        })
    }

    try{
        const UploadVideo = await new Reels({
            roomId,
            videoId,
            userId:req.user.id,
            caption,
            duration,
            videoLink,
            fileName,
            size,
            bucket,
            key
        })

        await UploadVideo.save()

    return res.status(200).json({
            message : "good"
        })

        
    }catch(err){
       return  res.status(404).json({
            messae:err.message
        })
    }
    

}
