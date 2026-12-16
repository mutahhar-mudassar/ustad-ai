// Avatar uploads to Cloudinary. CLOUDINARY_URL looks like cloudinary://<key>:<secret>@<cloud_name>
const config = require("../config");

let cloudinary = null;
function client() {
  if (!config.cloudinaryUrl) return null;
  if (!cloudinary) {
    cloudinary = require("cloudinary").v2;
    cloudinary.config({ secure: true }); // reads CLOUDINARY_URL from the environment
  }
  return cloudinary;
}

const enabled = () => Boolean(config.cloudinaryUrl);

function uploadAvatar(buffer, userId) {
  const c = client();
  if (!c) throw Object.assign(new Error("Avatar uploads need CLOUDINARY_URL"), { status: 503 });
  return new Promise((resolve, reject) => {
    const stream = c.uploader.upload_stream(
      {
        folder: "codementor/avatars",
        public_id: userId,
        overwrite: true,
        transformation: [{ width: 256, height: 256, crop: "fill", gravity: "face" }],
      },
      (err, result) => (err ? reject(err) : resolve(result.secure_url))
    );
    stream.end(buffer);
  });
}

module.exports = { uploadAvatar, enabled };
