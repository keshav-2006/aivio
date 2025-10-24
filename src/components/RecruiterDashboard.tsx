"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Briefcase, Plus, Bell } from "lucide-react";
import Image from "next/image";

const RecruiterDashboard = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-200 via-orange-300 to-amber-200 px-4 py-6">
      {/* Navbar */}
      <nav className="flex items-center justify-between bg-white/30 backdrop-blur-xl rounded-xl shadow-lg px-6 py-4 mb-10 max-w-7xl mx-auto border border-white/40 hover:shadow-xl transition-all duration-300">
        <div className="flex items-center gap-3">
          <div className="bg-yellow-400 p-2 rounded-lg shadow">
            <Briefcase className="text-white w-5 h-5" />
          </div>
          <h1 className="text-xl md:text-2xl font-bold text-gray-800 tracking-tight drop-shadow-sm">RecruiterHub</h1>
        </div>
        <div className="flex items-center gap-4">
          <Bell className="w-5 h-5 text-gray-700 hover:text-black transition duration-200" />
          <Image
            src=""
            alt="Profile"
            width={36}
            height={36}
            className="rounded-full shadow-md hover:shadow-lg transition duration-300"
          />
        </div>
      </nav>

      <div className="max-w-5xl mx-auto">
        <Card className="bg-white/60 backdrop-blur-lg border border-white/40 shadow-xl hover:shadow-2xl transition-all duration-300">
          <CardContent className="p-6">
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-yellow-400 rounded-lg shadow-md">
                <Briefcase className="text-white w-5 h-5" />
              </div>
              <h2 className="text-2xl md:text-3xl font-semibold text-gray-900 flex items-center drop-shadow-md">
                <Plus className="mr-2 w-5 h-5 text-gray-700" /> Add New Job / Internship
              </h2>
            </div>

            {/* Form Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="transition-all hover:scale-[1.01]">
                <Label className="text-gray-800 text-sm">Job ID</Label>
                <Input disabled placeholder="Auto-generated: JOB-2024-001" className="mt-1 bg-white/70 shadow-inner" />
              </div>
              <div className="transition-all hover:scale-[1.01]">
                <Label className="text-gray-800 text-sm">Job Title / Role</Label>
                <Input placeholder="e.g., Senior Frontend Developer" className="mt-1 bg-white/70 shadow-inner" />
              </div>
              <div className="transition-all hover:scale-[1.01]">
                <Label className="text-gray-800 text-sm">Company Name</Label>
                <Input placeholder="e.g., TechCorp Inc." className="mt-1 bg-white/70 shadow-inner" />
              </div>
              <div className="transition-all hover:scale-[1.01]">
                <Label className="text-gray-800 text-sm">Location</Label>
                <Input placeholder="e.g., San Francisco, CA" className="mt-1 bg-white/70 shadow-inner" />
              </div>
              <div className="md:col-span-2 transition-all hover:scale-[1.01]">
                <Label className="text-gray-800 text-sm">Job Description</Label>
                <Textarea rows={5} placeholder="Describe the job role, responsibilities, etc." className="mt-1 bg-white/70 shadow-inner" />
              </div>
            </div>

            {/* Submit Button */}
            <div className="mt-8 text-right">
              <Button className="px-6 py-2 bg-yellow-500 hover:bg-yellow-600 text-white font-semibold shadow-md hover:shadow-xl transition-all duration-300">
                Post Job
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default RecruiterDashboard;
