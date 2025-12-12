import Replicate from "replicate";
import multer from "multer";

export const config = {
  api: {
    bodyParser: false,
  },
};

const storage = multer.memoryStorage();
const upload = multer({ storage });

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN,
});

const TEMPLATE_IMAGE_URL =
  "https://raw.githubusercontent.com/prachi121203/pickabook-prototype/main/piclumen-1744033346326.png";

const bufferToDataURI = (buffer, mime) =>
  `data:${mime};base64,${buffer.toString("base64")}`;

export default function handler(req, res) {
  upload.single("image")(req, res, async (err) => {
    if (err) return res.status(400).json({ error: "Upload failed" });

    try {
      if (!req.file)
        return res.status(400).json({ error: "No image provided" });

      const imageURI = bufferToDataURI(req.file.buffer, req.file.mimetype);

      const output = await replicate.run("zsxkib/instant-id", {
        input: {
          image: imageURI,
          pose_image: TEMPLATE_IMAGE_URL,
          prompt:
            "3d style, disney pixar cartoon style, cute girl, vibrant colors, 4k",
          negative_prompt:
            "photo, realistic, text, watermark, ugly, low quality",
          style_strength: 0.8,
          identity_strength: 0.8,
          num_inference_steps: 30,
          guidance_scale: 5,
        },
      });

      res.status(200).json({ success: true, imageUrl: output[0] });
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });
}
