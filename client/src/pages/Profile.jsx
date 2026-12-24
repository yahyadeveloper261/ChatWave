
import { useEffect, useRef, useState } from "react";
import {
  User,
  Camera,
  Trash2,
  Save,
  Mail,
  Loader2,
  X,
} from "lucide-react";

import {
  getMyProfile,
  updateMyProfile,
  uploadProfilePicture,
  removeProfilePicture,
} from "../services/userApi";

const Profile = () => {
  const fileInputRef = useRef(null);

  const [user, setUser] = useState(null);
  const [name, setName] = useState("");
  const [preview, setPreview] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await getMyProfile();

        setUser(data.user);
        setName(data.user.name);
        setPreview(data.user.profilePicture || "");
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      setError("Name is required");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const data = await updateMyProfile(name);

      setUser(data.user);
      setName(data.user.name);

      setMessage("Profile updated successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be less than 5MB");
      e.target.value = "";
      return;
    }

    const localPreview = URL.createObjectURL(file);

    try {
      setUploading(true);
      setError("");
      setMessage("");

      setPreview(localPreview);

      const data = await uploadProfilePicture(file);

      setUser(data.user);
      setPreview(data.user.profilePicture || "");

      setMessage("Profile picture updated successfully!");
    } catch (err) {
      setPreview(user?.profilePicture || "");
      setError(err.message);
    } finally {
      URL.revokeObjectURL(localPreview);
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleRemovePicture = async () => {
    try {
      setDeleting(true);
      setError("");
      setMessage("");

      await removeProfilePicture();

      setUser((prev) => ({
        ...prev,
        profilePicture: "",
      }));

      setPreview("");

      setMessage("Profile picture removed successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-slate-50 text-violet-600">
        <Loader2 className="animate-spin" size={32} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-slate-50 px-4 text-red-500">
        {error || "Unable to load profile"}
      </div>
    );
  }

  return (
    <div className="h-full min-h-0 w-full overflow-y-auto bg-slate-50 px-4 py-6 text-slate-800 sm:px-8 sm:py-8">

      <div className="mx-auto w-full max-w-2xl">

        {/* Heading */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-800 sm:text-3xl">
            My Profile
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage your personal information and profile picture.
          </p>
        </div>

        {/* Profile Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">

          {/* Profile Picture */}
          <div className="mb-7 flex flex-col items-center">

            <div className="relative">
              <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-violet-100 bg-slate-100 sm:h-32 sm:w-32">

                {preview ? (
                  <img
                    src={preview}
                    alt="Profile"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User size={55} className="text-slate-400" />
                )}

              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                title="Change Profile Picture"
                className="absolute bottom-1 right-1 rounded-full bg-violet-600 p-3 text-white shadow-md transition hover:bg-violet-700 disabled:opacity-50"
              >
                {uploading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Camera size={18} />
                )}
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />

            <h2 className="mt-4 text-xl font-semibold text-slate-800">
              {user.name}
            </h2>

            <p className="text-sm text-slate-500">
              {user.email}
            </p>

            {user.profilePicture && (
              <button
                type="button"
                onClick={handleRemovePicture}
                disabled={deleting || uploading}
                className="mt-4 flex items-center gap-2 text-sm text-red-500 transition hover:text-red-600 disabled:opacity-50"
              >
                {deleting ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Trash2 size={16} />
                )}
                Remove Profile Picture
              </button>
            )}

          </div>

          {/* Success Message */}
          {message && (
            <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
              {message}
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-5 flex justify-between gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
              {error}

              <button
                type="button"
                onClick={() => setError("")}
              >
                <X size={18} />
              </button>
            </div>
          )}

          {/* Edit Profile Form */}
          <form onSubmit={handleUpdateProfile}>

            <div className="mb-5">
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Full Name
              </label>

              <div className="relative">
                <User
                  size={18}
                  className="absolute left-3 top-3.5 text-slate-400"
                />

                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-100"
                />
              </div>
            </div>

            <div className="mb-6">
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3 top-3.5 text-slate-400"
                />

                <input
                  type="email"
                  value={user.email}
                  disabled
                  className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 py-3 pl-10 pr-4 text-slate-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving || !name.trim()}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-3 font-semibold text-white shadow-sm transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Save size={18} />
              )}

              {saving ? "Saving..." : "Save Changes"}
            </button>

          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
