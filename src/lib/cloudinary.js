const CLOUD_OVERRIDE_KEY = "sk_cloud_credentials";

export function getCloudCredentials() {
  let stored = {};
  try {
    const raw = window.localStorage.getItem(CLOUD_OVERRIDE_KEY);
    if (raw) stored = JSON.parse(raw) || {};
  } catch {
    stored = {};
  }

  return {
    cloudinaryCloudName:
      import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || stored.cloudinaryCloudName || "",
    cloudinaryUploadPreset:
      import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || stored.cloudinaryUploadPreset || "",
    supabaseUrl:
      (import.meta.env.VITE_SUPABASE_URL || stored.supabaseUrl || "").replace(/\/+$/, ""),
    supabaseAnonKey:
      import.meta.env.VITE_SUPABASE_ANON_KEY || stored.supabaseAnonKey || "",
  };
}

export function saveCloudCredentials(next) {
  try {
    window.localStorage.setItem(CLOUD_OVERRIDE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

export async function uploadImageToCloudinary(fileOrBlob, folder = "sk-store") {
  const { cloudinaryCloudName, cloudinaryUploadPreset } = getCloudCredentials();

  if (!cloudinaryCloudName || !cloudinaryUploadPreset) {
    throw new Error("Set VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET in .env.");
  }

  const formData = new FormData();
  formData.append("file", fileOrBlob);
  formData.append("upload_preset", cloudinaryUploadPreset);
  formData.append("folder", folder);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudinaryCloudName)}/image/upload`,
    {
      method: "POST",
      body: formData,
    },
  );

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    throw new Error(errBody?.error?.message || "Cloudinary upload failed.");
  }

  const data = await response.json();
  const secureUrl = String(data.secure_url || "");
  if (!secureUrl) throw new Error("Cloudinary response did not include a secure image URL.");
  return secureUrl.replace("/upload/", "/upload/f_auto,q_auto/");
}
