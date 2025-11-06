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
import { Briefcase, Eye, EyeOff } from "lucide-react";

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
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const userPayload: any = {
        name: data.name,
        username: data.username,
        email: data.identifier,
        password: data.password,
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
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      toast.error(error.message);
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
                  className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-semibold shadow-md hover:shadow-xl transition-all"
                  type="submit"
                >
                  Register as {selectedRole}
                </Button>
              )}
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
