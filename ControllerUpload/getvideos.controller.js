import  Reels from "../ReelsModels/Reels.js" 



 

export const getVideoController = async(req,res) => {
     
    try{
        
   const {roomId}  =  req.body 

   const findAllvideo = await Reels.find({
    roomId,
    userId:req.user.id

   }).select("-_id videoId caption duration status image videoLink fileName size categorie createdAt")
     

    return res.status(200).json({myvideo :findAllvideo  })

        
    }catch(err){
       return  res.status(404).json({
            messae:err.message
        })
    }
    

}
