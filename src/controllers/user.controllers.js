import {asyncHandler} from '../utils/asyncHandler.js'
import {ApiError} from '../utils/ApiErrors.js'
import {User} from '../models/user.models.js'
import { uploadOnCloudinary } from '../utils/cloudinary.js'
import { upload } from '../middlewares/multer.middleware.js'
import { ApiResponse } from '../utils/ApiResponse.js'


const registerUser = asyncHandler( async (req , res) => {
    /*get user details from frontend
    validation - not empty
    check if user already exist
    check for avatar which are required
    check for cover image
    if images are uploaded then upload it to cloudinary
    check for avatar image uploaded on cloudinary?
    create a user object - creation call (create entry in DB)
    remove password and refreshToken fields from response going to front-end
    check for user creation
    return response
    else send error
    */

    const {username , email , fullName , password} = req.body
    console.log(fullName,email,username,password)

    if([username,email,fullName,password].some((field) => (field?.trim() === ""))){
        throw new ApiError(400 , "All fiels are required")
    }

    const existedUser = User.findOne({
        $or: [{ username } , { email }]
    })
    if(existedUser){
        throw new ApiError(409,"User with email or username already exist")
    }

    const avatarLocalPath = req.files?.avatar[0]?.path
    const coverImageLocalPath = req.files?.coverImage[0]?.path

    if(!avatarLocalPath){
        throw new ApiError(400,"Avatar is Required")
    }

    const avatar = await uploadOnCloudinary(avatarLocalPath)
    const coverImage = await uploadOnCloudinary(coverImageLocalPath)


    if(!avatar){
       throw new ApiError(400,"Avatar is Required") 
    }


    const user = await User.create({
        fullName,
        avatar:avatar.url,
        coverImage:coverImage.url || "",
        email,
        password,
        username:username.toLowerCase()
    })

    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
    )

    if(!createdUser){
        throw new Error(500, "Something went wrong while registering user")
    }


    return res.status(201).json(
        new ApiResponse(200,createdUser,"User Registered Successfully!!!")
    )
})


export {registerUser}