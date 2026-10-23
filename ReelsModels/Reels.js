 

import mongoose from "mongoose"



const SchemaReels = new mongoose.Schema({
    roomId:{type:String,required:true},  
    videoId:{type : String, required:true},
    userId:{type:String ,required:true},

    caption:{type:String},

    size:{type:String},
    duration:{type:String},

    
    allowComment : {type:Boolean,default:true},
    visibilty : {type:String,default:"public"},
    categorie : {type:String,default:"other"},
    status :{type:String,default:"processing"},


    videoLink : {type:String},
    fileName:{type:String},
  
 
   createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

SchemaReels.index(
  { roomId: 1, videoId: 1 ,userId:1},
  { unique: true }
);
 
 
const Reels = mongoose.model('Reels', SchemaReels);
export default Reels
