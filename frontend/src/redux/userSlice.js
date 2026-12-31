import { createSlice } from "@reduxjs/toolkit";

const userSlice = createSlice({
    name: "user",
    initialState: {
        userData: null
    },
    reducers:{
        setUserData: (state, action) => {
            state.userData = action.payload
        },
        updateUserCredits: (state, action) => {
            if (!state.userData) return;
            const { credits, totalCredits, plan } = action.payload || {};
            if (credits !== undefined) state.userData.credits = credits;
            if (totalCredits !== undefined) state.userData.totalCredits = totalCredits;
            if (plan !== undefined) state.userData.plan = plan;
        }
    }
})



export const { setUserData, updateUserCredits } = userSlice.actions

export default userSlice.reducer