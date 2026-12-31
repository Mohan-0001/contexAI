import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    Check,
    Coins,
    Crown,
    Loader2,
    ShieldCheck,
    Sparkles,
    X,
    Zap
} from "lucide-react";
import {
    createBillingOrder,
    loadRazorpayScript,
    verifyBillingPayment
} from "../features/billing";
import getCurrentUser from "../features/getCurrentUser";
import { setUserData } from "../redux/userSlice";

const BILLING_PLANS = [
    {
        id: "free",
        name: "Free",
        price: 0,
        credits: 100,
        validity: "30 days",
        description: "Get started with essential AI workspace tools.",
        icon: Sparkles,
        features: [
            "100 AI credits included",
            "Standard response speed",
            "Basic artifact previews"
        ]
    },
    {
        id: "starter",
        name: "Starter",
        price: 199,
        credits: 500,
        validity: "30 days",
        description: "For regular builders and daily research workflows.",
        icon: Zap,
        features: [
            "500 AI credits per cycle",
            "Faster agent execution",
            "Full PDF & PPT artifacts"
        ]
    },
    {
        id: "pro",
        name: "Pro",
        price: 499,
        credits: 1000,
        validity: "30 days",
        popular: true,
        description: "Maximum capacity for heavy coding & deep tasks.",
        icon: Crown,
        features: [
            "1,000 AI credits per cycle",
            "Priority model routing",
            "Extended 30-day validity"
        ]
    }
];

