import { useState } from "react";
import { Camera, Mail, User } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";

const ProfilePage = () => {
  const { authUser, isUpdatingProfile, updateProfile } = useAuthStore();
  const [selectedImg, setSelectedImg] = useState(null);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.readAsDataURL(file);

    reader.onload = async () => {
      const base64Image = reader.result
      setSelectedImg(base64Image)
      await updateProfile({profilePic: base64Image})
    };
  };

  const profileImage =
    selectedImg || authUser?.profilepic || authUser?.profilePic || "/image.png";
  const memberSince = authUser?.createdAt && !Number.isNaN(Date.parse(authUser.createdAt))
    ? authUser.createdAt.split("T")[0]
    : "Unavailable";

  return (
    <div className="min-h-[calc(100vh-4rem)] px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-2xl">
        <div className="space-y-8 rounded-2xl border border-base-300 bg-base-100 p-6 shadow-xl sm:p-8">
          <div className="text-center">
            <h1 className="text-2xl font-semibold text-base-content">Profile</h1>
            <p className="mt-2 text-base-content/70">Your profile information</p>
          </div>

          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <img
                src={profileImage}
                alt="Profile"
                className="size-32 rounded-full border-4 border-base-300 object-cover"
              />
              <label
                htmlFor="avatar-upload"
                className={`absolute bottom-0 right-0 cursor-pointer rounded-full bg-primary p-2 text-primary-content transition-opacity hover:opacity-90 ${
                  isUpdatingProfile ? "pointer-events-none animate-pulse" : ""
                }`}
              >
                <Camera className="size-5" />
                <input
                  type="file"
                  id="avatar-upload"
                  className="hidden"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={isUpdatingProfile}
                />
              </label>
            </div>
            <p className="text-sm text-base-content/70">
              {isUpdatingProfile ? "Uploading..." : "Click the camera icon to update your photo"}
            </p>
          </div>

          <section className="space-y-4 border-t border-base-300 pt-6" aria-label="Profile details">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-base-content/70">
              Account details
            </h2>
            <div className="rounded-xl border border-base-300 bg-base-200 p-4">
              <div className="flex items-center gap-3">
                <User className="size-5 shrink-0 text-base-content/60" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-xs text-base-content/60">Full name</p>
                  <p className="truncate font-medium text-base-content">
                    {authUser?.fullname || authUser?.fullName || "Name unavailable"}
                  </p>
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-base-300 bg-base-200 p-4">
              <div className="flex items-center gap-3">
                <Mail className="size-5 shrink-0 text-base-content/60" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-xs text-base-content/60">Email address</p>
                  <p className="truncate font-medium text-base-content">
                    {authUser?.email || "Email unavailable"}
                  </p>
                </div>
              </div>
            </div>
            <section className="mt-6 rounded-xl border border-base-300 bg-base-200 p-6">
              <h2 className="mb-4 text-lg font-medium text-base-content">Account Information</h2>
              <div className="space-y-3 text-sm text-base-content/80">
                <div className="flex items-center justify-between border-b border-base-300 py-2">
                  <span>Member Since</span>
                  <span>{memberSince}</span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span>Account Status</span>
                  <span className="text-emerald-400">Active</span>
                </div>
              </div>
            </section>
          </section>
        </div>
      </div>
    </div>
  )
}

export default ProfilePage