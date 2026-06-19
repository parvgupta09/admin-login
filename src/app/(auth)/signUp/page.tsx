'use client'
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import Link from "next/link"
import { useEffect, useState } from "react"
import { useDebounceCallback } from 'usehooks-ts'
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { signUpSchema } from "@/src/schemas/signUpSchema"
import axios,{AxiosError} from "axios"
import { ApiResponse } from "@/src/types/ApiResponse"
import { Form, FormField ,FormItem,FormControl , FormLabel , FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"


const airportData = {
  India: {
    Maharashtra: ["Chhatrapati Shivaji Maharaj International Airport", "Pune Airport", "Dr. Babasaheb Ambedkar International Airport"],
    Delhi: ["Indira Gandhi International Airport"],
    Karnataka: ["Kempegowda International Airport", "Mysore Airport"],
  },
  UAE: {
    Dubai: ["Dubai International Airport", "Al Maktoum International Airport"],
    "Abu Dhabi": ["Zayed International Airport"],
    Sharjah: ["Sharjah International Airport"],
  },
  USA: {
    California: ["Los Angeles International Airport", "San Francisco International Airport"],
    "New York": ["John F. Kennedy International Airport", "LaGuardia Airport", "Newark Liberty International Airport"],
  },
} as const

const storeData = {
  pharmacy: ["Apollo Pharmacy", "MedPlus", "CVS Pharmacy"],
  beverages: ["Starbucks", "Costa Coffee", "Cafe Coffee Day"],
  clothing: ["Louis Vuitton", "Levi's", "Zara"],
  watches: ["Rado", "Rolex", "Titan"],
  food: ["KFC", "Subway", "McDonald's"],
} as const

type Country = keyof typeof airportData
type StoreCategory = keyof typeof storeData
const page = () => {
  const [username , setUsername] = useState(""); //  By default username is empty string
  const [usernameMessage , setUsernameMessage] = useState("") // state to store message related to username available or not 
  const [isCheckingUsername , setIsCheckingUsername] = useState(false) // state to indicate whether we are currently checking username availability
  const [isSubmitting , setIsSubmitting] = useState(false) // state to indicate whether the form is currently being submitted

  const debounced = useDebounceCallback(setUsername ,300)  // 300 is the dealy time of cheking 
  const router = useRouter();

  // zod implementation for form validation

  const form = useForm<z.infer<typeof signUpSchema>>({
    resolver :zodResolver(signUpSchema ), // validation schema for form validation using zod
    defaultValues:{
      username:"",
      email:"",
      password:"",
      airportCountry:"",
      airportState:"",
      airportName:"",
      storeCategory:"",
      storeName:"",
    }
  })

  const selectedCountry = form.watch("airportCountry")
  const selectedState = form.watch("airportState")
  const selectedCategory = form.watch("storeCategory")

  const selectedCountryStates = selectedCountry ? airportData[selectedCountry as Country] : undefined
  const availableStates = selectedCountryStates ? Object.keys(selectedCountryStates) : []
  const availableAirports = selectedCountryStates && selectedState
    ? selectedCountryStates[selectedState as keyof typeof selectedCountryStates] ?? []
    : []
  const availableStores = selectedCategory ? storeData[selectedCategory as StoreCategory] : []

  useEffect(() => {
    form.setValue("airportState", "")
    form.setValue("airportName", "")
  }, [selectedCountry, form])

  useEffect(() => {
    form.setValue("airportName", "")
  }, [selectedState, form])

  useEffect(() => {
    form.setValue("storeName", "")
  }, [selectedCategory, form])

  useEffect(()=>{
    const checkUsernameUnique = async () => {
      if(username.trim() !== ""){
        setIsCheckingUsername(true);
        setUsernameMessage("");
        try {
          const response = await axios.get(`/api/check-username-unique?username=${username}`);
          console.log("checking response", response);
          //let message = response.data.message;  and give this message to setUsernameMessage
          setUsernameMessage(response.data.message)
        } catch (error) {
          const axiosError = error as AxiosError<ApiResponse>;
          setUsernameMessage(
            axiosError.response?.data.message ?? "Error checking username"
          )
        }finally{
          setIsCheckingUsername(false);
        }
      }
    }
    checkUsernameUnique();
  }, [username]) // username ke change hone pe hi checkUsernameUnique function call hoga

  const onSubmit = async (data:z.infer<typeof signUpSchema>) =>{  // onSubmit me data milta h jo handleSubmit se aata h form se
    setIsSubmitting(true);
    console.log("form data", data);
    try {
      const response = await axios.post('/api/signUp',{
        ...data,
        authProvider: "credentials" // kyuki hum credentials ke through signup kar rahe hai, google ke through nhi kar rahe hai isliye authProvider me credentials pass karna hoga taki backend me pata chal sake ki user kis tarah se signup kar raha hai
      });
      // response check karna padega ki hua bhi hai ya nhi 
      // console.log("response", response);
      toast.success(
        "Success", // sucess optionally check karna chahiye thaa ki success hai ya nahi response se
        {description: response.data.message},
      )
      router.replace(`/signIn`)
      setIsSubmitting(false);
    } catch (error) {
      console.error("Error in sig nup of user" ,error);
      const axiosError = error as AxiosError<ApiResponse>;
      let errorMessage = axiosError.response?.data.message
      toast.error(
        "Signup failed",
        {description :errorMessage},
        // {variant: "destructive"}
      )
      setIsSubmitting(false);
    }
  }


  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <div className="w-full max-w-2xl p-8 space-y-8 bg-white rounded-lg shadow-md">
        <div className="text-center">
          <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl mb-6">
            Sign Up to PowerMind
          </h1>
          <p className="mb-4">Create an admin profile for an airport store, outlet, or service point.</p>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-6 grid gap-6 md:grid-cols-2">
            <FormField
              name="username"
              control={form.control}
              render={({ field }) => (
              <FormItem>
                  <FormLabel>Admin name</FormLabel>
                  <FormControl>  
                  <Input {...field} placeholder='Enter admin name'
                    onChange={(e)=>{
                      field.onChange(e); // react hook form ke field onChange ko call karna hoga taki form state update ho sake
                      debounced(e.target.value);
                    }}
                  /> 
                  </FormControl>
                  {
                    isCheckingUsername && <Loader2 className="animate-spin"/>
                  }
                  <p className={`text-sm ${usernameMessage === "Admin name is available" ? 'text-green-500' : 'text-red-500'} `}>{usernameMessage}</p>
                  <FormMessage />
              </FormItem>
                )}
            />

            <FormField
              name="email"
              control={form.control}
              render={({ field }) => (
              <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>  
                  <Input {...field} placeholder='email'  // username me liya tha becasue we want to check username availability but email me aisa nhi hai isliye email placeholder me email likha h
                  /> 
                  </FormControl>
                  <FormMessage />
              </FormItem>
                )}
            />

            <FormField
              name="password"
              control={form.control}
              render={({ field }) => (
              <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>  
                  <Input {...field} placeholder='password' type='password'  // username me liya tha becasue we want to check username availability but email me aisa nhi hai isliye email placeholder me email likha h
                  /> 
                  </FormControl>
                  <FormMessage />
              </FormItem>
                )}
            />

            <FormField
              name="airportCountry"
              control={form.control}
              render={({ field }) => (
              <FormItem>
                  <FormLabel>Country</FormLabel>
                  <FormControl>
                    <select {...field} className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                      <option value="">Select country</option>
                      {Object.keys(airportData).map((country) => (
                        <option key={country} value={country}>{country}</option>
                      ))}
                    </select>
                  </FormControl>
                  <FormMessage />
              </FormItem>
              )}
            />

            <FormField
              name="airportState"
              control={form.control}
              render={({ field }) => (
              <FormItem>
                  <FormLabel>State</FormLabel>
                  <FormControl>
                    <select {...field} className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                      <option value="">Select state</option>
                      {availableStates.map((state) => (
                        <option key={state} value={state}>{state}</option>
                      ))}
                    </select>
                  </FormControl>
                  <FormMessage />
              </FormItem>
              )}
            />

            <FormField
              name="airportName"
              control={form.control}
              render={({ field }) => (
              <FormItem>
                  <FormLabel>Airport</FormLabel>
                  <FormControl>
                    <select {...field} className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                      <option value="">Select airport</option>
                      {availableAirports.map((airport) => (
                        <option key={airport} value={airport}>{airport}</option>
                      ))}
                    </select>
                  </FormControl>
                  <FormMessage />
              </FormItem>
              )}
            />

            <FormField
              name="storeCategory"
              control={form.control}
              render={({ field }) => (
              <FormItem>
                  <FormLabel>Store category</FormLabel>
                  <FormControl>
                    <select {...field} className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                      <option value="">Select category</option>
                      {Object.keys(storeData).map((category) => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                    </select>
                  </FormControl>
                  <FormMessage />
              </FormItem>
              )}
            />

            <FormField
              name="storeName"
              control={form.control}
              render={({ field }) => (
              <FormItem>
                  <FormLabel>Store name</FormLabel>
                  <FormControl>
                    <select {...field} className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                      <option value="">Select store</option>
                      {availableStores.map((store) => (
                        <option key={store} value={store}>{store}</option>
                      ))}
                    </select>
                  </FormControl>
                  <FormMessage />
              </FormItem>
              )}
            />

            <Button type="submit" disabled={isSubmitting} className="md:col-span-2">
              {
                isSubmitting? (
                  <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin"/> Please wait
                  </>
                ) : ("SignUp")
              }
            </Button>
          </form>
        </Form>
        <div className="text-center mt-4">
              <p>
                Already a member?{" "}
                <Link href='/signIn' className="text-blue-500 hover:underline">
                  Sign In
                </Link>
              </p>
        </div>
      </div>
    </div>
  )
}

export default page