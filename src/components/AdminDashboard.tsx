import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Lock,
  LogOut,
  Save,
  Upload,
  Plus,
  Trash2,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Calendar,
  Video,
  Image as ImageIcon,
  Users,
  Home,
  MapPin,
  ArrowLeft,
  ExternalLink,
  Eye,
  RotateCcw,
  Clock,
  X,
} from 'lucide-react';
import { useCms } from '../cms/CmsContext';
import { BookingEnquiry, CmsContent, Stylist } from '../types';
import { buildWhatsAppUrl } from '../data/salonData';

type AdminTab = 'bookings' | 'home' | 'cuts' | 'ambience' | 'crew' | 'about_visit';

interface ChangeEntry {
  section: string;
  label: string;
  before: string;
  after: string;
}

interface ToastState {
  type: 'ok' | 'err' | 'info';
  text: string;
}

interface ConfirmState {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
}

function computeChanges(live: CmsContent, draft: CmsContent): ChangeEntry[] {
  const changes: ChangeEntry[] = [];

  const textFields: { key: keyof CmsContent; section: string; label: string }[] = [
    { key: 'heroVideoUrl', section: 'Home', label: 'Hero Background Video' },
    { key: 'heroPosterUrl', section: 'Home', label: 'Hero Poster Image' },
    { key: 'heroTagline', section: 'Home', label: 'Hero Tagline' },
    { key: 'heroSubtitle', section: 'Home', label: 'Hero Subtitle' },
    { key: 'bridalHeading', section: 'Home', label: 'Bridal Heading' },
    { key: 'bridalBody', section: 'Home', label: 'Bridal Description' },
    { key: 'aboutHeading', section: 'About & Visit', label: 'About Heading' },
    { key: 'aboutBody', section: 'About & Visit', label: 'About Description' },
    { key: 'visitHeading', section: 'About & Visit', label: 'Visit Heading' },
    { key: 'visitAddress', section: 'About & Visit', label: 'Full Address' },
    { key: 'visitHours', section: 'About & Visit', label: 'Opening Hours' },
  ];

  for (const f of textFields) {
    const b = String(live[f.key] ?? '');
    const a = String(draft[f.key] ?? '');
    if (b !== a) changes.push({ section: f.section, label: f.label, before: b, after: a });
  }

  const photoLabels: Record<keyof CmsContent['photos'], { section: string; label: string }> = {
    crewMain: { section: 'Home', label: 'Landing Crew Photo' },
    frontMain: { section: 'About & Visit', label: 'Visit Storefront Photo' },
    frontLocation: { section: 'About & Visit', label: 'About Building Photo' },
    reception: { section: 'Home', label: 'Reception Photo' },
    waiting: { section: 'Home', label: 'Waiting Lounge Photo' },
    haircare: { section: 'Home', label: 'Hair Care Photo' },
    makeup1: { section: 'Home', label: 'Bridal Room Photo 1' },
    makeup2: { section: 'Home', label: 'Bridal Room Photo 2' },
    footerBg: { section: 'Home', label: 'Footer Background Photo' },
  };

  (Object.keys(photoLabels) as (keyof CmsContent['photos'])[]).forEach((k) => {
    if (live.photos[k] !== draft.photos[k]) {
      changes.push({
        section: photoLabels[k].section,
        label: photoLabels[k].label,
        before: live.photos[k],
        after: draft.photos[k],
      });
    }
  });

  draft.reviews.forEach((rev, i) => {
    const orig = live.reviews[i];
    if (!orig) return;
    if (
      orig.name !== rev.name ||
      orig.service !== rev.service ||
      orig.rating !== rev.rating ||
      orig.date !== rev.date ||
      orig.comment !== rev.comment
    ) {
      changes.push({
        section: 'Home',
        label: `Review #${i + 1} (${rev.name})`,
        before: `${orig.name} (${orig.rating}): ${orig.comment}`,
        after: `${rev.name} (${rev.rating}): ${rev.comment}`,
      });
    }
  });

  draft.reels.forEach((reel, i) => {
    const orig = live.reels[i];
    if (!orig) return;
    if (
      orig.title !== reel.title ||
      orig.categoryLabel !== reel.categoryLabel ||
      orig.videoUrl !== reel.videoUrl ||
      orig.orientation !== reel.orientation ||
      orig.description !== reel.description
    ) {
      changes.push({
        section: 'Cuts',
        label: `${reel.title} (${reel.id})`,
        before: `${orig.title} • ${orig.videoUrl}`,
        after: `${reel.title} • ${reel.videoUrl}`,
      });
    }
  });

  draft.gallery.forEach((item, i) => {
    const orig = live.gallery[i];
    if (!orig) return;
    if (
      orig.title !== item.title ||
      orig.imageUrl !== item.imageUrl ||
      (orig.description || '') !== (item.description || '')
    ) {
      changes.push({
        section: 'Ambience',
        label: item.title,
        before: `${orig.title} • ${orig.imageUrl}`,
        after: `${item.title} • ${item.imageUrl}`,
      });
    }
  });

  const liveCrew = live.stylists.filter((s) => s.id !== 'any');
  const draftCrew = draft.stylists.filter((s) => s.id !== 'any');
  draftCrew.forEach((m) => {
    const orig = liveCrew.find((x) => x.id === m.id);
    if (!orig) {
      changes.push({ section: 'Crew', label: `Added: ${m.name}`, before: '(new)', after: `${m.name} — ${m.role}` });
    } else if (
      orig.name !== m.name ||
      orig.role !== m.role ||
      orig.avatar !== m.avatar ||
      (orig.bio || '') !== (m.bio || '')
    ) {
      changes.push({
        section: 'Crew',
        label: `Edited: ${m.name}`,
        before: `${orig.name} (${orig.role})`,
        after: `${m.name} (${m.role})`,
      });
    }
  });
  liveCrew.forEach((orig) => {
    if (!draftCrew.some((m) => m.id === orig.id)) {
      changes.push({ section: 'Crew', label: `Removed: ${orig.name}`, before: `${orig.name} (${orig.role})`, after: '(deleted)' });
    }
  });

  return changes;
}

