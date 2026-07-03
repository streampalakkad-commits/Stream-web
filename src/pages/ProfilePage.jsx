import React, { useState, useRef, useEffect, useCallback } from 'react';
import Cropper from 'react-easy-crop';
import api from '../lib/api';
import { getCroppedImg } from '../utils/cropImage';
import { useAuth } from '../features/auth/AuthContext';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [address, setAddress] = useState(user?.address || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar ? `${import.meta.env.VITE_API_URL || '/api'}/uploads/${user.avatar}` : null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const fileInputRef = useRef(null);

  // Crop State
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [imageSrc, setImageSrc] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  useEffect(() => {
    if (user) {
      setAddress(user.address || '');
      setPhone(user.phone || '');
      setAvatarPreview(user.avatar ? `${import.meta.env.VITE_API_URL || '/api'}/uploads/${user.avatar}` : null);
    }
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await api.put('/auth/profile', { address, phone });
      updateUser({ address, phone });
      setFeedback({ type: 'success', text: 'Profile details updated successfully!' });
      setTimeout(() => setFeedback(null), 3000);
    } catch (err) {
      setFeedback({ type: 'error', text: 'Failed to update profile details.' });
    } finally {
      setSaving(false);
    }
  };

  const onFileChange = async (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      let imageDataUrl = await readFile(file);
      setImageSrc(imageDataUrl);
      setCropModalOpen(true);
      // reset file input
      e.target.value = '';
    }
  };

  const readFile = (file) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.addEventListener('load', () => resolve(reader.result), false);
      reader.readAsDataURL(file);
    });
  };

  const onCropComplete = useCallback((croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleUploadCroppedImage = async () => {
    try {
      setUploadingPhoto(true);
      setCropModalOpen(false);

      const croppedImageBlob = await getCroppedImg(imageSrc, croppedAreaPixels);
      
      // Local preview immediately
      const objectUrl = URL.createObjectURL(croppedImageBlob);
      setAvatarPreview(objectUrl);

      const formData = new FormData();
      formData.append('avatar', croppedImageBlob, 'avatar.webp');

      const res = await api.post('/uploads/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      const serverUrl = res.data.data.file.url;
      const baseUrl = (import.meta.env.VITE_API_URL || '/api').replace(/\/api$/, '');
      setAvatarPreview(baseUrl + serverUrl);
      updateUser({ avatar: res.data.data.file.filename });
      setFeedback({ type: 'success', text: 'Profile photo updated!' });
      setTimeout(() => setFeedback(null), 3000);
    } catch (err) {
      console.error(err);
      setFeedback({ type: 'error', text: 'Failed to upload cropped photo.' });
      setAvatarPreview(user?.avatar ? `${import.meta.env.VITE_API_URL || '/api'}/uploads/${user.avatar}` : null);
    } finally {
      setUploadingPhoto(false);
      setImageSrc(null);
    }
  };

  const ROLE_LABELS = {
    ADMIN: 'Administrator',
    EXPERT: 'STREAM Expert',
    STREAM_LAB: 'STREAM Hub',
    ILAB_SCHOOL: 'iLab School',
    CREATIVE_CORNER: 'Creative Corner',
  };

  /* ── shared glass styles ── */
  const glassCard = {
    background: 'rgba(255,255,255,0.65)',
    backdropFilter: 'blur(22px)',
    WebkitBackdropFilter: 'blur(22px)',
    border: '1px solid rgba(255,255,255,0.78)',
    borderRadius: '22px',
    boxShadow: '0 8px 32px rgba(99,102,241,0.08)',
  };

  const glassInput = {
    background: 'rgba(255,255,255,0.6)',
    border: '1px solid rgba(255,255,255,0.9)',
    backdropFilter: 'blur(8px)',
    WebkitBackdropFilter: 'blur(8px)',
    borderRadius: '12px',
    color: '#1e293b',
    outline: 'none',
    width: '100%',
    padding: '14px 18px',
    fontSize: '0.9rem',
    transition: 'border-color 0.2s, box-shadow 0.2s',
  };

  const gradientBtn = {
    background: 'linear-gradient(135deg,#2563eb,#1d4ed8)',
    color: '#ffffff',
    border: 'none',
    borderRadius: '12px',
    padding: '12px 28px',
    fontWeight: 700,
    fontSize: '0.9rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    boxShadow: '0 4px 18px rgba(99,102,241,0.35)',
    transition: 'opacity 0.2s, transform 0.2s',
  };

  return (
    <div style={{ maxWidth: '896px', margin: '0 auto', padding: '32px 24px' }}>
      <div className="animate-fade-in-up">

        {/* Header */}
        <section style={{ borderBottom: '1px solid rgba(99,102,241,0.12)', paddingBottom: '24px', marginBottom: '32px' }}>
          <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '2.5rem', color: '#1e1b4b', letterSpacing: '0.05em', margin: 0 }}>
            My Profile
          </h2>
        </section>

        {/* Feedback */}
        {feedback && (
          <div
            className="animate-fade-in-up"
            style={{
              padding: '14px 18px',
              borderRadius: '14px',
              marginBottom: '24px',
              fontSize: '0.875rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              background: feedback.type === 'error' ? 'rgba(239,68,68,0.1)' : 'rgba(34,197,94,0.1)',
              color: feedback.type === 'error' ? '#dc2626' : '#16a34a',
              border: `1px solid ${feedback.type === 'error' ? 'rgba(239,68,68,0.2)' : 'rgba(34,197,94,0.2)'}`,
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
              {feedback.type === 'error' ? 'error' : 'check_circle'}
            </span>
            {feedback.text}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '32px' }}>

          {/* ── Left: Avatar Card ── */}
          <div style={{ gridColumn: 'span 1' }}>
            <div style={{ ...glassCard, padding: '40px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>

              {/* Avatar with indigo gradient ring */}
              <div style={{ position: 'relative', marginBottom: '24px' }}>
                <div style={{
                  width: '160px', height: '160px', borderRadius: '50%',
                  background: 'linear-gradient(135deg,#2563eb,#1d4ed8)',
                  padding: '4px',
                  boxShadow: '0 0 0 4px rgba(99,102,241,0.15)',
                }}>
                  <div style={{
                    width: '100%', height: '100%', borderRadius: '50%',
                    overflow: 'hidden', position: 'relative',
                    background: 'rgba(238,236,255,0.8)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <span style={{ fontSize: '3.5rem', color: '#1e1b4b', fontWeight: 700, zIndex: 0 }}>
                      {user?.name?.charAt(0)?.toUpperCase()}
                    </span>
                    {avatarPreview && (
                      <img
                        src={avatarPreview}
                        alt="Profile"
                        style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', inset: 0, zIndex: 10, background: 'transparent' }}
                        onError={(e) => { e.target.style.display = 'none'; }}
                      />
                    )}
                    {uploadingPhoto && (
                      <div style={{
                        position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        backdropFilter: 'blur(4px)', zIndex: 20,
                      }}>
                        <span className="material-symbols-outlined animate-spin" style={{ color: '#1e1b4b', fontSize: '2rem' }}>refresh</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Camera button */}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingPhoto}
                  title="Upload Photo"
                  style={{
                    position: 'absolute', bottom: '4px', right: '4px',
                    width: '44px', height: '44px', borderRadius: '50%',
                    background: 'linear-gradient(135deg,#2563eb,#1d4ed8)',
                    border: '3px solid #fff',
                    color: '#1e1b4b', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 4px 12px rgba(99,102,241,0.4)',
                    transition: 'transform 0.2s',
                    opacity: uploadingPhoto ? 0.5 : 1,
                  }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>photo_camera</span>
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={onFileChange}
                  accept="image/jpeg, image/png, image/webp"
                  style={{ display: 'none' }}
                />
              </div>

              <h3 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#1e1b4b', margin: '0 0 6px' }}>{user?.name}</h3>
              <p style={{ color: '#475569', fontSize: '0.9rem', margin: '0 0 14px' }}>{user?.email}</p>
              <span style={{
                padding: '6px 18px',
                borderRadius: '999px',
                fontSize: '0.7rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                background: 'rgba(99,102,241,0.1)',
                color: '#1e1b4b',
                border: '1px solid rgba(99,102,241,0.2)',
              }}>
                {ROLE_LABELS[user?.role] || user?.role}
              </span>
            </div>
          </div>

          {/* ── Right: Form ── */}
          <div style={{ gridColumn: 'span 2' }}>
            <div style={{ ...glassCard, padding: '36px' }}>
              <h3 style={{
                fontSize: '1.15rem', fontWeight: 700, color: '#1e1b4b',
                marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px',
              }}>
                <span className="material-symbols-outlined" style={{ color: '#1e1b4b' }}>contact_page</span>
                Personal Details
              </h3>

              <form onSubmit={handleSaveProfile}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>

                  {/* Username (disabled) */}
                  <div>
                    <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: '#475569', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                      Username
                    </label>
                    <input
                      type="text"
                      value={user?.username || ''}
                      disabled
                      style={{ ...glassInput, opacity: 0.6, cursor: 'not-allowed', background: 'rgba(241,245,249,0.7)' }}
                    />
                  </div>

                  {/* Phone */}
                  <div>
                    <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: '#475569', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                      Phone Number
                    </label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      style={glassInput}
                      onFocus={e => { e.target.style.borderColor = '#1e1b4b'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.15)'; }}
                      onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.9)'; e.target.style.boxShadow = 'none'; }}
                    />
                  </div>
                </div>

                {/* Address */}
                <div style={{ marginBottom: '28px' }}>
                  <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: '#475569', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                    Residential Address
                  </label>
                  <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    rows="3"
                    placeholder="Enter your full address..."
                    style={{ ...glassInput, resize: 'none' }}
                    onFocus={e => { e.target.style.borderColor = '#1e1b4b'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.15)'; }}
                    onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.9)'; e.target.style.boxShadow = 'none'; }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="submit"
                    disabled={saving}
                    style={{ ...gradientBtn, opacity: saving ? 0.6 : 1 }}
                    onMouseEnter={e => { if (!saving) e.currentTarget.style.transform = 'translateY(-2px)'; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; }}
                  >
                    {saving ? (
                      <><span className="material-symbols-outlined animate-spin" style={{ fontSize: '16px' }}>refresh</span>Saving...</>
                    ) : (
                      <><span className="material-symbols-outlined" style={{ fontSize: '16px' }}>save</span>Save Details</>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>

        </div>
      </div>

      {/* ── Crop Modal ── */}
      {cropModalOpen && imageSrc && (
        <div
          className="animate-fade-in"
          style={{
            position: 'fixed', inset: 0, zIndex: 50,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '16px',
            background: 'rgba(30,27,75,0.55)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
          }}
        >
          <div style={{
            background: 'rgba(255,255,255,0.88)',
            backdropFilter: 'blur(28px)',
            WebkitBackdropFilter: 'blur(28px)',
            border: '1px solid rgba(255,255,255,0.9)',
            borderRadius: '22px',
            boxShadow: '0 24px 80px rgba(30,27,75,0.22)',
            width: '100%', maxWidth: '520px',
            display: 'flex', flexDirection: 'column',
            height: '600px', maxHeight: '100%',
            overflow: 'hidden',
          }}>
            {/* Header */}
            <div style={{
              padding: '20px 24px',
              borderBottom: '1px solid rgba(99,102,241,0.12)',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#1e1b4b', margin: 0 }}>Crop Profile Photo</h3>
              <button
                onClick={() => { setCropModalOpen(false); setImageSrc(null); }}
                style={{
                  width: '34px', height: '34px', borderRadius: '50%',
                  background: 'rgba(241,245,249,0.8)', border: 'none', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#475569', transition: 'background 0.2s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(99,102,241,0.1)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(241,245,249,0.8)'}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>close</span>
              </button>
            </div>

            {/* Cropper */}
            <div style={{ flex: 1, position: 'relative', background: 'rgba(15,10,40,0.9)' }}>
              <Cropper
                image={imageSrc}
                crop={crop}
                zoom={zoom}
                aspect={1}
                cropShape="round"
                showGrid={false}
                onCropChange={setCrop}
                onCropComplete={onCropComplete}
                onZoomChange={setZoom}
              />
            </div>

            {/* Footer */}
            <div style={{
              padding: '16px 24px',
              borderTop: '1px solid rgba(99,102,241,0.12)',
              background: 'rgba(248,249,255,0.6)',
              display: 'flex', alignItems: 'center', gap: '16px',
            }}>
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '10px', color: '#475569' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>zoom_out</span>
                <input
                  type="range"
                  value={zoom}
                  min={1}
                  max={3}
                  step={0.1}
                  aria-labelledby="Zoom"
                  onChange={(e) => setZoom(e.target.value)}
                  style={{ flex: 1, accentColor: '#1e1b4b', height: '4px' }}
                />
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>zoom_in</span>
              </div>
              <button
                onClick={handleUploadCroppedImage}
                style={gradientBtn}
                onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.04)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
              >
                Save Photo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
