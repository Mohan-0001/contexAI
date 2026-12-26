import { signInWithPopup } from "firebase/auth"
import { auth, googleProvider } from "../../utils/firebase.js"
import api from "../../utils/axios.js"
import { FcGoogle } from "react-icons/fc"
import { useDispatch, useSelector } from "react-redux"
import { setUserData } from "../redux/userSlice.js"
import SideBar from "../components/SideBar.jsx"
import ChatArea from "../components/ChatArea.jsx"
import Artifact from "../components/Artifact.jsx"

const Home = () => {

  const { userData } = useSelector(state => state.user)
  const dispatch = useDispatch()

  const handleLogin = async (token) => {
    try {
      const { data } = await api.post("/api/auth/login", { token })
      dispatch(setUserData(data))

    } catch (error) {
      console.log(error)
    }
  }

  const googleLogin = async () => {
    const data = await signInWithPopup(auth, googleProvider);
    const token = await data.user.getIdToken()
    await handleLogin(token);
  }




  return (
    <div
      className={`fixed inset-0 z-50 flex h-screen w-screen overflow-hidden ${!userData
          ? "bg-black/60 backdrop-blur-sm"
          : "bg-transparent"
        }`}
    >
      <SideBar />
      <ChatArea />
      <Artifact />

      {!userData && (
        <div className="absolute inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="w-[340px] rounded-2xl border border-white/[0.08] bg-[#13151c] p-7 flex flex-col gap-5">
            <div className="flex flex-col gap-1">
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
