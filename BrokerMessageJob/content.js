 


      //     setTimeout(() => {
        //         process.exit(1)
            
        // }, 3000);


        //     function Delay(){
        //     return new Promise((resolve)=>{
        //         setTimeout(() => {
        //         resolve("hey")          
        //         },5000);
        //     })
        //     }
        // should be type all logic here and put it here

export const  generateTemplateCode = function (NumberWorker){
    return  `import { fileURLToPath } from "node:url";
import { BufferImage } from "./util_workers/BufferImage";
import { AnalyzeImage } from "./util_workers/AnalyzeImage";


process.on("message", async (stream) => {
    try {
 

    console.log(\`ID operation: \${stream.id} for worker ${NumberWorker} and this is the data sent by user\` );
    
        if (process.connected) {
        const VectorImage  = await BufferImage(stream.stream.img)
        const respAiCategorie = await  AnalyzeImage(VectorImage)
        
       
        process.send({
            ...stream,
            status: "Completed",
            worker: 'worker${NumberWorker}',
            result:respAiCategorie,
        
        });
        } else {
        console.log("IPC channel is closed, cannot send result");
        }
    } catch (err) {
     console.log(err)     


        if (process.connected) {
         process.send({
            ...stream,
            status: "failed",
            worker:  'worker1',
        });
        } else {
        console.log("IPC channel is closed, cannot send error");
        }
    }
    });

process.on("disconnect", () => {
    console.log("Parent disconnected from worker");
    });


    `
       

}
