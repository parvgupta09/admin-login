    import dbConnect from "@/src/lib/dbConnect";
    import UserModel from '@/src/models/User'
    import bcrypt from "bcryptjs";

    export async function POST(request:Request){

        try {
            await dbConnect();
            const {username , email , password , authProvider, airportCountry, airportState, airportName, storeCategory, storeName } = await request.json();
            if ( !username || !email || !authProvider || !airportCountry || !airportState || !airportName || !storeCategory || !storeName) {
                return Response.json(
                { success: false, message: "All fields are required." },
                { status: 400 }
                );
            }
            if (authProvider === "credentials") {
                if (!password) {
                return Response.json({ success:false, message:"Password required." },{status:400})
                }
            }

            // if (authProvider === "google") {
            //     const existingUser = await UserModel.findOne({ email });
            //     if (existingUser) {
            //         return Response.json({ success:true, message:"Login successful" },{status:200});
            //     }

            //     const existingUsername = await UserModel.findOne({ username });
            //         if (existingUsername) {
            //         return Response.json({ success:false, message:"Username already taken." },{status:400})
            //     }
            //     const newUser = new UserModel({
            //         username,
            //         email,
            //         isVerified: true,
            //         authProvider: "google"
            //     });
            //     await newUser.save();
            //     return Response.json({ success:true, message:"Google signup successful" },{status:200});
            // }


            const existingUserByUsername = await UserModel.findOne({
                username,
            })

            if(existingUserByUsername && existingUserByUsername.email !== email){
                return Response.json({
                    success:false,
                    message:"Username is already taken."
                },{status:400})
            }

            const existingUserByEmail = await UserModel.findOne({
                email, 
            })

            if(existingUserByEmail){
                if (existingUserByEmail.authProvider !== authProvider) {
                return Response.json({
                success:false,
                message:`Account already registered with ${existingUserByEmail.authProvider}.`
                },{status:400})
            }
            }

            if(existingUserByEmail){
                if(existingUserByEmail.isVerified){
                    return Response.json({
                        success:false,
                        message: "User already exists with this email and is verified."
                    },{status:400})
                }
                const hashedPassword = await bcrypt.hash(password,10);
                existingUserByEmail.password = hashedPassword;
                existingUserByEmail.username = username;
                existingUserByEmail.authProvider = authProvider;
                existingUserByEmail.role = "admin";
                existingUserByEmail.airportCountry = airportCountry;
                existingUserByEmail.airportState = airportState;
                existingUserByEmail.airportName = airportName;
                existingUserByEmail.storeCategory = storeCategory;
                existingUserByEmail.storeName = storeName;
                existingUserByEmail.isVerified = true;
                existingUserByEmail.verifyCode = undefined;
                existingUserByEmail.verifyCodeExpiry = undefined;

                await existingUserByEmail.save();

            }else{  // user does not exist , so create a new user
                const hashedPassword = await bcrypt.hash(password,10);

                const newUser = new UserModel({
                    username,
                    email,
                    password: hashedPassword,
                    isVerified: true,
                    authProvider: authProvider,
                    role: "admin",
                    airportCountry,
                    airportState,
                    airportName,
                    storeCategory,
                    storeName,
                })

                await newUser.save();
            }

            return Response.json({
                    success: true,
                    message: "User registered successfully."
                },{status:200}
            )


        } catch (error) {
            console.error("Error registering user:",error);
            return Response.json({
                success:false,
                message:"Error registering user."
            },
            {
                status:500
            }
            )
        }
    }