function BillingModal({ isOpen, onClose }) {
    const dispatch = useDispatch();
    const { userData } = useSelector((state) => state.user);

    const [processingPlan, setProcessingPlan] = useState(null);
    const [statusMessage, setStatusMessage] = useState(null);

    if (!isOpen) return null;

    const currentPlanId = (userData?.plan || "free").toLowerCase();
    const credits = userData?.credits ?? 0;
    const totalCredits = Math.max(userData?.totalCredits ?? 100, 1);
    const creditPercent = Math.min(Math.round((credits / totalCredits) * 100), 100);

    const formattedExpiry = userData?.planExpiresAt
        ? new Date(userData.planExpiresAt).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric"
          })
        : null;

    const handlePurchase = async (plan) => {
        if (plan.price <= 0 || processingPlan) return;

        const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID;
        if (!razorpayKey) {
            setStatusMessage({
                type: "error",
                text: "Razorpay key is missing. Set VITE_RAZORPAY_KEY_ID in your frontend .env."
            });
            return;
        }

        setStatusMessage(null);
        setProcessingPlan(plan.id);

        try {
            const scriptLoaded = await loadRazorpayScript();
            if (!scriptLoaded || !window.Razorpay) {
                setStatusMessage({
                    type: "error",
                    text: "Unable to load Razorpay Checkout. Check your network connection."
                });
                setProcessingPlan(null);
                return;
            }

            const { order, plan: serverPlan } = await createBillingOrder(plan.id);

            const options = {
                key: razorpayKey,
                amount: order.amount,
                currency: order.currency || "INR",
                name: "CortexAI",
                description: `${serverPlan?.name || plan.name} Plan (${serverPlan?.credits || plan.credits} Credits)`,
                order_id: order.id,
                prefill: {
                    name: userData?.name || "",
                    email: userData?.email || ""
                },
                theme: {
                    color: "#6366f1"
                },
                modal: {
                    ondismiss: () => {
                        setProcessingPlan(null);
                    }
                },
                handler: async (response) => {
                    try {
                        const verifyRes = await verifyBillingPayment({
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature
                        });

                        const refreshedUser =
                            verifyRes?.user || (await getCurrentUser());

                        if (refreshedUser) {
                            dispatch(setUserData(refreshedUser));
                        }

                        setStatusMessage({
                            type: "success",
                            text: `${serverPlan?.name || plan.name} plan activated! Credits renewed to ${(serverPlan?.credits || plan.credits).toLocaleString()}.`
                        });
                    } catch (err) {
                        const msg =
                            err?.response?.data?.message ||
                            "Payment verification failed. Please contact support.";
                        setStatusMessage({ type: "error", text: msg });
                    } finally {
                        setProcessingPlan(null);
                    }
                }
            };

            const razorpayInstance = new window.Razorpay(options);

            razorpayInstance.on("payment.failed", (response) => {
                setStatusMessage({
                    type: "error",
                    text:
                        response?.error?.description ||
                        "Payment failed or was cancelled."
                });
                setProcessingPlan(null);
            });

            razorpayInstance.open();
        } catch (error) {
            const msg =
                error?.response?.data?.message ||
                "Could not initiate checkout. Please try again.";
            setStatusMessage({ type: "error", text: msg });
            setProcessingPlan(null);
        }
    };

    return (
        <div
            onClick={onClose}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-white/[0.08] bg-[#13151c] p-6 sm:p-7 shadow-2xl [scrollbar-width:thin]"
            >
                {/* Close Button */}
                <button
                    type="button"
                    aria-label="Close billing modal"
                    onClick={onClose}
                    className="absolute top-4 right-4 flex items-center justify-center w-8 h-8 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-white/[0.06] transition-colors cursor-pointer"
                >
                    <X size={17} />
                </button>

                {/* Header */}
                <div className="flex flex-col gap-1 pr-8">
                    <div className="flex items-center gap-2">
                        <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-yellow-500/15 border border-yellow-500/25 text-yellow-400">
                            <Coins size={17} />
                        </div>
                        <h2 className="text-lg font-semibold tracking-tight text-slate-100">
                            Credits & Plans
                        </h2>
                        <span className="ml-1 text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-500/25 text-indigo-300">
                            {currentPlanId}
                        </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                        Choose a plan to renew your AI workspace credits for 30 days.
                    </p>
                </div>

                {/* Current Credit Balance */}
                <div className="mt-5 rounded-xl border border-white/[0.06] bg-[#0d0f14] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="text-slate-400 font-medium">
                            Available Credits
                        </span>
                        <div className="flex items-center gap-3">
                            {formattedExpiry && currentPlanId !== "free" && (
                                <span className="text-[11px] text-slate-500">
                                    Valid until {formattedExpiry}
                                </span>
                            )}
                            <span className="font-semibold text-slate-100 tabular-nums">
                                {credits.toLocaleString()} / {totalCredits.toLocaleString()}
                            </span>
                        </div>
                    </div>

                    <div className="mt-2.5 h-2 w-full rounded-full bg-white/[0.06] overflow-hidden">
                        <div
                            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300"
                            style={{ width: `${creditPercent}%` }}
                        />
                    </div>
                </div>

                {/* Status Alert */}
                {statusMessage && (
                    <div
                        className={`mt-4 rounded-xl border px-4 py-3 text-xs font-medium ${
                            statusMessage.type === "success"
                                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                                : "border-red-500/30 bg-red-500/10 text-red-300"
                        }`}
                    >
                        {statusMessage.text}
                    </div>
                )}

                {/* Plan Cards */}
                <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
                    {BILLING_PLANS.map((plan) => {
                        const Icon = plan.icon;
                        const isCurrent = currentPlanId === plan.id;
                        const isLoading = processingPlan === plan.id;
                        const isPaid = plan.price > 0;

                        return (
                            <div
                                key={plan.id}
                                className={`relative flex flex-col rounded-2xl border p-5 transition-all duration-200 ${
                                    plan.popular
                                        ? "border-indigo-500/40 bg-indigo-500/[0.06] shadow-[0_0_24px_rgba(99,102,241,0.08)]"
                                        : "border-white/[0.07] bg-[#0d0f14]/80 hover:border-white/[0.14]"
                                }`}
                            >
                                {plan.popular && (
                                    <span className="absolute -top-2.5 right-4 rounded-full bg-gradient-to-r from-indigo-500 to-violet-600 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white shadow">
                                        Popular
                                    </span>
                                )}

                                <div className="flex items-center gap-2.5">
                                    <div
                                        className={`flex items-center justify-center w-8 h-8 rounded-lg ${
                                            plan.popular
                                                ? "bg-indigo-500/20 text-indigo-300"
                                                : "bg-white/[0.06] text-slate-300"
                                        }`}
                                    >
                                        <Icon size={16} />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-semibold text-slate-100">
                                            {plan.name}
                                        </h3>
                                        <p className="text-[11px] text-slate-500">
                                            {plan.validity}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-4 flex items-baseline gap-1">
                                    <span className="text-2xl font-bold tracking-tight text-slate-100">
                                        ₹{plan.price}
                                    </span>
                                    <span className="text-xs text-slate-500">
                                        {isPaid ? "/ 30 days" : "/ free trial"}
                                    </span>
                                </div>

                                <p className="mt-2 text-xs text-slate-400 leading-relaxed min-h-[32px]">
                                    {plan.description}
                                </p>

                                <ul className="mt-4 mb-5 flex-1 space-y-2">
                                    {plan.features.map((feat) => (
                                        <li
                                            key={feat}
                                            className="flex items-start gap-2 text-xs text-slate-300"
                                        >
                                            <Check
                                                size={14}
                                                className="mt-0.5 shrink-0 text-indigo-400"
                                            />
                                            <span>{feat}</span>
                                        </li>
                                    ))}
                                </ul>

                                <button
                                    type="button"
                                    disabled={!isPaid || Boolean(processingPlan)}
                                    onClick={() => handlePurchase(plan)}
                                    className={`w-full flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition-all duration-200 ${
                                        !isPaid
                                            ? "bg-white/[0.04] text-slate-500 border border-white/[0.06] cursor-default"
                                            : plan.popular
                                            ? "bg-gradient-to-br from-indigo-500 to-violet-700 text-white hover:brightness-110 active:scale-[0.98] cursor-pointer disabled:opacity-60"
                                            : "bg-white/[0.08] text-slate-100 border border-white/[0.1] hover:bg-white/[0.14] active:scale-[0.98] cursor-pointer disabled:opacity-60"
                                    }`}
                                >
                                    {isLoading ? (
                                        <>
                                            <Loader2
                                                size={14}
                                                className="animate-spin"
                                            />
                                            <span>Opening Checkout...</span>
                                        </>
                                    ) : !isPaid ? (
                                        isCurrent ? (
                                            "Current Base Plan"
                                        ) : (
                                            "Included"
                                        )
                                    ) : isCurrent ? (
                                        `Renew ${plan.name} (${plan.credits} Credits)`
                                    ) : (
                                        `Upgrade to ${plan.name}`
                                    )}
                                </button>
                            </div>
                        );
                    })}
                </div>

                {/* Footer note */}
                <div className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
                    <ShieldCheck size={13} className="text-slate-400" />
                    <span>Secured by Razorpay Checkout</span>
                </div>
            </div>
        </div>
    );
}

export default BillingModal;
