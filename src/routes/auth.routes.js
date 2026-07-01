const express = require("express")
//const{Router} = require('express)

const authController = require("../controllers/auth.controller")
const authMiddleware = require("../middleware/auth.middleware")
const authRouter = express.Router()

/**
 * @route POST /api/auth/register
 * @description Register a new user
 * @access Public
 */


authRouter.post("/register",authController.registerUserController)


/**
 * @route POST /api/auth/login
 * @description Login a user with email and password
 * @access Public
 */
authRouter.post("/login",authController.loginUserController)

/**
 * @route POST /api/auth/logout
 * @description clear the token from the cookie and add it to the blacklist
 * @access Public
 */
authRouter.get("/logout",authController.LogoutUserController)
 
//details of users who is getting in his details will get fetch from database and send to res
/**
 * @route GET /api/auth/me
 * @description Get the details of the logged in user
 * @access Private
 */
authRouter.get("/get-me",authMiddleware.authUser,authController.getMeController)
module.exports = authRouter