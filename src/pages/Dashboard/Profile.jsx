
import { useEffect, useState } from "react";

import {
  Building2,
  Mail,
  Phone,
  FileText,
  Camera,
  Save,
  ShieldCheck,
  UserRound,
  ImagePlus,
  X,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";
import Loader from "../../Components/Loader";
import "./Profile.css";

const Profile = () => {
  const { user, loading, updateProfile } = useAuth();

  const [form, setForm] = useState({
    organizationName: "",
    email: "",
    phone: "",
    description: "",
  });

  const [logo, setLogo] = useState(null);
  const [preview, setPreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  // Load existing user information
  useEffect(() => {
    if (!user) return;

    setForm({
      organizationName:
        user.organizationName || user.name || "",
      email: user.email || "",
      phone: user.phone || "",
      description: user.description || "",
    });

    setPreview(user.logo || "");
  }, [user]);

  // Cleanup temporary image URL
  useEffect(() => {
    return () => {
      if (preview.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  // Handle logo upload
  const handleLogoChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Image size should be less than 2MB.");
      e.target.value = "";
      return;
    }

    const imagePreview = URL.createObjectURL(file);

    setLogo(file);
    setPreview(imagePreview);
    setError("");
    setSuccess("");

    e.target.value = "";
  };

  // Remove selected logo
  const removeLogo = () => {
    setLogo(null);
    setPreview(user?.logo || "");
    setError("");
    setSuccess("");
  };

  // Submit profile form
 const handleSubmit = async (e) => {
  e.preventDefault();

  setError("");
  setSuccess("");

  if (!form.organizationName.trim()) {
    setError("Organization name is required.");
    return;
  }

  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
  ) {
    setError("Please enter a valid email address.");
    return;
  }

  if (!/^[0-9+\-\s()]{7,15}$/.test(form.phone.trim())) {
    setError("Please enter a valid phone number.");
    return;
  }

  if (typeof updateProfile !== "function") {
    setError("Profile update service is not configured.");
    return;
  }

  // Logo upload is not included in this JSON request.
  if (logo) {
    setError(
      "Profile details can be saved now. Logo upload needs backend upload configuration."
    );
    return;
  }

  try {
    setSaving(true);

    const profileData = {
      organizationName: form.organizationName.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      description: form.description.trim()
    };

    const response = await updateProfile(profileData);

    if (response?.success) {
      setSuccess(
        response.message || "Organization profile updated successfully."
      );
    } else {
      throw new Error(
        response?.message || "Profile update failed."
      );
    }
  } catch (err) {
    setError(
      err.message || "Unable to update profile. Please try again."
    );
  } finally {
    setSaving(false);
  }
};

  // Loading state - no DashboardLayout here
  if (loading) {
    return <Loader text="Loading organization profile..." />;
  }

  return (
    <div className="profile-page">

      {/* Page Heading */}
      <div className="profile-page-heading">
        <div>
          <span className="profile-eyebrow">
            ACCOUNT SETTINGS
          </span>

          <h1>Organization Profile</h1>

          <p>
            Manage your organization information and workspace identity.
          </p>
        </div>

        <div className="profile-verified">
          <ShieldCheck size={17} />
          Organization Workspace
        </div>
      </div>

      <div className="profile-layout">

        {/* Profile Summary */}
        <aside className="profile-summary-card">

          <div className="profile-summary-cover">
            <div className="profile-cover-decoration" />
          </div>

          <div className="profile-summary-content">

            <div className="profile-large-avatar">
              {preview ? (
                <img
                  src={preview}
                  alt="Organization logo"
                />
              ) : (
                <Building2 size={34} />
              )}
            </div>

            <h3>
              {form.organizationName || "Your Organization"}
            </h3>

            <p>
              {form.email || "No email added"}
            </p>

            <span className="profile-account-label">
              <ShieldCheck size={14} />
              Organization Account
            </span>

            <div className="profile-summary-divider" />

            <div className="profile-summary-info">

              <div>
                <Building2 size={17} />
                <span>Organization Workspace</span>
              </div>

              <div>
                <UserRound size={17} />
                <span>Workspace Member</span>
              </div>

              <div>
                <ShieldCheck size={17} />
                <span>Account Settings</span>
              </div>

            </div>

            {form.phone && (
              <div className="profile-summary-contact">
                <Phone size={15} />
                <span>{form.phone}</span>
              </div>
            )}

          </div>
        </aside>

        {/* Edit Profile */}
        <section className="profile-edit-card">

          <div className="profile-card-heading">
            <div>
              <h2>General Information</h2>
              <p>
                Update your organization details and contact information.
              </p>
            </div>

            <div className="profile-card-icon">
              <Building2 size={20} />
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="profile-form"
          >

            {/* Logo Upload */}
            <div className="profile-logo-section">

              <div className="profile-logo-preview">
                {preview ? (
                  <img
                    src={preview}
                    alt="Organization logo preview"
                  />
                ) : (
                  <ImagePlus size={27} />
                )}
              </div>

              <div className="profile-logo-text">
                <strong>Organization Logo</strong>

                <p>
                  Upload your organization logo. PNG or JPG, maximum 2MB.
                </p>

                <div className="profile-logo-actions">

                  <label className="profile-upload-btn">
                    <Camera size={15} />
                    Change Logo

                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleLogoChange}
                      hidden
                    />
                  </label>

                  {logo && (
                    <button
                      type="button"
                      className="profile-remove-logo"
                      onClick={removeLogo}
                    >
                      <X size={14} />
                      Remove
                    </button>
                  )}

                </div>
              </div>
            </div>

            {/* Form Fields */}
            <div className="profile-fields-grid">

              <div className="profile-field">
                <label htmlFor="organizationName">
                  Organization Name *
                </label>

                <div className="profile-input">
                  <Building2 size={17} />

                  <input
                    type="text"
                    id="organizationName"
                    name="organizationName"
                    value={form.organizationName}
                    onChange={handleChange}
                    placeholder="Enter organization name"
                    required
                  />
                </div>
              </div>

              <div className="profile-field">
                <label htmlFor="profileEmail">
                  Official Email *
                </label>

                <div className="profile-input">
                  <Mail size={17} />

                  <input
                    type="email"
                    id="profileEmail"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="organization@example.com"
                    required
                  />
                </div>
              </div>

              <div className="profile-field">
                <label htmlFor="profilePhone">
                  Contact Number *
                </label>

                <div className="profile-input">
                  <Phone size={17} />

                  <input
                    type="tel"
                    id="profilePhone"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+91 98765 43210"
                    required
                  />
                </div>
              </div>

              <div className="profile-field profile-full-width">
                <label htmlFor="profileDescription">
                  Organization Description
                </label>

                <div className="profile-textarea">
                  <FileText size={17} />

                  <textarea
                    id="profileDescription"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Write something about your organization..."
                    rows={5}
                  />
                </div>

                <small className="profile-field-hint">
                  Tell people about your organization and its activities.
                </small>
              </div>

            </div>

            {/* Error Message */}
            {error && (
              <div
                className="profile-message error"
                role="alert"
              >
                <X size={17} />
                {error}
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div
                className="profile-message success"
                role="status"
              >
                <ShieldCheck size={17} />
                {success}
              </div>
            )}

            {/* Form Footer */}
            <div className="profile-form-footer">

              <span className="profile-required-note">
                * Required fields
              </span>

              <button
                type="submit"
                className="profile-save-btn"
                disabled={saving}
              >
                <Save size={17} />
                {saving ? "Saving Changes..." : "Save Changes"}
              </button>

            </div>

          </form>
        </section>

      </div>
    </div>
  );
};

export default Profile;
