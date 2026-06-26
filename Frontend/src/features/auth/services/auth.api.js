import axios from "axios"
//instance of axios with base url and with credentials
const api = axios.create({
    baseURL:"http://localhost:3000/api/auth",
    withCredentials:true
})
//instead of axios use api instance to make requests because all axios rep work is already handled about with api iinstance
export async function registerUser({username,email,password}){

try{
    const response = await api.post("/api/auth/register",
    {username,email,password})

    return response.data
}
catch(err){
  console.log(err)
}

}
export async function login({email,password}){
    try{
        const response = await api.post("/api/auth/login",{
            email,password
        })
        return response.data
    }
    catch(err){
        console.log(err)
    }
}

export async function logout(){
    try{
     const response = await api.get("/api/auth/logout"
       )
     return response.data
    }
    catch(err){
        console.log(err)
    }
}

export async function getMe(){
    try{
      const response = await api.get("/api/auth/getme")
      return response.data
    }
    catch(err){
        console.log(err)
    }
}