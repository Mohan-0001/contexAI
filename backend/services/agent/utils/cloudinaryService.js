import cloudinary from "../config/cloudinary.js";

export const uploadImageToCloudinary = (buffer, options = {}) => {
  return new Promise((resolve, reject) => {
    if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
      return reject(new Error("Valid image buffer is required"));
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "contexAI/generated-images",
        resource_type: "image",
        ...options,
      },
      (error, result) => {
        if (error) return reject(error);

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          format: result.format,
          width: result.width,
          height: result.height,
          bytes: result.bytes,
        });
      }
    );

    uploadStream.end(buffer);
  });
};