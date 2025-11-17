"use client";

import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Briefcase, Eye, EyeOff, Upload, X } from "lucide-react";

// Role Definitions
// const roles = ["Candidate", "Student", "TPO", "Recruiter", "Admin"] as const;

const roles = ["Candidate"] as const;


type Role = typeof roles[number];

// Schemas
const commonSchema = z.object({
  name: z.string().min(2, "Name is required"),
  username: z.string().min(3, "Username is required"),
  identifier: z.string().email("Invalid email format"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string().min(6, "Please confirm your password"),
  mobileNumber: z.string().min(10, "Mobile number must be at least 10 digits").regex(/^[0-9+\-\s()]+$/, "Invalid mobile number format"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

const roleSchemas = {
  Student: commonSchema.extend({
    collegeName: z.string().optional(),
    instituteCode: z.string().optional(),
    collegeYearStart: z.string().optional(),
    collegeYearEnd: z.string().optional(),
  }),
  Candidate: commonSchema,
  Admin: commonSchema.extend({
    secretCode: z.string().optional(), // no frontend validation
  }),


  TPO: commonSchema.extend({
    collegeName: z.string().optional(),
    instituteCode: z.string().optional(),
  }),
  Recruiter: commonSchema.extend({
    companyName: z.string().optional(),
  }),
};

export default function RegistrationPage() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<Role | "">("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  type FormValues = z.infer<typeof commonSchema> & {
    collegeName?: string;
    instituteCode?: string;
    collegeYearStart?: string;
    collegeYearEnd?: string;
    companyName?: string;
    secretCode?: string;
  };

  const form = useForm<FormValues>({
    resolver: selectedRole ? zodResolver(roleSchemas[selectedRole]) : undefined,
    defaultValues: {
      name: "",
      username: "",
      identifier: "",
      password: "",
      confirmPassword: "",
      mobileNumber: "",
      // collegeName: "",
      // instituteCode: "",
      // collegeYearStart: "",
      // collegeYearEnd: "",
      // companyName: "",
      // secretCode: "",
    },

  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = form;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const onSubmit = async (data: any) => {
    try {
      let photoUrl = "";

      // Upload photo if provided
      if (photoFile) {
        setUploadingPhoto(true);
        try {
          const formData = new FormData();
          formData.append('image', photoFile);
          formData.append('photo_type', 'profile');

          const uploadRes = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_NODE_URL}/api/upload-photo`, {
            method: 'POST',
            body: formData,
          });

          if (uploadRes.ok) {
            const uploadData = await uploadRes.json();
            photoUrl = uploadData.data?.secure_url || uploadData.data?.url || "";
          } else {
            console.warn('Photo upload failed, continuing without photo');
          }
        } catch (uploadError) {
          console.error('Photo upload error:', uploadError);
          // Continue registration even if photo upload fails
        } finally {
          setUploadingPhoto(false);
        }
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const userPayload: any = {
        name: data.name,
        username: data.username,
        email: data.identifier,
        password: data.password,
        mobileNumber: data.mobileNumber,
        photoUrl: photoUrl,
        role: selectedRole?.toLowerCase() || "candidate",
        isVerified: false,
        verificationToken: Math.random().toString(36).substring(2, 15),
      };

      // if (selectedRole === "Admin") {
      //   userPayload.secretCode = data.secretCode;
      // }



      // if (selectedRole === "Student" || selectedRole === "TPO") {
      //   userPayload.collegeId = data.instituteCode;
      //   userPayload.collegeName = data.collegeName;
      // }

      // if (selectedRole === "Student") {
      //   userPayload.collegeYearStart = data.collegeYearStart;
      //   userPayload.collegeYearEnd = data.collegeYearEnd;
      // }

      // if (selectedRole === "Recruiter") {
      //   userPayload.collegeName = data.companyName;
      // }

      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_NODE_URL}/api/auth/register`, {
        method: "POST",
        body: JSON.stringify(userPayload),
        headers: { "Content-Type": "application/json" },
      });

      console.log("Response:", res);

      const responseData = await res.json();

      if (!res.ok) {
        throw new Error(responseData.error || "Registration failed");
      }

      alert(`Registered as ${selectedRole} successfully! Now go to Email to verify your account and then Login.`);
      // const { userId, role } = responseData;
      // router.push(`/dashboard/${role.toLowerCase()}/${userId}`);
      router.push("/login");
      reset();
      setPhotoPreview(null);
      setPhotoFile(null);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file');
        return;
      }
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size should be less than 5MB');
        return;
      }
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = () => {
    setPhotoFile(null);
    setPhotoPreview(null);
    // Reset the file input
    const fileInput = document.getElementById('photo-upload') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  };

  const renderFields = () => {
    if (!selectedRole) return null;

    return (
      <>
        <Label>Name</Label>
        <Input {...register("name")} placeholder="Enter full name" />
        {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}

        <Label>Username</Label>
        <Input {...register("username")} placeholder="Enter username" />
        {errors.username && <p className="text-sm text-red-500">{errors.username.message}</p>}

        <Label>Email</Label>
        <Input {...register("identifier")} placeholder="Enter email" />
        {errors.identifier && <p className="text-sm text-red-500">{errors.identifier.message}</p>}

        <Label>Password</Label>
        <div className="relative">
          <Input 
            type={showPassword ? "text" : "password"} 
            {...register("password")} 
            placeholder="Enter password" 
            className="pr-10"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? (
              <EyeOff className="h-5 w-5" />
            ) : (
              <Eye className="h-5 w-5" />
            )}
          </button>
        </div>
        {errors.password && <p className="text-sm text-red-500">{errors.password.message}</p>}

        <Label>Confirm Password</Label>
        <div className="relative">
          <Input 
            type={showConfirmPassword ? "text" : "password"} 
            {...register("confirmPassword")} 
            placeholder="Confirm password" 
            className="pr-10"
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
            aria-label={showConfirmPassword ? "Hide password" : "Show password"}
          >
            {showConfirmPassword ? (
              <EyeOff className="h-5 w-5" />
            ) : (
              <Eye className="h-5 w-5" />
            )}
          </button>
        </div>
        {errors.confirmPassword && <p className="text-sm text-red-500">{errors.confirmPassword.message}</p>}

        <Label>Mobile Number</Label>
        <Input 
          {...register("mobileNumber")} 
          placeholder="Enter mobile number (e.g., +1234567890)" 
          type="tel"
        />
        {errors.mobileNumber && <p className="text-sm text-red-500">{errors.mobileNumber.message}</p>}

        <Label>Upload Photo</Label>
        <div className="space-y-2">
          {photoPreview ? (
            <div className="relative">
              <img 
                src={photoPreview} 
                alt="Profile preview" 
                className="w-32 h-32 object-cover rounded-full border-2 border-yellow-400 mx-auto"
              />
              <button
                type="button"
                onClick={handleRemovePhoto}
                className="absolute top-0 right-0 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                aria-label="Remove photo"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-yellow-400 rounded-lg cursor-pointer bg-white/60 hover:bg-white/80 transition-colors">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Upload className="w-8 h-8 mb-2 text-yellow-600" />
                <p className="mb-2 text-sm text-gray-600">
                  <span className="font-semibold">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-gray-500">PNG, JPG, GIF (MAX. 5MB)</p>
              </div>
              <input
                id="photo-upload"
                type="file"
                className="hidden"
                accept="image/*"
                onChange={handlePhotoChange}
              />
            </label>
          )}
        </div>
        {errors.photo && <p className="text-sm text-red-500">{errors.photo.message}</p>}

        {/* {(selectedRole === "Student" || selectedRole === "TPO") && (
          <>
            <Label className="mt-4">College Name</Label>
            <Input {...register("collegeName")} placeholder="Enter college name" />

            <Label>Institute Code</Label>
            <Input {...register("instituteCode")} placeholder="Enter institute code" />
          </>
        )} */}

        {/* {selectedRole === "Student" && (
          <>
            <Label>College Year Start</Label>
            <Input type="number" {...register("collegeYearStart")} placeholder="Start year" />

            <Label>College Year End</Label>
            <Input type="number" {...register("collegeYearEnd")} placeholder="End year" />
          </>
        )} */}

        {/* {selectedRole === "Recruiter" && (
          <>
            <Label className="mt-4">Company Name</Label>
            <Input {...register("companyName")} placeholder="Enter company name" />
          </>
        )} */}
      </>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-300 via-orange-300 to-amber-200 p-6">
      {/* Navbar */}
      <nav className="flex items-center justify-between bg-white/30 backdrop-blur-lg border border-white/40 rounded-xl px-6 py-4 shadow-lg max-w-5xl mx-auto mb-10 hover:shadow-xl transition-all duration-300">
        <div className="flex items-center gap-3">
          <div className="bg-yellow-400 p-2 rounded-lg shadow">
            <Briefcase className="text-white w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold text-gray-800 tracking-tight drop-shadow-sm">
            Aivio
          </h1>
        </div>
        <button
          className="bg-yellow-500 hover:bg-yellow-600 text-white font-semibold px-4 py-2 rounded-lg shadow-md hover:shadow-xl transition-all"
          onClick={() => router.push("/")}
        >
          Back to Home
        </button>
      </nav>

      {/* Form Card */}
      <div className="flex justify-center">
        <Card className="w-full max-w-md bg-white/40 backdrop-blur-xl border border-white/30 shadow-xl hover:shadow-2xl transition-all duration-300">
          <CardContent className="p-6">
            <h2 className="text-2xl font-bold mb-4 text-center text-gray-800 drop-shadow-sm">
              Register
            </h2>

            <div className="mb-4">
              <Label>Select Role</Label>
              <Select onValueChange={(value: Role) => setSelectedRole(value)}>
                <SelectTrigger className="bg-white/60 backdrop-blur-sm">
                  <SelectValue placeholder="Choose role" />
                </SelectTrigger>
                <SelectContent className="bg-white/90 backdrop-blur-sm">
                  {roles.map((role) => (
                    <SelectItem key={role} value={role} className="hover:bg-yellow-100">
                      {role}
                    </SelectItem>
                  ))}

                </SelectContent>
              </Select>
            </div>

            {/* {selectedRole === "Admin" && (
              <>
                <Label>Admin Secret Code</Label>
                <Input
                  {...register("secretCode")}
                  placeholder="Enter secret code"
                />
              </>
            )} */}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {renderFields()}
              {selectedRole && (
                <Button
                  className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-semibold shadow-md hover:shadow-xl transition-all disabled:opacity-50"
                  type="submit"
                  disabled={uploadingPhoto}
                >
                  {uploadingPhoto ? "Uploading Photo..." : `Register as ${selectedRole}`}
                </Button>
              )}
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
