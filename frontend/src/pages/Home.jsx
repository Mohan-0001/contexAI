import { useState } from "react"
import { signInWithPopup } from "firebase/auth"
import { auth, googleProvider } from "../../utils/firebase.js"
import api from "../../utils/axios.js"
import { FcGoogle } from "react-icons/fc"
import { X } from "lucide-react"
import { useDispatch, useSelector } from "react-redux"
import { setUserData } from "../redux/userSlice.js"
import SideBar from "../components/SideBar.jsx"
import ChatArea from "../components/ChatArea.jsx"
import Artifact from "../components/Artifact.jsx"
import BillingModal from "../components/BillingModal.jsx"

const Home = () => {

  const { userData } = useSelector(state => state.user)
  const dispatch = useDispatch()
  const [showLogin, setShowLogin] = useState(false)
  const [showBilling, setShowBilling] = useState(false)

  const handleLogin = async (token) => {
    try {
      const { data } = await api.post("/api/auth/login", { token })
      dispatch(setUserData(data))
      setShowLogin(false)
    } catch (error) {
      console.log(error)
    }
  }

  const googleLogin = async () => {
    try {
      const data = await signInWithPopup(auth, googleProvider);
      const token = await data.user.getIdToken()
      await handleLogin(token);
    } catch (error) {
      console.log(error)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex h-screen w-screen overflow-hidden bg-[#0d0f14]">
      <SideBar
        onLoginClick={() => setShowLogin(true)}
        onBillingClick={() => setShowBilling(true)}
      />
      <ChatArea
        onLoginClick={() => setShowLogin(true)}
        onBillingClick={() => setShowBilling(true)}
      />
      <Artifact />

      {userData && (
        <BillingModal
          isOpen={showBilling}
          onClose={() => setShowBilling(false)}
        />
      )}

      {!userData && showLogin && (
        <div
          onClick={() => setShowLogin(false)}
          className="absolute inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-[340px] rounded-2xl border border-white/[0.08] bg-[#13151c] p-7 flex flex-col gap-5"
          >
            <button
              type="button"
              aria-label="Close login modal"
              onClick={() => setShowLogin(false)}
              className="absolute top-4 right-4 flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/[0.06] transition-colors duration-150 cursor-pointer"
            >
              <X size={16} />
            </button>

            <div className="flex flex-col gap-1 pr-6">
              <h2 className="text-[17px] font-semibold tracking-tight text-slate-100">
                Welcome to CortexAI
              </h2>

              <p className="text-[13px] text-slate-500">
                Please login to continue using the app.
              </p>
            </div>

            <button
              type="button"
              onClick={googleLogin}
              className="w-full flex items-center justify-center gap-3 rounded-xl bg-white py-[11px] text-sm font-medium text-black/90 transition-all duration-150 hover:bg-gray-200 cursor-pointer"
            >
              <FcGoogle size={15} />
              <span>Continue With Google</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );


}

export default Home
