import api from "../../utils/axios";

export const logout = async() => {
    await api.get("/api/auth/logout");
    
}