interface UploadControlProps {
  label: string;
  value: string;
  accept: string;
  resourceType: 'image' | 'video';
  onChange: (nextUrl: string) => void;
  onNotify: (type: ToastState['type'], text: string) => void;
}

const UploadControl: React.FC<UploadControlProps> = ({
  label,
  value,
  accept,
  resourceType,
  onChange,
  onNotify,
}) => {
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    onNotify('info', `Uploading ${resourceType === 'video' ? 'video' : 'photo'}...`);

    try {
      const sigRes = await fetch('/api/admin/upload-signature', { method: 'POST' });
      const sig = await sigRes.json();
      if (!sig?.configured) {
        onNotify('err', 'Upload service is not configured yet. Please paste a direct URL.');
        return;
      }

      const form = new FormData();
      form.append('file', file);
      form.append('api_key', sig.apiKey);
      form.append('timestamp', String(sig.timestamp));
      form.append('signature', sig.signature);
      form.append('folder', sig.folder);

      const upRes = await fetch(
        `https://api.cloudinary.com/v1_1/${sig.cloudName}/${resourceType}/upload`,
        { method: 'POST', body: form }
      );
      const upData = await upRes.json();
      if (!upRes.ok || !upData?.secure_url) {
        onNotify('err', upData?.error?.message || 'Upload failed. Please try again.');
        return;
      }

      const finalUrl =
        resourceType === 'image'
          ? upData.secure_url.replace('/upload/', '/upload/f_webp,q_auto,w_1200/')
          : upData.secure_url.replace('/upload/', '/upload/f_mp4,q_auto/');
      onChange(finalUrl);
      onNotify('ok', `${resourceType === 'image' ? 'Image' : 'Video'} uploaded! Click Review & Save to publish.`);
    } catch {
      onNotify('err', 'Upload failed. Check your internet connection.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="p-3.5 rounded-2xl bg-[#FCF9EC]/85 border border-[#00105B]/10">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="relative w-full h-40 sm:w-32 sm:h-28 rounded-xl overflow-hidden border border-[#D4AF37]/60 bg-[#00105B]/10 shrink-0 shadow-xs flex items-center justify-center">
          {value ? (
            resourceType === 'image' ? (
              <img src={value} alt={label} className="w-full h-full object-cover object-top" loading="lazy" />
            ) : (
              <video src={value} muted playsInline preload="metadata" className="w-full h-full object-cover" />
            )
          ) : (
            <ImageIcon className="w-6 h-6 text-[#00105B]/35" />
          )}
          <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#00105B]/85 text-[#FCF9EC] text-[9px] font-bold uppercase tracking-wider">
            {resourceType === 'video' ? 'Video' : 'Photo'}
          </span>
        </div>

        <div className="flex-1 min-w-0 space-y-2.5">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#00105B]/80 block">
            {label}
          </span>
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={resourceType === 'video' ? 'Paste direct .mp4 URL' : 'Paste image URL or /images/...'}
            className="input input-bordered h-10 min-h-10 w-full bg-white border-[#00105B]/15 text-xs text-[#00105B] rounded-xl px-3.5"
          />
          <label
            className={`btn h-9 min-h-9 px-4 rounded-xl text-xs font-bold cursor-pointer ${
              uploading
                ? 'bg-[#C9B5E0]/60 text-[#00105B]'
                : 'bg-[#C9B5E0]/85 hover:bg-[#C9B5E0] text-[#00105B] border-0'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{uploading ? 'Uploading...' : `Upload ${resourceType === 'video' ? 'MP4' : 'Photo'}`}</span>
            <input type="file" accept={accept} onChange={handleFile} className="hidden" disabled={uploading} />
          </label>
        </div>
      </div>
    </div>
  );
};

export const AdminDashboard: React.FC = () => {
  const { content, setContent } = useCms();
  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [sessionExpiresAt, setSessionExpiresAt] = useState<number | null>(null);
  const [remainingSec, setRemainingSec] = useState<number | null>(null);
  const [resettingSession, setResettingSession] = useState(false);
  const [warnDismissed, setWarnDismissed] = useState(false);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>('bookings');
  const [showReviewStep, setShowReviewStep] = useState(false);
  const [draft, setDraft] = useState<CmsContent>(content);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [confirmModal, setConfirmModal] = useState<ConfirmState | null>(null);

  const [bookings, setBookings] = useState<BookingEnquiry[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);

  const [newCrewName, setNewCrewName] = useState('');
  const [newCrewRole, setNewCrewRole] = useState('');
  const [newCrewBio, setNewCrewBio] = useState('');
  const [newCrewAvatar, setNewCrewAvatar] = useState('/images/salon/crew/crew-1.webp');

  const notify = useCallback((type: ToastState['type'], text: string) => {
    setToast({ type, text });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    setDraft(content);
  }, [content]);

  const pendingChanges = useMemo(() => computeChanges(content, draft), [content, draft]);

  const loadBookings = useCallback(async () => {
    setLoadingBookings(true);
    try {
      const res = await fetch('/api/bookings');
      if (res.ok) {
        const data = await res.json();
        setBookings(Array.isArray(data?.bookings) ? data.bookings : []);
      }
    } finally {
      setLoadingBookings(false);
    }
  }, []);

  const checkSession = useCallback(async () => {
    setChecking(true);
    try {
      const res = await fetch('/api/admin/session');
      if (res.ok) {
        const data = await res.json();
        setAuthenticated(Boolean(data?.authenticated));
        setSessionExpiresAt(typeof data?.expiresAt === 'number' ? data.expiresAt : null);
        if (data?.authenticated) loadBookings();
      }
    } finally {
      setChecking(false);
    }
  }, [loadBookings]);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  useEffect(() => {
    if (!authenticated || !sessionExpiresAt) {
      setRemainingSec(null);
      return;
    }

    const tick = () => {
      const left = Math.max(0, Math.floor((sessionExpiresAt - Date.now()) / 1000));
      setRemainingSec(left);
      if (left <= 0) {
        fetch('/api/admin/logout', { method: 'POST' }).catch(() => {});
        setAuthenticated(false);
        setSessionExpiresAt(null);
        setBookings([]);
        setLoginError('Your session expired. Please log in again.');
      }
    };

    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [authenticated, sessionExpiresAt]);

  const handleResetSession = async () => {
    setResettingSession(true);
    try {
      const res = await fetch('/api/admin/refresh-session', { method: 'POST' });
      const data = await res.json();
      if (res.ok && typeof data?.expiresAt === 'number') {
        setSessionExpiresAt(data.expiresAt);
        setWarnDismissed(false);
        notify('ok', 'Session timer reset.');
      } else {
        notify('err', 'Could not reset session. Please log in again.');
      }
    } catch {
      notify('err', 'Network error while resetting session.');
    } finally {
      setResettingSession(false);
    }
  };

  const formatCountdown = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data?.error || 'Login failed');
        return;
      }
      setPassword('');
      setWarnDismissed(false);
      await checkSession();
    } catch {
      setLoginError('Unable to reach server.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    setAuthenticated(false);
    setSessionExpiresAt(null);
    setBookings([]);
    setConfirmModal(null);
  };

  const handleSaveCms = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/cms/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: draft }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify('err', data?.error || 'Save failed.');
        return;
      }
      if (data?.content) setContent(data.content);
      setShowReviewStep(false);
      const cleaned = Number(data?.cleanedAssets || 0);
      notify(
        'ok',
        cleaned > 0
          ? `Saved live! Cleaned up ${cleaned} unused media file${cleaned === 1 ? '' : 's'}.`
          : 'Saved! All changes are now live on the website.'
      );
    } catch {
      notify('err', 'Network error while saving.');
    } finally {
      setSaving(false);
    }
  };

  const requestDiscard = () => {
    setConfirmModal({
      title: 'Discard all unsaved changes?',
      message: `You have ${pendingChanges.length} unsaved change(s). This will reset the editor back to the live website.`,
      confirmLabel: 'Discard Changes',
      onConfirm: () => {
        setDraft(content);
        setShowReviewStep(false);
        setConfirmModal(null);
        notify('info', 'Unsaved changes discarded.');
      },
    });
  };

  const requestRemoveCrew = (member: Stylist) => {
    setConfirmModal({
      title: `Remove ${member.name}?`,
      message: `${member.name} (${member.role}) will be removed from the Crew page and booking dropdown after you Review & Save.`,
      confirmLabel: `Remove ${member.name}`,
      onConfirm: () => {
        setDraft((prev) => ({
          ...prev,
          stylists: prev.stylists.filter((s) => s.id !== member.id),
        }));
        setConfirmModal(null);
        notify('ok', `Removed ${member.name}. Click Review & Save to publish.`);
      },
    });
  };

  const handleUpdateBookingStatus = async (id: string, status: BookingEnquiry['status']) => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
    const res = await fetch('/api/bookings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      notify('ok', 'Booking status updated.');
    } else {
      notify('err', 'Failed to update booking status.');
    }
  };

  const handleAddCrew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCrewName.trim() || !newCrewRole.trim()) return;
    const slug = newCrewName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const member: Stylist = {
      id: `crew-${slug}-${Date.now().toString().slice(-4)}`,
      name: newCrewName.trim(),
      role: newCrewRole.trim(),
      specialty: newCrewRole.trim(),
      experienceYears: 5,
      availableDays: [0, 1, 2, 3, 4, 5, 6],
      avatar: newCrewAvatar.trim() || '/images/salon/crew/crew-1.webp',
      bio: newCrewBio.trim() || `${newCrewRole.trim()} at Real Looks Unisex Salon.`,
      specialties: [newCrewRole.trim()],
    };
    setDraft((prev) => ({ ...prev, stylists: [...prev.stylists, member] }));
    setNewCrewName('');
    setNewCrewRole('');
    setNewCrewBio('');
    notify('ok', `Added ${member.name}! Click Review & Save to publish.`);
  };

  // Booking dashboard stats & service breakdown
  const stats = useMemo(() => {
    const sent = bookings.filter((b) => b.status === 'SENT_WHATSAPP').length;
    const confirmed = bookings.filter((b) => b.status === 'CONFIRMED').length;
    const completed = bookings.filter((b) => b.status === 'COMPLETED').length;
    const serviceCounts: Record<string, number> = {};
    bookings.forEach((b) => {
      serviceCounts[b.serviceName] = (serviceCounts[b.serviceName] || 0) + 1;
    });
    const topServices = Object.entries(serviceCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    const maxCount = Math.max(1, ...topServices.map(([, c]) => c), sent, confirmed, completed);
    return { total: bookings.length, sent, confirmed, completed, topServices, maxCount };
  }, [bookings]);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="glass-surface rounded-3xl px-8 py-6 text-sm font-bold text-[#00105B]">
          Checking admin session...
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-md glass-cream rounded-3xl p-6 sm:p-8 border border-[#D4AF37]/55 shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#00105B] border border-[#D4AF37]/80 flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5 text-[#D4AF37]" />
            </div>
            <h1 className="text-2xl font-extrabold text-[#00105B]">Real Looks Admin</h1>
            <p className="text-xs text-[#00105B]/70">Sign in to manage website content & bookings</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <label className="form-control w-full block">
              <span className="text-xs font-bold uppercase tracking-wider text-[#00105B]/75 mb-1.5 block">
                Username
              </span>
              <input
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                className="input input-bordered h-11 min-h-11 w-full bg-white border-[#00105B]/15 rounded-xl text-sm text-[#00105B] px-4"
              />
            </label>

            <label className="form-control w-full block">
              <span className="text-xs font-bold uppercase tracking-wider text-[#00105B]/75 mb-1.5 block">
                Password
              </span>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="input input-bordered h-11 min-h-11 w-full bg-white border-[#00105B]/15 rounded-xl text-sm text-[#00105B] px-4"
              />
            </label>

            {loginError && (
              <p className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="btn h-11 min-h-11 w-full bg-[#00105B] hover:bg-[#6061B6] text-[#FCF9EC] font-bold text-xs uppercase tracking-wider rounded-xl glass-btn gold-border-btn"
            >
              <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
              <span>{loggingIn ? 'Signing in...' : 'Sign In'}</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  const TABS: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'bookings', label: `Bookings (${bookings.length})`, icon: <Calendar className="w-3.5 h-3.5" /> },
    { id: 'home', label: 'Home', icon: <Home className="w-3.5 h-3.5" /> },
    { id: 'cuts', label: 'Cuts', icon: <Video className="w-3.5 h-3.5" /> },
    { id: 'ambience', label: 'Ambience', icon: <ImageIcon className="w-3.5 h-3.5" /> },
    { id: 'crew', label: 'Crew', icon: <Users className="w-3.5 h-3.5" /> },
    { id: 'about_visit', label: 'About & Visit', icon: <MapPin className="w-3.5 h-3.5" /> },
  ];

  const showSessionAlert = remainingSec !== null && remainingSec <= 120 && remainingSec > 0 && !warnDismissed;

  return (
    <div className="min-h-screen bg-[#FCF9EC] py-6 px-4 sm:px-6 lg:px-8 pb-28">
      {/* Floating Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed top-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl border text-xs font-bold max-w-sm ${
            toast.type === 'ok'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : toast.type === 'err'
              ? 'bg-red-50 border-red-300 text-red-900'
              : 'bg-white border-[#D4AF37]/70 text-[#00105B]'
          }`}
        >
          {toast.type === 'err' ? (
            <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          )}
          <span className="flex-1">{toast.text}</span>
          <button type="button" onClick={() => setToast(null)} aria-label="Dismiss message">
            <X className="w-3.5 h-3.5 opacity-60" />
          </button>
        </div>
      )}

      {/* Confirmation Alert Modal */}
      {confirmModal && (
        <div className="fixed inset-0 z-50 bg-[#00105B]/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#FCF9EC] rounded-3xl p-6 border border-[#D4AF37]/70 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-100 text-red-700 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#00105B]">{confirmModal.title}</h3>
                <p className="text-xs text-[#00105B]/75 mt-1 leading-relaxed">{confirmModal.message}</p>
              </div>
            </div>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="btn btn-sm bg-white border border-[#00105B]/15 text-[#00105B] rounded-xl font-bold text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmModal.onConfirm}
                className="btn btn-sm bg-red-600 hover:bg-red-700 text-white border-0 rounded-xl font-bold text-xs"
              >
                {confirmModal.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2-Minute Session Expiry Alert Modal */}
      {showSessionAlert && (
        <div className="fixed inset-0 z-50 bg-[#00105B]/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#FCF9EC] rounded-3xl p-6 border-2 border-amber-400 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#00105B]">
                  Session Expiring Soon ({formatCountdown(remainingSec!)})
                </h3>
                <p className="text-xs text-[#00105B]/75 mt-1 leading-relaxed">
                  For security, your admin session will expire in under 2 minutes. Reset the timer to stay signed in.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setWarnDismissed(true)}
                className="btn btn-sm bg-white border border-[#00105B]/15 text-[#00105B] rounded-xl font-bold text-xs"
              >
                Dismiss
              </button>
              <button
                type="button"
                onClick={handleResetSession}
                disabled={resettingSession}
                className="btn btn-sm bg-[#00105B] hover:bg-[#6061B6] text-[#FCF9EC] rounded-xl font-bold text-xs gold-border-btn"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-[#D4AF37] ${resettingSession ? 'animate-spin' : ''}`} />
                <span>{resettingSession ? 'Resetting...' : 'Reset Session Timer'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto space-y-6">
        {/* Clean Minimal CMS Toolbar (No Site Header/Footer, No Tech Badges) */}
        <div className="glass-cream rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#D4AF37]/45">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#00105B]">Real Looks CMS</h1>
            {remainingSec !== null && (
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-[11px] font-bold tabular-nums ${
                  remainingSec <= 120
                    ? 'bg-red-100 text-red-800'
                    : remainingSec <= 300
                    ? 'bg-amber-100 text-amber-900'
                    : 'bg-[#C9B5E0]/55 text-[#00105B]'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                {formatCountdown(remainingSec)}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {pendingChanges.length > 0 && !showReviewStep && (
              <button
                type="button"
                onClick={() => setShowReviewStep(true)}
                className="btn h-9 min-h-9 px-4 bg-[#00105B] hover:bg-[#6061B6] text-[#FCF9EC] font-bold text-xs rounded-xl glass-btn gold-border-btn"
              >
                <Eye className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Review & Save ({pendingChanges.length})</span>
              </button>
            )}
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn h-9 min-h-9 px-4 bg-white hover:bg-[#C9B5E0]/45 text-[#00105B] border border-[#00105B]/15 font-bold text-xs rounded-xl"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#6061B6]" />
              <span>View Site</span>
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="btn h-9 min-h-9 px-4 bg-white hover:bg-red-50 text-[#00105B] border border-[#00105B]/15 font-bold text-xs rounded-xl"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Review Changes View */}
        {showReviewStep ? (
          <div className="glass-surface rounded-3xl p-6 sm:p-8 space-y-6 border border-[#D4AF37]/60">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-[#00105B]">Review Changes Before Publishing</h2>
                <p className="text-xs text-[#00105B]/70 mt-1">
                  Check every update below. Go back to fix anything, or confirm to save live.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowReviewStep(false)}
                className="btn h-9 min-h-9 px-4 bg-white hover:bg-[#C9B5E0]/45 text-[#00105B] border border-[#00105B]/15 font-bold text-xs rounded-xl self-start"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Editor</span>
              </button>
            </div>

            <div className="space-y-3">
              {pendingChanges.map((ch, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-white/90 border border-[#00105B]/10 space-y-1.5">
                  <span className="inline-block px-2 py-0.5 rounded bg-[#C9B5E0]/60 text-[#00105B] text-[10px] font-bold uppercase">
                    {ch.section}
                  </span>
                  <h3 className="text-sm font-extrabold text-[#00105B]">{ch.label}</h3>
                  <p className="text-xs text-[#00105B]/60 break-all">
                    <strong>Before:</strong> {ch.before}
                  </p>
                  <p className="text-xs text-emerald-800 font-semibold break-all">
                    <strong>After:</strong> {ch.after}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#00105B]/10">
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowReviewStep(false)}
                  className="btn h-10 min-h-10 px-4 bg-white hover:bg-[#C9B5E0]/45 text-[#00105B] border border-[#00105B]/15 font-bold text-xs rounded-xl"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Edit</span>
                </button>
                <button
                  type="button"
                  onClick={requestDiscard}
                  className="btn h-10 min-h-10 px-4 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold text-xs rounded-xl"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Discard All</span>
                </button>
              </div>
              <button
                type="button"
                onClick={handleSaveCms}
                disabled={saving}
                className="btn h-10 min-h-10 px-6 bg-[#00105B] hover:bg-[#6061B6] text-[#FCF9EC] font-bold text-xs rounded-xl glass-btn gold-border-btn"
              >
                <Save className="w-4 h-4 text-[#D4AF37]" />
                <span>{saving ? 'Saving Live...' : 'Confirm & Save Live'}</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Page-Wise Tabs */}
            <div className="flex flex-wrap gap-2">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`btn h-9 min-h-9 px-4 rounded-xl text-xs font-bold ${
                    tab === t.id
                      ? 'bg-[#00105B] text-[#FCF9EC] gold-border-btn'
                      : 'glass-surface text-[#00105B]/80 hover:bg-[#C9B5E0]/50'
                  }`}
                >
                  {t.icon}
                  <span>{t.label}</span>
                </button>
              ))}
            </div>

            {/* Tab 1: Bookings Dashboard + Graphs */}
            {tab === 'bookings' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: 'Total Enquiries', value: stats.total, bg: 'bg-[#00105B] text-[#FCF9EC]' },
                    { label: 'Sent to WhatsApp', value: stats.sent, bg: 'bg-white text-[#00105B]' },
                    { label: 'Confirmed', value: stats.confirmed, bg: 'bg-[#C9B5E0]/55 text-[#00105B]' },
                    { label: 'Completed', value: stats.completed, bg: 'bg-emerald-50 text-emerald-900' },
                  ].map((kpi) => (
                    <div key={kpi.label} className={`rounded-2xl p-5 border border-[#00105B]/10 shadow-xs ${kpi.bg}`}>
                      <p className="text-[11px] font-bold uppercase tracking-wider opacity-75">{kpi.label}</p>
                      <p className="text-3xl font-extrabold mt-1">{kpi.value}</p>
                    </div>
                  ))}
                </div>

                {/* Simple Visual Graphs */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <div className="glass-surface rounded-3xl p-5 sm:p-6 space-y-4">
                    <h3 className="text-sm font-extrabold text-[#00105B]">Enquiry Status Breakdown</h3>
                    <div className="space-y-3">
                      {[
                        { label: 'Sent to WhatsApp', count: stats.sent, color: 'bg-[#6061B6]' },
                        { label: 'Confirmed', count: stats.confirmed, color: 'bg-[#D4AF37]' },
                        { label: 'Completed', count: stats.completed, color: 'bg-emerald-600' },
                      ].map((row) => (
                        <div key={row.label} className="space-y-1">
                          <div className="flex justify-between text-xs font-semibold text-[#00105B]/80">
                            <span>{row.label}</span>
                            <span>{row.count}</span>
                          </div>
                          <div className="h-3 rounded-full bg-[#00105B]/10 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${row.color} transition-all duration-500`}
                              style={{ width: `${stats.total ? (row.count / stats.total) * 100 : 0}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="glass-surface rounded-3xl p-5 sm:p-6 space-y-4">
                    <h3 className="text-sm font-extrabold text-[#00105B]">Top Requested Services</h3>
                    {stats.topServices.length === 0 ? (
                      <p className="text-xs text-[#00105B]/60 pt-4">Bookings will appear here once visitors enquire.</p>
                    ) : (
                      <div className="space-y-3">
                        {stats.topServices.map(([name, count]) => (
                          <div key={name} className="space-y-1">
                            <div className="flex justify-between text-xs font-semibold text-[#00105B]/80 gap-2">
                              <span className="truncate">{name}</span>
                              <span>{count}</span>
                            </div>
                            <div className="h-3 rounded-full bg-[#00105B]/10 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[#00105B] transition-all duration-500"
                                style={{ width: `${(count / stats.maxCount) * 100}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Enquiry Cards */}
                <div className="glass-surface rounded-3xl p-5 sm:p-6 space-y-5">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-lg font-extrabold text-[#00105B]">WhatsApp Booking Watch</h2>
                    <button
                      type="button"
                      onClick={loadBookings}
                      disabled={loadingBookings}
                      className="btn h-9 min-h-9 px-4 bg-white border border-[#00105B]/15 text-[#00105B] rounded-xl text-xs font-bold"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${loadingBookings ? 'animate-spin' : ''}`} />
                      <span>Refresh</span>
                    </button>
                  </div>

                  {bookings.length === 0 ? (
                    <div className="p-8 text-center rounded-2xl bg-white/75 text-sm text-[#00105B]/65">
                      No WhatsApp booking enquiries recorded yet.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {bookings.map((b) => (
                        <div key={b.id} className="p-5 rounded-2xl bg-white/90 border border-[#00105B]/10 space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#C9B5E0]/60 text-[#00105B]">
                                {b.id}
                              </span>
                              <h3 className="text-sm font-extrabold text-[#00105B] mt-1.5">
                                {b.customerName} • {b.phone}
                              </h3>
                            </div>
                            <select
                              value={b.status}
                              onChange={(e) =>
                                handleUpdateBookingStatus(b.id, e.target.value as BookingEnquiry['status'])
                              }
                              className="select select-xs bg-[#FCF9EC] border-[#D4AF37]/60 text-[11px] font-bold text-[#00105B] rounded-lg"
                            >
                              <option value="SENT_WHATSAPP">Sent to WhatsApp</option>
                              <option value="CONFIRMED">Confirmed</option>
                              <option value="COMPLETED">Completed</option>
                            </select>
                          </div>
                          <div className="text-xs text-[#00105B]/80 space-y-1">
                            <p><strong>Service:</strong> {b.serviceName}</p>
                            <p><strong>Crew:</strong> {b.stylistName}</p>
                            <p><strong>Slot:</strong> {b.date} at {b.time}</p>
                            <p className="text-[11px] text-[#00105B]/55">
                              {new Date(b.createdAt).toLocaleString()}
                            </p>
                          </div>
                          <div className="pt-1 flex gap-2">
                            <a href={`tel:+91${b.phone}`} className="btn btn-xs bg-[#FCF9EC] border border-[#00105B]/15 text-[#00105B] rounded-lg">
                              Call
                            </a>
                            <a
                              href={buildWhatsAppUrl(`Hi ${b.customerName}, regarding your Real Looks booking (${b.id}) for ${b.serviceName} on ${b.date} at ${b.time}.`)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-xs bg-[#00105B] text-[#FCF9EC] rounded-lg"
                            >
                              WhatsApp
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Tab 2: Home (Landing + Trusted Reviews) */}
            {tab === 'home' && (
              <div className="space-y-6">
                <div className="glass-surface rounded-3xl p-5 sm:p-6 space-y-5">
                  <h2 className="text-lg font-extrabold text-[#00105B]">Hero Section</h2>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    <UploadControl
                      label="Hero Background Video (Landscape)"
                      value={draft.heroVideoUrl}
                      accept="video/mp4,video/webm"
                      resourceType="video"
                      onNotify={notify}
                      onChange={(v) => setDraft({ ...draft, heroVideoUrl: v })}
                    />
                    <UploadControl
                      label="Hero Poster Image"
                      value={draft.heroPosterUrl}
                      accept="image/*"
                      resourceType="image"
                      onNotify={notify}
                      onChange={(v) => setDraft({ ...draft, heroPosterUrl: v })}
                    />
                    <label className="flex flex-col gap-1.5 w-full">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#00105B]/75">Hero Tagline</span>
                      <input
                        type="text"
                        value={draft.heroTagline}
                        onChange={(e) => setDraft({ ...draft, heroTagline: e.target.value })}
                        className="input input-bordered h-10 min-h-10 w-full bg-white rounded-xl text-xs text-[#00105B] px-3.5"
                      />
                    </label>
                    <label className="flex flex-col gap-1.5 w-full">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#00105B]/75">Hero Subtitle</span>
                      <input
                        type="text"
                        value={draft.heroSubtitle}
                        onChange={(e) => setDraft({ ...draft, heroSubtitle: e.target.value })}
                        className="input input-bordered h-10 min-h-10 w-full bg-white rounded-xl text-xs text-[#00105B] px-3.5"
                      />
                    </label>
                  </div>
                </div>

                <div className="glass-surface rounded-3xl p-5 sm:p-6 space-y-5">
                  <h2 className="text-lg font-extrabold text-[#00105B]">Landing Photos</h2>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    <UploadControl label="Bridal Room Photo 1" value={draft.photos.makeup1} accept="image/*" resourceType="image" onNotify={notify} onChange={(v) => setDraft({ ...draft, photos: { ...draft.photos, makeup1: v } })} />
                    <UploadControl label="Bridal Room Photo 2" value={draft.photos.makeup2} accept="image/*" resourceType="image" onNotify={notify} onChange={(v) => setDraft({ ...draft, photos: { ...draft.photos, makeup2: v } })} />
                    <UploadControl label="Crew Spotlight Photo" value={draft.photos.crewMain} accept="image/*" resourceType="image" onNotify={notify} onChange={(v) => setDraft({ ...draft, photos: { ...draft.photos, crewMain: v } })} />
                    <UploadControl label="Footer Background Photo" value={draft.photos.footerBg} accept="image/*" resourceType="image" onNotify={notify} onChange={(v) => setDraft({ ...draft, photos: { ...draft.photos, footerBg: v } })} />
                    <UploadControl label="Ambience Preview 1 (Reception)" value={draft.photos.reception} accept="image/*" resourceType="image" onNotify={notify} onChange={(v) => setDraft({ ...draft, photos: { ...draft.photos, reception: v } })} />
                    <UploadControl label="Ambience Preview 2 (Waiting Lounge)" value={draft.photos.waiting} accept="image/*" resourceType="image" onNotify={notify} onChange={(v) => setDraft({ ...draft, photos: { ...draft.photos, waiting: v } })} />
                    <UploadControl label="Ambience Preview 3 (Hair Care)" value={draft.photos.haircare} accept="image/*" resourceType="image" onNotify={notify} onChange={(v) => setDraft({ ...draft, photos: { ...draft.photos, haircare: v } })} />
                  </div>
                </div>

                <div className="glass-surface rounded-3xl p-5 sm:p-6 space-y-5">
                  <h2 className="text-lg font-extrabold text-[#00105B]">Trusted Across Aurangabad (Reviews)</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {draft.reviews.map((rev, idx) => (
                      <div key={rev.id} className="p-5 rounded-2xl bg-white/90 border border-[#00105B]/10 space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <input type="text" value={rev.name} onChange={(e) => { const next = [...draft.reviews]; next[idx] = { ...rev, name: e.target.value }; setDraft({ ...draft, reviews: next }); }} placeholder="Name" className="input input-bordered h-9 min-h-9 bg-white rounded-xl text-xs font-bold px-3" />
                          <input type="text" value={rev.service} onChange={(e) => { const next = [...draft.reviews]; next[idx] = { ...rev, service: e.target.value }; setDraft({ ...draft, reviews: next }); }} placeholder="Service" className="input input-bordered h-9 min-h-9 bg-white rounded-xl text-xs px-3" />
                          <input type="number" step="0.1" min="1" max="5" value={rev.rating} onChange={(e) => { const next = [...draft.reviews]; next[idx] = { ...rev, rating: Number(e.target.value) || 5 }; setDraft({ ...draft, reviews: next }); }} className="input input-bordered h-9 min-h-9 bg-white rounded-xl text-xs px-3" />
                          <input type="text" value={rev.date} onChange={(e) => { const next = [...draft.reviews]; next[idx] = { ...rev, date: e.target.value }; setDraft({ ...draft, reviews: next }); }} placeholder="Date" className="input input-bordered h-9 min-h-9 bg-white rounded-xl text-xs px-3" />
                        </div>
                        <textarea rows={3} value={rev.comment} onChange={(e) => { const next = [...draft.reviews]; next[idx] = { ...rev, comment: e.target.value }; setDraft({ ...draft, reviews: next }); }} className="textarea textarea-bordered w-full bg-white rounded-xl text-xs p-3" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: Cuts (Videos) */}
            {tab === 'cuts' && (
              <div className="glass-surface rounded-3xl p-5 sm:p-6 space-y-5">
                <h2 className="text-lg font-extrabold text-[#00105B]">Cuts Page Videos</h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {draft.reels.map((reel, idx) => (
                    <div key={reel.id} className="p-5 rounded-2xl bg-white/90 border border-[#00105B]/10 space-y-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase text-[#6061B6]">{reel.id}</span>
                        <select value={reel.orientation || 'portrait'} onChange={(e) => { const next = [...draft.reels]; next[idx] = { ...reel, orientation: e.target.value as 'portrait' | 'landscape' }; setDraft({ ...draft, reels: next }); }} className="select select-xs bg-[#FCF9EC] border-[#00105B]/15 text-[11px] font-bold rounded-lg">
                          <option value="portrait">Portrait (9:12)</option>
                          <option value="landscape">Landscape (16:9)</option>
                        </select>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <input type="text" value={reel.title} onChange={(e) => { const next = [...draft.reels]; next[idx] = { ...reel, title: e.target.value }; setDraft({ ...draft, reels: next }); }} className="input input-bordered h-9 min-h-9 bg-white rounded-xl text-xs font-bold px-3" />
                        <input type="text" value={reel.categoryLabel} onChange={(e) => { const next = [...draft.reels]; next[idx] = { ...reel, categoryLabel: e.target.value }; setDraft({ ...draft, reels: next }); }} className="input input-bordered h-9 min-h-9 bg-white rounded-xl text-xs px-3" />
                      </div>
                      <UploadControl label="Video File" value={reel.videoUrl} accept="video/mp4,video/webm" resourceType="video" onNotify={notify} onChange={(v) => { const next = [...draft.reels]; next[idx] = { ...reel, videoUrl: v }; setDraft({ ...draft, reels: next }); }} />
                      <input type="text" value={reel.description} onChange={(e) => { const next = [...draft.reels]; next[idx] = { ...reel, description: e.target.value }; setDraft({ ...draft, reels: next }); }} className="input input-bordered h-9 min-h-9 w-full bg-white rounded-xl text-xs px-3" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 4: Ambience (Photos) */}
            {tab === 'ambience' && (
              <div className="glass-surface rounded-3xl p-5 sm:p-6 space-y-5">
                <h2 className="text-lg font-extrabold text-[#00105B]">Ambience Gallery Photos</h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {draft.gallery.map((item, idx) => (
                    <div key={item.id} className="p-5 rounded-2xl bg-white/90 border border-[#00105B]/10 space-y-3.5">
                      <input type="text" value={item.title} onChange={(e) => { const next = [...draft.gallery]; next[idx] = { ...item, title: e.target.value }; setDraft({ ...draft, gallery: next }); }} className="input input-bordered h-9 min-h-9 w-full bg-white rounded-xl text-xs font-bold px-3" />
                      <UploadControl label="Photo" value={item.imageUrl} accept="image/*" resourceType="image" onNotify={notify} onChange={(v) => { const next = [...draft.gallery]; next[idx] = { ...item, imageUrl: v }; setDraft({ ...draft, gallery: next }); }} />
                      <input type="text" value={item.description || ''} onChange={(e) => { const next = [...draft.gallery]; next[idx] = { ...item, description: e.target.value }; setDraft({ ...draft, gallery: next }); }} placeholder="Caption" className="input input-bordered h-9 min-h-9 w-full bg-white rounded-xl text-xs px-3" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 5: Crew */}
            {tab === 'crew' && (
              <div className="space-y-6">
                <div className="glass-surface rounded-3xl p-5 sm:p-6 space-y-5">
                  <h2 className="text-lg font-extrabold text-[#00105B]">Crew Members</h2>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    {draft.stylists
                      .filter((s) => s.id !== 'any')
                      .map((member) => {
                        const idx = draft.stylists.findIndex((x) => x.id === member.id);
                        return (
                          <div key={member.id} className="p-5 rounded-2xl bg-white/90 border border-[#00105B]/10 space-y-3.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-extrabold text-[#00105B]">{member.name}</span>
                              <button type="button" onClick={() => requestRemoveCrew(member)} className="btn btn-xs bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-lg">
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Remove</span>
                              </button>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <input type="text" value={member.name} onChange={(e) => { const next = [...draft.stylists]; next[idx] = { ...member, name: e.target.value }; setDraft({ ...draft, stylists: next }); }} placeholder="Name" className="input input-bordered h-9 min-h-9 bg-white rounded-xl text-xs font-bold px-3" />
                              <input type="text" value={member.role} onChange={(e) => { const next = [...draft.stylists]; next[idx] = { ...member, role: e.target.value }; setDraft({ ...draft, stylists: next }); }} placeholder="Designation" className="input input-bordered h-9 min-h-9 bg-white rounded-xl text-xs px-3" />
                            </div>
                            <UploadControl label="Portrait Photo" value={member.avatar} accept="image/*" resourceType="image" onNotify={notify} onChange={(v) => { const next = [...draft.stylists]; next[idx] = { ...member, avatar: v }; setDraft({ ...draft, stylists: next }); }} />
                            <input type="text" value={member.bio || ''} onChange={(e) => { const next = [...draft.stylists]; next[idx] = { ...member, bio: e.target.value }; setDraft({ ...draft, stylists: next }); }} placeholder="Short bio" className="input input-bordered h-9 min-h-9 w-full bg-white rounded-xl text-xs px-3" />
                          </div>
                        );
                      })}
                  </div>
                </div>

                <form onSubmit={handleAddCrew} className="glass-cream rounded-3xl p-5 sm:p-6 border border-[#D4AF37]/60 space-y-4">
                  <h3 className="text-base font-extrabold text-[#00105B] flex items-center gap-2">
                    <Plus className="w-4 h-4 text-[#6061B6]" />
                    <span>Add New Crew Member</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input type="text" required value={newCrewName} onChange={(e) => setNewCrewName(e.target.value)} placeholder="Name (e.g. Rohan)" className="input input-bordered h-10 min-h-10 bg-white rounded-xl text-xs px-3.5" />
                    <input type="text" required value={newCrewRole} onChange={(e) => setNewCrewRole(e.target.value)} placeholder="Designation (e.g. Unisex Hairstylist)" className="input input-bordered h-10 min-h-10 bg-white rounded-xl text-xs px-3.5" />
                  </div>
                  <UploadControl label="New Member Portrait" value={newCrewAvatar} accept="image/*" resourceType="image" onNotify={notify} onChange={setNewCrewAvatar} />
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input type="text" value={newCrewBio} onChange={(e) => setNewCrewBio(e.target.value)} placeholder="Short bio (optional)" className="input input-bordered h-10 min-h-10 flex-1 bg-white rounded-xl text-xs px-3.5" />
                    <button type="submit" className="btn h-10 min-h-10 px-6 bg-[#00105B] hover:bg-[#6061B6] text-[#FCF9EC] font-bold text-xs rounded-xl gold-border-btn">
                      <Plus className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>Add to Crew</span>
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Tab 6: About & Visit */}
            {tab === 'about_visit' && (
              <div className="glass-surface rounded-3xl p-5 sm:p-6 space-y-5">
                <h2 className="text-lg font-extrabold text-[#00105B]">About & Visit Page</h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <UploadControl label="About Page Reception Photo" value={draft.photos.reception} accept="image/*" resourceType="image" onNotify={notify} onChange={(v) => setDraft({ ...draft, photos: { ...draft.photos, reception: v } })} />
                  <UploadControl label="About Page Building Photo (Front2)" value={draft.photos.frontLocation} accept="image/*" resourceType="image" onNotify={notify} onChange={(v) => setDraft({ ...draft, photos: { ...draft.photos, frontLocation: v } })} />
                  <UploadControl label="Visit Page Storefront Photo" value={draft.photos.frontMain} accept="image/*" resourceType="image" onNotify={notify} onChange={(v) => setDraft({ ...draft, photos: { ...draft.photos, frontMain: v } })} />
                  <label className="flex flex-col gap-1.5 w-full">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#00105B]/75">Opening Hours</span>
                    <input type="text" value={draft.visitHours} onChange={(e) => setDraft({ ...draft, visitHours: e.target.value })} className="input input-bordered h-10 min-h-10 w-full bg-white rounded-xl text-xs text-[#00105B] px-3.5" />
                  </label>
                  <label className="flex flex-col gap-1.5 w-full">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#00105B]/75">About Heading</span>
                    <input type="text" value={draft.aboutHeading} onChange={(e) => setDraft({ ...draft, aboutHeading: e.target.value })} className="input input-bordered h-10 min-h-10 w-full bg-white rounded-xl text-xs text-[#00105B] px-3.5" />
                  </label>
                  <label className="flex flex-col gap-1.5 w-full">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#00105B]/75">Visit Heading</span>
                    <input type="text" value={draft.visitHeading} onChange={(e) => setDraft({ ...draft, visitHeading: e.target.value })} className="input input-bordered h-10 min-h-10 w-full bg-white rounded-xl text-xs text-[#00105B] px-3.5" />
                  </label>
                  <label className="flex flex-col gap-1.5 w-full lg:col-span-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#00105B]/75">About Description</span>
                    <textarea rows={3} value={draft.aboutBody} onChange={(e) => setDraft({ ...draft, aboutBody: e.target.value })} className="textarea textarea-bordered w-full bg-white rounded-xl text-xs text-[#00105B] p-3.5" />
                  </label>
                  <label className="flex flex-col gap-1.5 w-full lg:col-span-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#00105B]/75">Full Address</span>
                    <input type="text" value={draft.visitAddress} onChange={(e) => setDraft({ ...draft, visitAddress: e.target.value })} className="input input-bordered h-10 min-h-10 w-full bg-white rounded-xl text-xs text-[#00105B] px-3.5" />
                  </label>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Sticky Bottom Save Bar — Appears ONLY When Something Changed */}
      {pendingChanges.length > 0 && !showReviewStep && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-xl bg-[#00105B] text-[#FCF9EC] rounded-2xl px-5 py-3.5 shadow-2xl border border-[#D4AF37]/80 flex items-center justify-between gap-4">
          <span className="text-xs sm:text-sm font-bold">
            {pendingChanges.length} unsaved {pendingChanges.length === 1 ? 'change' : 'changes'}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={requestDiscard}
              className="btn btn-xs sm:btn-sm bg-white/15 hover:bg-white/25 text-[#FCF9EC] border-0 rounded-xl font-bold"
            >
              Discard
            </button>
            <button
              type="button"
              onClick={() => setShowReviewStep(true)}
              className="btn btn-xs sm:btn-sm bg-[#D4AF37] hover:bg-[#ffe27a] text-[#00105B] border-0 rounded-xl font-extrabold px-4"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Review & Save</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
