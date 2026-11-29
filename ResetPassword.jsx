import { useState } from "react";
import { requestPasswordResetPin, verifyPinAndResetPassword } from "./db.js";

export default function ResetPassword({ onBackToLogin }) {
    // Flow step: 1 = Enter Username & Gmail -> 2 = Enter PIN & New Password
    const [step, setStep] = useState(1);

    // Step 1 Form Data
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("kasherwinbanquil@gmail.com");

    // Step 2 Form Data
    const [pin, setPin] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    // Status feedback
    const [error, setError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [simulatedPin, setSimulatedPin] = useState(null);
    const [targetEmail, setTargetEmail] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    // Handle requesting the PIN
    const handleRequestPin = async (e) => {
        e?.preventDefault();
        setError("");
        setSuccessMessage("");

        const cleanUser = username.trim();
        const cleanEmail = email.trim();

        if (!cleanUser && !cleanEmail) {
            setError("Please provide your username or Gmail.");
            return;
        }

        setIsLoading(true);
        try {
            const res = await requestPasswordResetPin(cleanUser, cleanEmail);
            if (res.success) {
                setTargetEmail(res.email);
                setSimulatedPin(res.pin);
                setSuccessMessage(`A 6-digit verification PIN has been sent to ${res.email}!`);
                setStep(2);
            } else {
                setError(res.message || "Failed to find account. Please verify your details.");
            }
        } catch (err) {
            console.error("PIN request error:", err);
            setError("An error occurred while requesting verification PIN.");
        } finally {
            setIsLoading(false);
        }
    };

    // Handle verifying the PIN and saving new password
    const handleVerifyAndReset = async (e) => {
        e?.preventDefault();
        setError("");
        setSuccessMessage("");

        if (!pin.trim()) {
            setError("Please enter the 6-digit verification PIN.");
            return;
        }

        if (!newPassword) {
            setError("Please enter a new password.");
            return;
        }

        if (newPassword.length < 4) {
            setError("Password must be at least 4 characters long.");
            return;
        }

        if (newPassword !== confirmPassword) {
            setError("Passwords do not match. Please verify.");
            return;
        }

        setIsLoading(true);
        try {
            const res = await verifyPinAndResetPassword({
                pin: pin.trim(),
                newPassword,
            });

            if (res.success) {
                setSuccessMessage("Password updated successfully! Redirecting to login...");
                setTimeout(() => {
                    if (onBackToLogin) onBackToLogin();
                }, 1500);
            } else {
                setError(res.message || "Failed to update password.");
            }
        } catch (err) {
            console.error("Verification error:", err);
            setError("An error occurred during password update.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#F6F8FC] flex flex-col items-center justify-center p-4 selection:bg-indigo-500 selection:text-white">
            <div className="w-full max-w-sm bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-100">
                {/* Back button */}
                <button
                    type="button"
                    onClick={onBackToLogin}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 mb-4 transition"
                >
                    ← Back to login
                </button>

                {/* Header with App Wallet Icon */}
                <div className="flex flex-col items-center text-center">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#6366F1] to-[#4F46E5] text-white flex items-center justify-center shadow-lg shadow-indigo-500/25 mb-4">
                        <svg className="w-7 h-7 fill-current" viewBox="0 0 24 24">
                            <path d="M21 18v1c0 1.1-.9 2-2 2H5c-1.11 0-2-.9-2-2V5c0-1.1.89-2 2-2h14c1.1 0 2 .9 2 2v1h-9c-1.11 0-2 .9-2 2v8c0 1.1.89 2 2 2h9zm-9-2h10V8H12v8zm4-2.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z" />
                        </svg>
                    </div>
                    <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                        {step === 1 ? "Reset your password" : "Enter Verification PIN"}
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                        {step === 1
                            ? "Enter your account username and Gmail to receive a PIN"
                            : `Check your Gmail for the 6-digit verification code`}
                    </p>
                </div>

                {/* Feedback Alerts */}
                {error && (
                    <div className="mt-4 p-2.5 bg-rose-50 border border-rose-200 text-rose-600 rounded-xl text-xs font-semibold">
                        {error}
                    </div>
                )}

                {successMessage && (
                    <div className="mt-4 p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-xs font-semibold">
                        {successMessage}
                    </div>
                )}

                {/* Simulated / Testing PIN badge for convenience */}
                {step === 2 && simulatedPin && (
                    <div className="mt-3 p-2 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center justify-between text-xs text-indigo-700">
                        <span>
                            📧 PIN sent to <strong>{targetEmail}</strong>:
                        </span>
                        <span className="font-mono font-extrabold bg-white px-2 py-0.5 rounded-lg border border-indigo-200 shadow-xs">
                            {simulatedPin}
                        </span>
                    </div>
                )}

                {/* =========================================================
                    STEP 1: USERNAME & GMAIL VERIFICATION
                ========================================================= */}
                {step === 1 && (
                    <form onSubmit={handleRequestPin} className="mt-5 space-y-3.5">
                        <div>
                            <label className="text-xs font-bold text-slate-700 block mb-1">Username</label>
                            <input
                                type="text"
                                placeholder="Enter your username (e.g. sherwin)"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                required
                            />
                        </div>

                        <div>
                            <label className="text-xs font-bold text-slate-700 block mb-1">Gmail Address</label>
                            <input
                                type="email"
                                placeholder="e.g. kasherwinbanquil@gmail.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#6366F1] to-[#4F46E5] text-white font-bold text-xs shadow-md shadow-indigo-500/25 active:scale-98 transition mt-2 disabled:opacity-60"
                        >
                            {isLoading ? "Sending PIN..." : "Send Verification PIN to Gmail"}
                        </button>
                    </form>
                )}

                {/* =========================================================
                    STEP 2: ENTER 6-DIGIT PIN & NEW PASSWORD
                ========================================================= */}
                {step === 2 && (
                    <form onSubmit={handleVerifyAndReset} className="mt-5 space-y-3.5">
                        <div>
                            <div className="flex items-center justify-between mb-1">
                                <label className="text-xs font-bold text-slate-700">6-Digit PIN</label>
                                <span className="text-[10px] text-slate-400">Sent to {targetEmail}</span>
                            </div>
                            <input
                                type="text"
                                maxLength={6}
                                placeholder="• • • • • •"
                                value={pin}
                                onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, ""))}
                                className="w-full px-3.5 py-2.5 text-center tracking-[0.4em] font-mono text-base font-black rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                required
                            />
                        </div>

                        <div>
                            <label className="text-xs font-bold text-slate-700 block mb-1">New password</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter new password (min. 4 chars)"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
                                    tabIndex={-1}
                                >
                                    {showPassword ? "🙈" : "👁️"}
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-bold text-slate-700 block mb-1">Confirm new password</label>
                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="Re-enter new password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#6366F1] to-[#4F46E5] text-white font-bold text-xs shadow-md shadow-indigo-500/25 active:scale-98 transition mt-2 disabled:opacity-60"
                        >
                            {isLoading ? "Verifying..." : "Verify PIN & Update Password"}
                        </button>

                        <div className="flex items-center justify-between pt-1 text-xs">
                            <button
                                type="button"
                                onClick={handleRequestPin}
                                className="text-indigo-600 font-semibold hover:underline"
                            >
                                Resend PIN
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setStep(1);
                                    setError("");
                                    setSuccessMessage("");
                                }}
                                className="text-slate-500 hover:text-slate-800"
                            >
                                Change email
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}
