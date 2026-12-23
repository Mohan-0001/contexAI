// import React from 'react'

import { signInWithPopup } from "firebase/auth"
import { auth, googleProvider } from "../utils/firebase"
import api from "../utils/axios"

const App = () => {

  const handleLogin = async(token) => {
    try {
      const { data } = await api.post("/auth/login", {token})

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
  <div className="flex items-center justify-center h-screen">
    <button className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded" onClick={googleLogin}>
      Continue With Google
    </button>
  </div>
)
}

export default App
