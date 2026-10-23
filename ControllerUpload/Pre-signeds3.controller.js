import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const createPresignedUrlWithClient = async ({ region, bucket, key }) => {
    const s3 = new S3Client({
        endpoint: process.env.B2_ENDPOINT,  
        region: region,   
        forcePathStyle: true,                 
        credentials: {
            accessKeyId: process.env.B2_KEY_ID,            
            secretAccessKey: process.env.B2_APPLICATION_KEY  
        }
    });

    const command = new PutObjectCommand({ 
        Bucket: bucket, 
        Key: key,
        ContentType: "video/mp4"
    });

    
    return await getSignedUrl(s3, command, { expiresIn: 36000 }); 
};

const Presigneds3controller = async (req, res) => {
    try {
     
        
        const key = `videos/${crypto.randomUUID()}.mp4`;
        const presignedUrl = await createPresignedUrlWithClient({
            region: process.env.B2_REGION,
            bucket: process.env.B2_BUCKET_NAME,
            key: key, 
        });

        return res.status(200).json({
            success: true,
            presigned: presignedUrl ,
            key : key
        });

    } catch (err) {
        return res.status(500).json({  
            success: false,
            err: err.message
        });
    }
};

export default Presigneds3controller;
