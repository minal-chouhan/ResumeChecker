const mongoose = require('mongoose');


const tokenBlacklistSchema = new mongoose.Schema({
    token: {
        type: String,
        required: [true,"Token is rquired to added in blacklist"]
    }
    },
    {
        timestamps:true
    
})


const tokenBlacklistModel = mongoose.model("blacklistToken", tokenBlacklistSchema)

module.exports = tokenBlacklistModel;