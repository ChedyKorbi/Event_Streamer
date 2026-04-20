"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  User,
  Mail,
  Calendar,
  Loader2,
  Save,
  CheckCircle,
  Camera,
  X,
  LayoutDashboard,
  CalendarDays,
  MailOpen,
} from "lucide-react";
import { useUploadThing } from "@/lib/uploadthing-client";

interface UserProfile {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [name, setName] = useState("");
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch("/api/user");
        const data = await response.json();
        if (!response.ok) {
          if (response.status === 401) {
            router.push("/login");
            return;
          }
          throw new Error(data.error || "Failed to fetch profile");
        }
        setUser(data.user);
        setName(data.user.name);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setIsLoading(false);
      }
    };
    void fetchUser();
  }, [router]);

  // UploadThing hook for avatar upload
  const { startUpload, isUploading: isUploadingAvatar } = useUploadThing("avatarUploader", {
    onClientUploadComplete: (res: Array<{ url: string }>) => {
      if (res && res[0]) {
        // Update user with new avatar URL
        fetch("/api/user", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ avatarUrl: res[0].url }),
        }).then((updateRes) => {
          if (updateRes.ok) {
            updateRes.json().then((data) => {
              setUser(data.user);
              setAvatarPreview(null);
              setSuccessMessage("Avatar updated successfully");
              setTimeout(() => setSuccessMessage(null), 3000);
            });
          }
        });
      }
    },
    onUploadError: (err: Error) => {
      setError(err.message || "Failed to upload avatar");
    },
  });

  const handleAvatarSelect = useCallback(async (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatarPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
    
    setError(null);
    
    // Upload using UploadThing
    try {
      await startUpload([file]);
    } catch (err) {
      setError("Failed to start avatar upload");
    }
  }, [startUpload]);

  const handleAvatarRemove = useCallback(async () => {
    setAvatarPreview(null);
    if (!user?.avatarUrl) return;
    
    try {
      const response = await fetch("/api/user", { method: "DELETE" });
      if (response.ok) {
        setUser((prev) => prev ? { ...prev, avatarUrl: null } : null);
        setSuccessMessage("Avatar removed");
        setTimeout(() => setSuccessMessage(null), 3000);
      }
    } catch (err) {
      setError("Failed to remove avatar");
    }
  }, [user?.avatarUrl]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || name.trim() === user.name) return;
    
    setIsSaving(true);
    setError(null);
    
    try {
      const response = await fetch("/api/user", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      });
      
      if (!response.ok) throw new Error("Failed to update");
      
      const data = await response.json();
      setUser(data.user);
      setSuccessMessage("Profile updated successfully");
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (isLoading) {
    return (
      <div style={{ minHeight: "100vh", background: "#fafaf9", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Loader2 className="h-8 w-8 animate-spin" style={{ color: "#b8944d" }} />
      </div>
    );
  }

  if (!user) {
    return (
      <div style={{ minHeight: "100vh", background: "#fafaf9", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={{ color: "#52525b" }}>Failed to load profile</p>
      </div>
    );
  }

  const displayImage = avatarPreview || user.avatarUrl;
  const hasChanges = name.trim() !== user.name;

  return (
    <div style={{ minHeight: "100vh", background: "#fafaf9", fontFamily: "Jost, system-ui, sans-serif" }}>
      {/* Sidebar */}
      <aside style={{
        position: "fixed",
        left: 0,
        top: 0,
        width: 280,
        height: "100vh",
        background: "linear-gradient(180deg, #09090b 0%, #111113 100%)",
        borderRight: "1px solid rgba(231, 229, 228, 0.1)",
        display: "flex",
        flexDirection: "column",
        padding: 24,
        zIndex: 50,
      }}>
        <Link href="/dashboard" style={{ textDecoration: "none", marginBottom: 40 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              background: "linear-gradient(135deg, #b8944d 0%, #9f7e3b 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 4px 16px rgba(184, 148, 77, 0.3)",
            }}>
              <span style={{ color: "white", fontSize: 20, fontWeight: 700 }}>V</span>
            </div>
            <div>
              <p style={{ color: "white", fontWeight: 600, fontSize: 18, margin: 0 }}>Virtual Guest</p>
              <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 12, margin: 0 }}>Premium Streaming</p>
            </div>
          </div>
        </Link>

        <nav style={{ flex: 1 }}>
          <Link href="/dashboard" style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "12px 16px",
            borderRadius: 12,
            color: "rgba(255,255,255,0.7)",
            textDecoration: "none",
            marginBottom: 4,
            transition: "all 0.2s",
            fontSize: 14,
          }}>
            <LayoutDashboard size={18} />
            <span>Overview</span>
          </Link>
          <Link href="/dashboard?tab=my-events" style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "12px 16px",
            borderRadius: 12,
            color: "rgba(255,255,255,0.7)",
            textDecoration: "none",
            marginBottom: 4,
            transition: "all 0.2s",
            fontSize: 14,
          }}>
            <CalendarDays size={18} />
            <span>My Events</span>
          </Link>
          <Link href="/dashboard?tab=invitations" style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "12px 16px",
            borderRadius: 12,
            color: "rgba(255,255,255,0.7)",
            textDecoration: "none",
            marginBottom: 4,
            transition: "all 0.2s",
            fontSize: 14,
          }}>
            <MailOpen size={18} />
            <span>Invitations</span>
          </Link>
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "12px 16px",
            borderRadius: 12,
            background: "rgba(184, 148, 77, 0.15)",
            color: "#b8944d",
            fontSize: 14,
          }}>
            <User size={18} />
            <span style={{ fontWeight: 500 }}>Profile</span>
          </div>
        </nav>

        <div style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: 16,
          borderRadius: 16,
          background: "rgba(255,255,255,0.05)",
          border: "1px solid rgba(231, 229, 228, 0.1)",
        }}>
          {user.avatarUrl ? (
            <Image src={user.avatarUrl} alt={user.name} width={40} height={40} style={{ borderRadius: "50%", objectFit: "cover" }} />
          ) : (
            <div style={{
              width: 40,
              height: 40,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #b8944d 0%, #9f7e3b 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              fontWeight: 600,
            }}>
              {user.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div style={{ overflow: "hidden" }}>
            <p style={{ color: "white", fontWeight: 600, fontSize: 14, margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user.name}</p>
            <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 12, margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user.email}</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ marginLeft: 280, padding: "40px 48px" }}>
        <div style={{ maxWidth: 800 }}>
          {/* Header */}
          <div style={{ marginBottom: 32 }}>
            <Link href="/dashboard" style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              color: "#52525b",
              textDecoration: "none",
              marginBottom: 16,
              fontSize: 14,
              fontWeight: 500,
            }}>
              <ArrowLeft size={16} />
              Back to Dashboard
            </Link>
            <h1 style={{ fontSize: 36, fontWeight: 700, color: "#09090b", margin: "0 0 8px 0" }}>Your Profile</h1>
            <p style={{ color: "#52525b", fontSize: 16, margin: 0 }}>Manage your personal information and avatar</p>
          </div>

          {/* Success Message */}
          {successMessage && (
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "16px 20px",
              background: "rgba(34, 197, 94, 0.1)",
              border: "1px solid rgba(34, 197, 94, 0.2)",
              borderRadius: 12,
              color: "#16a34a",
              marginBottom: 24,
              fontWeight: 500,
            }}>
              <CheckCircle size={20} />
              {successMessage}
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div style={{
              padding: "16px 20px",
              background: "rgba(239, 68, 68, 0.1)",
              border: "1px solid rgba(239, 68, 68, 0.2)",
              borderRadius: 12,
              color: "#dc2626",
              marginBottom: 24,
              fontWeight: 500,
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Avatar Card */}
            <div style={{
              background: "white",
              borderRadius: 24,
              border: "1px solid #e7e5e4",
              padding: 32,
              marginBottom: 24,
              boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
            }}>
              <h2 style={{ fontSize: 20, fontWeight: 600, color: "#09090b", margin: "0 0 24px 0" }}>Profile Picture</h2>
              
              <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
                <div style={{ position: "relative" }}>
                  {displayImage ? (
                    <div style={{
                      width: 120,
                      height: 120,
                      borderRadius: "50%",
                      overflow: "hidden",
                      boxShadow: "0 0 0 4px rgba(184, 148, 77, 0.2)",
                    }}>
                      <Image src={displayImage} alt="Profile" width={120} height={120} style={{ objectFit: "cover" }} />
                      {isUploading && (
                        <div style={{
                          position: "absolute",
                          inset: 0,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          background: "rgba(0,0,0,0.5)",
                          borderRadius: "50%",
                        }}>
                          <Loader2 className="animate-spin" size={32} color="white" />
                        </div>
                      )}
                    </div>
                  ) : (
                    <div style={{
                      width: 120,
                      height: 120,
                      borderRadius: "50%",
                      background: "linear-gradient(135deg, #b8944d 0%, #9f7e3b 100%)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      boxShadow: "0 0 0 4px rgba(184, 148, 77, 0.2)",
                    }}>
                      <User size={48} color="white" />
                    </div>
                  )}
                  
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploadingAvatar}
                    style={{
                      position: "absolute",
                      bottom: -4,
                      right: -4,
                      width: 40,
                      height: 40,
                      borderRadius: "50%",
                      background: "#09090b",
                      border: "none",
                      color: "white",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: isUploadingAvatar ? "not-allowed" : "pointer",
                      opacity: isUploadingAvatar ? 0.5 : 1,
                      boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
                    }}
                  >
                    {isUploadingAvatar ? <Loader2 size={18} className="animate-spin" /> : <Camera size={18} />}
                  </button>
                  
                  {displayImage && (
                    <button
                      type="button"
                      onClick={handleAvatarRemove}
                      style={{
                        position: "absolute",
                        top: -4,
                        right: -4,
                        width: 32,
                        height: 32,
                        borderRadius: "50%",
                        background: "#ef4444",
                        border: "none",
                        color: "white",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        boxShadow: "0 4px 12px rgba(239, 68, 68, 0.3)",
                      }}
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
                
                <div>
                  <p style={{ color: "#52525b", fontSize: 14, lineHeight: 1.6, margin: "0 0 12px 0" }}>
                    Upload a photo to personalize your profile.<br />
                    Recommended: Square image, at least 400x400px.
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleAvatarSelect(file);
                    }}
                    style={{ display: "none" }}
                  />
                </div>
              </div>
            </div>

            {/* Info Card */}
            <div style={{
              background: "white",
              borderRadius: 24,
              border: "1px solid #e7e5e4",
              padding: 32,
              marginBottom: 24,
              boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
            }}>
              <h2 style={{ fontSize: 20, fontWeight: 600, color: "#09090b", margin: "0 0 24px 0" }}>Personal Information</h2>
              
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                {/* Name */}
                <div>
                  <label style={{ display: "block", fontSize: 14, fontWeight: 500, color: "#09090b", marginBottom: 8 }}>
                    Full Name
                  </label>
                  <div style={{ position: "relative" }}>
                    <User size={20} style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "#52525b" }} />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      style={{
                        width: "100%",
                        padding: "14px 16px 14px 48px",
                        borderRadius: 12,
                        border: "1px solid #e7e5e4",
                        fontSize: 15,
                        color: "#09090b",
                        background: "white",
                        outline: "none",
                        transition: "all 0.2s",
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = "#b8944d";
                        e.target.style.boxShadow = "0 0 0 3px rgba(184, 148, 77, 0.1)";
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = "#e7e5e4";
                        e.target.style.boxShadow = "none";
                      }}
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label style={{ display: "block", fontSize: 14, fontWeight: 500, color: "#09090b", marginBottom: 8 }}>
                    Email Address
                  </label>
                  <div style={{ position: "relative" }}>
                    <Mail size={20} style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "#52525b" }} />
                    <input
                      type="email"
                      value={user.email}
                      disabled
                      style={{
                        width: "100%",
                        padding: "14px 16px 14px 48px",
                        borderRadius: 12,
                        border: "1px solid #e7e5e4",
                        fontSize: 15,
                        color: "#52525b",
                        background: "#fafaf9",
                        cursor: "not-allowed",
                      }}
                    />
                  </div>
                  <p style={{ fontSize: 12, color: "#52525b", margin: "6px 0 0 0" }}>Email address cannot be changed</p>
                </div>

                {/* Member Since */}
                <div>
                  <label style={{ display: "block", fontSize: 14, fontWeight: 500, color: "#09090b", marginBottom: 8 }}>
                    Member Since
                  </label>
                  <div style={{ position: "relative" }}>
                    <Calendar size={20} style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "#52525b" }} />
                    <input
                      type="text"
                      value={formatDate(user.createdAt)}
                      disabled
                      style={{
                        width: "100%",
                        padding: "14px 16px 14px 48px",
                        borderRadius: 12,
                        border: "1px solid #e7e5e4",
                        fontSize: 15,
                        color: "#52525b",
                        background: "#fafaf9",
                        cursor: "not-allowed",
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}>
              <Link
                href="/dashboard"
                style={{
                  padding: "14px 24px",
                  borderRadius: 12,
                  border: "1px solid #e7e5e4",
                  background: "white",
                  color: "#52525b",
                  fontSize: 15,
                  fontWeight: 500,
                  textDecoration: "none",
                  transition: "all 0.2s",
                }}
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={!hasChanges || isSaving}
                style={{
                  padding: "14px 24px",
                  borderRadius: 12,
                  border: "none",
                  background: hasChanges && !isSaving 
                    ? "linear-gradient(135deg, #b8944d 0%, #9f7e3b 100%)" 
                    : "#a1a1aa",
                  color: "white",
                  fontSize: 15,
                  fontWeight: 500,
                  cursor: hasChanges && !isSaving ? "pointer" : "not-allowed",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  boxShadow: hasChanges && !isSaving ? "0 4px 16px rgba(184, 148, 77, 0.3)" : "none",
                  transition: "all 0.2s",
                }}
              >
                {isSaving ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
