
import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const s3 = new S3Client({
  endpoint: process.env.B2_ENDPOINT,
  region: process.env.B2_REGION,
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.B2_KEY_ID,
    secretAccessKey: process.env.B2_APPLICATION_KEY,
  },
});

const getVideoUrl = async (req, res) => {
  try {
    const { key } = req.body;

    if (!key || !key.startsWith("videos/")) {
      return res.status(400).json({
        success: false,
        message: "Invalid video key",
      });
    }

    const command = new GetObjectCommand({
      Bucket: process.env.B2_BUCKET_NAME,
      Key: key,
    });

    const url = await getSignedUrl(s3, command, {
      expiresIn: 604800,
    });

    return res.json({
      success: true,
      url,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

export default getVideoUrl;
