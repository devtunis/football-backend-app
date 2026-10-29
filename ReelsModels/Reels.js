 

import mongoose from "mongoose"
import { ExpiredTime } from "./expired.model";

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
    bucket :{type:String},
    key:{type:String},


    videoLink : {type:String},
    fileName:{type:String},
    urlExpiresAt : {type:Date ,default:()=>Date.now()+ExpiredTime(7)},
  
 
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
