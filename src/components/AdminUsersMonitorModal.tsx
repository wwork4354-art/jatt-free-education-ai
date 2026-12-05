import { useCallback, useEffect, useState } from "react";
import {
  Calendar,
  KeyRound,
  Loader2,
  Lock,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { UserAvatarBadge } from "./UserAvatarBadge";

interface JoinedUserEntry {
  id: string;
  name: string;
  avatar: string;
  language: string;
  joinedAt: string;
  lastSeenAt?: string;
}

interface AdminUsersMonitorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AdminUsersMonitorModal({
  isOpen,
  onClose,
}: AdminUsersMonitorModalProps) {
  // Strictly memory-only Bearer token (never persisted to localStorage/sessionStorage)
  const [bearerToken, setBearerToken] = useState<string | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);

  const [passcode, setPasscode] = useState("");
  const [confirmPasscode, setConfirmPasscode] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [users, setUsers] = useState<JoinedUserEntry[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [searchFilter, setSearchFilter] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleSecureClose = useCallback(() => {
    setBearerToken(null);
    setPasscode("");
    setConfirmPasscode("");
    setAuthError(null);
    setUsers([]);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setStatusLoading(true);
    setAuthError(null);

    fetch("/api/admin/status")
      .then((res) => res.json())
      .then((data: { needsSetup?: boolean }) => {
        if (!cancelled) {
          setNeedsSetup(Boolean(data?.needsSetup));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setAuthError("Unable to reach server admin verification.");
        }
      })
      .finally(() => {
        if (!cancelled) setStatusLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  const fetchUsers = useCallback(async (token: string) => {
    setUsersLoading(true);
    try {
      const res = await fetch("/api/admin/users", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.status === 401 || res.status === 403) {
        setBearerToken(null);
        setAuthError("Session expired. Please verify passcode again.");
        return;
      }
      const data = (await res.json()) as {
        users?: JoinedUserEntry[];
        error?: string;
      };
      if (!res.ok) {
        setAuthError(data.error || "Could not load users.");
        return;
      }
      setUsers(Array.isArray(data.users) ? data.users : []);
    } catch {
      setAuthError("Failed to fetch joined users.");
    } finally {
      setUsersLoading(false);
    }
  }, []);

  const handleBootstrapSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = passcode.trim();
    if (clean.length < 6) {
      setAuthError("Passcode must be at least 6 characters.");
      return;
    }
    if (clean !== confirmPasscode.trim()) {
      setAuthError("Passcodes do not match.");
      return;
    }
    setAuthLoading(true);
    setAuthError(null);
    try {
      const res = await fetch("/api/admin/bootstrap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode: clean }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        token?: string;
        error?: string;
      };
      if (!res.ok || !data.token) {
        setAuthError(data.error || "Failed to set up Master Admin Code.");
        return;
      }
      setNeedsSetup(false);
      setBearerToken(data.token);
      setPasscode("");
      setConfirmPasscode("");
      await fetchUsers(data.token);
    } catch {
      setAuthError("Network error while claiming admin code.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = passcode.trim();
    if (!clean) return;
    setAuthLoading(true);
    setAuthError(null);
    try {
      const res = await fetch("/api/admin/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode: clean }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        token?: string;
        needsSetup?: boolean;
        error?: string;
      };
      if (data.needsSetup) {
        setNeedsSetup(true);
        setAuthError(null);
        return;
      }
      if (!res.ok || !data.token) {
        setAuthError(data.error || "Incorrect Master Admin Code.");
        return;
      }
      setBearerToken(data.token);
      setPasscode("");
      await fetchUsers(data.token);
    } catch {
      setAuthError("Network error verifying code.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (!bearerToken || deletingId) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${bearerToken}` },
      });
      if (res.ok) {
        setUsers((prev) => prev.filter((u) => u.id !== id));
      }
    } finally {
      setDeletingId(null);
    }
  };

  if (!isOpen) return null;

  const filteredUsers = users.filter((u) => {
    const q = searchFilter.trim().toLowerCase();
    if (!q) return true;
    return (
      u.name.toLowerCase().includes(q) ||
      u.language.toLowerCase().includes(q)
    );
  });

  const formatJoinDate = (iso: string) => {
    try {
      const dt = new Date(iso);
      return dt.toLocaleString(undefined, {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return iso;
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-monitor-heading"
      dir="ltr"
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 sm:p-5 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleSecureClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col">
        <div className="bg-[#0f2942] text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-white" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2
                id="admin-monitor-heading"
                className="text-base sm:text-lg font-bold truncate"
              >
                Admin Users Monitor
              </h2>
              <p className="text-[11px] text-emerald-300">
                Private Creator Directory · Server-Verified Access
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSecureClose}
            aria-label="Close Admin Monitor"
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 text-white shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {statusLoading ? (
            <div className="py-10 flex flex-col items-center gap-2 text-sm text-slate-600">
              <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
              <span>Checking secure session...</span>
            </div>
          ) : !bearerToken ? (
            needsSetup ? (
              <form onSubmit={handleBootstrapSubmit} className="space-y-4">
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-950 space-y-1">
                  <p className="font-bold">First-Run Admin Setup</p>
                  <p>
                    No server master code is set yet. Create your Master Admin
                    Code below to claim and lock this monitor (you can also set{" "}
                    <code>ADMIN_MASTER_CODE</code> in Settings &gt; Secrets).
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="admin-setup-code"
                    className="block text-xs font-bold text-[#0f2942]"
                  >
                    Create Master Admin Code
                  </label>
                  <input
                    id="admin-setup-code"
                    type="password"
                    autoFocus
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="Enter your private master code"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="admin-setup-confirm"
                    className="block text-xs font-bold text-[#0f2942]"
                  >
                    Confirm Master Admin Code
                  </label>
                  <input
                    id="admin-setup-confirm"
                    type="password"
                    value={confirmPasscode}
                    onChange={(e) => setConfirmPasscode(e.target.value)}
                    placeholder="Re-enter master code"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
                  />
                </div>

                {authError && (
                  <p role="alert" className="text-xs font-semibold text-rose-600">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#0f2942] hover:bg-emerald-700 text-white text-sm font-bold inline-flex items-center justify-center gap-2"
                >
                  {authLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <KeyRound className="w-4 h-4" />
                  )}
                  <span>Claim Master Admin Code & Unlock</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifySubmit} className="space-y-4">
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <Lock className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>
                    Enter your Master Admin Code to view joined users.
                  </span>
                </div>

                <input
                  type="password"
                  autoFocus
                  value={passcode}
                  onChange={(e) => {
                    setPasscode(e.target.value);
                    if (authError) setAuthError(null);
                  }}
                  placeholder="Master Admin Code"
                  aria-label="Master Admin Code"
                  className="w-full min-h-[46px] px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
                />

                {authError && (
                  <p role="alert" className="text-xs font-semibold text-rose-600">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={!passcode.trim() || authLoading}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#0f2942] hover:bg-emerald-700 disabled:bg-slate-300 text-white text-sm font-bold inline-flex items-center justify-center gap-2"
                >
                  {authLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <KeyRound className="w-4 h-4" />
                  )}
                  <span>Unlock Users Monitor</span>
                </button>
              </form>
            )
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 text-sm font-bold text-[#0f2942]">
                  <Users className="w-4 h-4 text-emerald-700" />
                  <span className="tabular-nums">
                    Joined Users: {users.length}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => void fetchUsers(bearerToken)}
                  disabled={usersLoading}
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-[#0f2942]"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${usersLoading ? "animate-spin" : ""}`}
                  />
                  <span>Refresh</span>
                </button>
              </div>

              <div className="relative">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  placeholder="Filter by student name or language..."
                  className="w-full min-h-[40px] pl-9 pr-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>

              {usersLoading ? (
                <div className="space-y-2.5">
                  <div className="h-14 rounded-xl bg-slate-100 animate-pulse" />
                  <div className="h-14 rounded-xl bg-slate-100 animate-pulse" />
                </div>
              ) : filteredUsers.length === 0 ? (
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-6 text-center text-sm text-slate-500">
                  No joined users recorded yet.
                </div>
              ) : (
                <ul className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                  {filteredUsers.map((u) => (
                    <li
                      key={u.id}
                      className="p-3.5 bg-white flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <UserAvatarBadge
                          avatar={u.avatar}
                          name={u.name}
                          sizeClass="w-10 h-10"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#0f2942] truncate">
                            {u.name}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Calendar className="w-3 h-3" />
                              {formatJoinDate(u.joinedAt)}
                            </span>
                            <span>·</span>
                            <span className="uppercase font-semibold text-emerald-700">
                              {u.language}
                            </span>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={deletingId === u.id}
                        onClick={() => void handleDeleteUser(u.id)}
                        aria-label={`Remove ${u.name}`}
                        className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
