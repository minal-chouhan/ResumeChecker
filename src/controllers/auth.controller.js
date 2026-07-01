const userModel = require("../models/user.model")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")//jwtsecrets.com
const tokenBlacklistModel = require("../models/blacklist.model")
/**
 * @route registerUserController
 * @description Register a new user, expects username, email and password in the request body
 * @access Public
 */

async function registerUserController(req,res){
    const {username,email,password} = req.body

    if(!username || !email || !password){
        return res.status(400).json({message:"Please provide username, email, ans password"})
    }

    const isUserAlreadyExist = await userModel.findOne({
        $or: [{username},{email}]
    })
    if(isUserAlreadyExist){
        return res.status(400).json({
            message: " Account alreay exist with this username or email"
        })
    }
    //hashing password
    const hash = await bcrypt.hash(password, 10)

    const user = await userModel.create({
        username,
        email,
        password: hash
    })

    //creating token for the user
    const token = jwt.sign({
        id: user._id, username: user.username},
        process.env.JWT_SECRET,
        {expiresIn: "1d"}
    )

    res.cookie("token", token, {
        httpOnly: true,
        sameSite: "lax",
        secure: false,
        path: "/"
    })

    res.status(201).json({
        message: "User registered successfully",
        user:{
            id: user._id,
            username: user.username,
            email: user.email
        }
    })

}

/**
 * @name loginUserController
 * @description login a user, expects email and password in the request body
 * @access Public
 */
async function loginUserController(req,res){ 
      console.log("Login route hit");
    const {email, password} = req.body

    const user = await userModel.findOne({email})

    if(!user){
        return res.status(400).json({
            message: "Invalid email or password"
        })
    }
    const isPasswordMatch = await bcrypt.compare(password, user.password)

    if(!isPasswordMatch){
        return res.status(400).json({
            message: "Invalid email or password"
        })
    }

    const token  = jwt.sign(
        {id: user._id, username: user.username},
        process.env.JWT_SECRET,
        {expiresIn: "1d"}

    )

    res.cookie("token", token, {
        httpOnly: true,
        sameSite: "lax",
        secure: false,
        path: "/"
    })

    res.status(200).json({
        message: "User logged in successfully",
        user:{
            id: user._id,
            username: user.username,
            email: user.email
        }
    })
}
/**
 * @name LogoutUserController
 * @description clear the token from the cookie and add it to the blacklist
 * @access Public
 */

async function LogoutUserController(req,res){
    const token = req.cookies.token
    if(token){
        await tokenBlacklistModel.create({token})
    }
    res.clearCookie("token", { path: "/" })
    res.status(200).json({
        message: "User logged out successfully"
    })
}
/**
 * @name getMeController
 * @description Get the details of the logged in user
 * @access Private
 */
async function getMeController(req,res){
   const user = await userModel.findById(req.user.id)
   res.status(200).json({
    message: "User details fetched successfully",
   user:{
    id: user._id,
    username: user.username,
    email: user.email
   }

   })
}

module.exports = {registerUserController, loginUserController, LogoutUserController, getMeController}