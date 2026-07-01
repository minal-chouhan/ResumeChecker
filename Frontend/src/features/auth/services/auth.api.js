import axios from "axios"

const api = axios.create({
    baseURL: "/api/auth",
    withCredentials: true,
})
export async function registerUser({ username, email, password }) {
  try {
    const response = await api.post("/register", { username, email, password })
    return response.data
  } catch (err) {
    console.error("Auth register error:", err.response?.data ?? err.message)
    throw err
  }
}


export { registerUser as register };

export async function login({ email, password }) {
  try {
    const response = await api.post("/login", { email, password })
    return response.data
  } catch (err) {
    console.error("Auth login error:", err.response?.data ?? err.message)
    throw err
  }
}

export async function logout()  {
  try {
    const response = await api.get("/logout")
    return response.data
  } catch (err) {
    console.error("Auth logout error:", err.response?.data ?? err.message)
    throw err
  }
}

export async function getMe()  {
  try {
    const response = await api.get("/get-me")
    return response.data
  } catch (err) {
    console.error("Auth getMe error:", err.response?.data ?? err.message)
    throw err
  }
}