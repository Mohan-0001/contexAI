import cloudinary from "../config/cloudinary.js";

export const uploadFileToCloudinary = (buffer, options = {}) => {
  return new Promise((resolve, reject) => {
    if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
      return reject(new Error("Valid file buffer is required"));
    }

    const {
      resource_type = "auto",
      folder = "contexAI/uploads",
      filename = `file-${Date.now()}`,
      ...uploadOptions
    } = options;

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type,
        public_id: filename,
        ...uploadOptions,
      },
      (error, result) => {
        if (error) return reject(error);

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          format: result.format,
          resourceType: result.resource_type,
          width: result.width,
          height: result.height,
          bytes: result.bytes,
        });
      }
    );

    uploadStream.end(buffer);
  });
};