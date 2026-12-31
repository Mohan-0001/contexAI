import api from "../../utils/axios.js";


export const loadRazorpayScript = () => {
    return new Promise((resolve) => {
        if (window.Razorpay) {
            resolve(true);
            return;
        }

        const existingScript = document.querySelector(
            'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
        );
        if (existingScript) {
            existingScript.addEventListener("load", () => resolve(true));
            existingScript.addEventListener("error", () => resolve(false));
            return;
        }

        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.async = true;
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });
};

/**
 * Creates a Razorpay order on the billing service for the given plan ID.
 * @param {"starter" | "pro"} plan
 */
export const createBillingOrder = async (plan) => {
    const { data } = await api.post("/api/billing/create", { plan });
    return data;
};

/**
 * Verifies the Razorpay payment signature and updates user credits/session.
 * @param {{ razorpay_order_id: string, razorpay_payment_id: string, razorpay_signature: string }} paymentData
 */
export const verifyBillingPayment = async (paymentData) => {
    const { data } = await api.post("/api/billing/verify", paymentData);
    return data;
};
