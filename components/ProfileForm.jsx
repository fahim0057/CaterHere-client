"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";

const BASIC = [["name", "Full name"], ["phone", "Contact number"], ["image", "Profile image link"]];
const BUSINESS = [
  ["businessName", "Business name"], ["businessDescription", "Business description"],
  ["address", "Business address"], ["businessImage", "Business image link"],
];

export default function ProfileForm({ role }) {
  const { data: session } = authClient.useSession();
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  if (!session) return <span className="loading loading-spinner loading-lg" />;

  const user = session.user;
  const fields = role === "manager" ? [...BASIC, ...BUSINESS] : BASIC;

  async function save(e) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const { error } = await authClient.updateUser(Object.fromEntries(new FormData(e.target)));
      if (error) return toast.error(error.message || "Could not save");
      toast.success("Profile saved");
    } finally {
      setSavingProfile(false);
    }
  }

  async function changePassword(e) {
    e.preventDefault();
    const form = e.target;
    setSavingPassword(true);
    try {
      const { error } = await authClient.changePassword(Object.fromEntries(new FormData(form)));
      if (error) return toast.error(error.message || "Could not change password");
      form.reset();
      toast.success("Password changed");
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <div className="max-w-md space-y-6">
      <h1 className="text-2xl font-bold">Profile</h1>
      <p>{user.email}</p>
      <form onSubmit={save} className="space-y-2">
        {fields.map(([key, label]) => (
          <label key={key} className="block text-sm">
            {label}
            <input name={key} defaultValue={user[key] || ""} required={key === "name"} className="input w-full" />
          </label>
        ))}
        <button disabled={savingProfile} className="btn btn-primary">
          {savingProfile && <span className="loading loading-spinner loading-sm" />}
          Save profile
        </button>
      </form>

      <form onSubmit={changePassword} className="space-y-2">
        <h2 className="text-xl font-bold">Change password</h2>
        <input name="currentPassword" type="password" required placeholder="Current password" className="input w-full" />
        <input name="newPassword" type="password" required placeholder="New password" className="input w-full" />
        <button disabled={savingPassword} className="btn">
          {savingPassword && <span className="loading loading-spinner loading-sm" />}
          Change password
        </button>
        <p className="text-sm">Accounts created with Google have no password to change.</p>
      </form>
    </div>
  );
}
