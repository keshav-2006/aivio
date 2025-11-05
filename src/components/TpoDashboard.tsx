"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bell, Send, Trash2, X } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useRouter } from "next/navigation";
import { authStorage } from "@/lib/authStorage";

interface Announcement {
  _id: string;
  title: string;
  content: string;
  category: string;
  priority: string;
  tags: string[];
}


const TPODashboard = () => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState("");
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [toDelete, setToDelete] = useState<string | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [tags, setTags] = useState("");

  const router = useRouter();

  // 🔁 Fetch announcements
  const fetchAnnouncements = async () => {
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_NODE_URL}/api/tpo/announcements`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      console.log("Fetched announcements:", data?.data?.docs);
      setAnnouncements(data?.data?.docs || []);
    } catch (err) {
      console.error("Error fetching announcements:", err);
    }
  };


  useEffect(() => {
    fetchAnnouncements();
  }, []);

  // ➕ Add new announcement
  const handleAddAnnouncement = async () => {
    if (!title || !content || !category || !priority) return;

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_NODE_URL}/api/tpo/announcements`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          content,
          category,
          priority,
        }),

      });

      console.log("Response from adding announcement:", res);

      if (res.ok) {
        setTitle("");
        setContent("");
        setCategory("");
        setPriority("");
        setTags("");
        fetchAnnouncements();
        alert("Announcement posted successfully!");
      }
    } catch (err) {
      console.error("Error posting announcement:", err);
    }
  };

  // 🔒 Logout
  const handleLogout = () => {
    // Clear all auth data from both localStorage and sessionStorage
    authStorage.clearAuth();
    // Redirect to login page
    router.push("/login");
  };

  const requestDelete = (id: string) => {
    setToDelete(id);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!toDelete) return;

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_NODE_URL}/api/tpo/announcements/${toDelete}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        setAnnouncements((prev) => prev.filter((a) => a._id !== toDelete));
        setShowDeleteModal(false);
        setToDelete(null);
        alert("Announcement deleted successfully!");
      } else {
        console.error("Failed to delete announcement");
        alert("Something went wrong while deleting.");
      }
    } catch (err) {
      console.error("Error deleting announcement:", err);
      alert("Error while deleting announcement.");
    }
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-400 via-amber-300 to-yellow-400 py-10 px-6">
      <div className="text-center mb-12 relative">
        <h1 className="text-5xl font-bold text-gray-900 drop-shadow-md">T&P Cell – TPO Panel</h1>
        <p className="text-gray-700 text-lg mt-2">Manage Announcements</p>
        <div className="absolute right-6 top-0">
          <Button
            onClick={handleLogout}
            className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-2 rounded-xl shadow-lg hover:scale-105"
          >
            Logout
          </Button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto space-y-10">
        {/* Form */}
        <Card className="bg-white/30 border border-white/40 backdrop-blur-xl rounded-2xl shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl text-gray-900">Add Announcement</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Title</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="bg-white/60 backdrop-blur-sm border border-orange-300/50 shadow-sm"
                placeholder="Enter announcement title"
              />
            </div>
            <div>
              <Label>Content</Label>
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={5}
                className="bg-white/60 backdrop-blur-sm border border-orange-300/50 shadow-sm"
                placeholder="Write the announcement content..."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className="bg-white/60 backdrop-blur-sm border border-orange-300/50 shadow-sm">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="job">Job</SelectItem>
                    <SelectItem value="internship">Internship</SelectItem>
                    <SelectItem value="training">Training</SelectItem>
                    <SelectItem value="event">Event</SelectItem>
                    <SelectItem value="general">General</SelectItem>
                  </SelectContent>

                </Select>
              </div>

              <div>
                <Label>Priority</Label>
                <Select value={priority} onValueChange={setPriority}>
                  <SelectTrigger className="bg-white/60 backdrop-blur-sm border border-orange-300/50 shadow-sm">
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>

                </Select>
              </div>

            </div>

            <Button onClick={handleAddAnnouncement} className="w-full bg-orange-500 text-white shadow-md hover:bg-orange-600">
              <Send className="w-4 h-4 mr-2" />
              Post Announcement
            </Button>
          </CardContent>
        </Card>

        {/* Table */}
        <Card className="bg-white/30 border border-white/40 backdrop-blur-xl rounded-2xl shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl text-gray-900 flex items-center gap-2">
              <Bell className="w-5 h-5" /> All Announcements
            </CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="min-w-full text-sm text-left">
              <thead className="bg-orange-100/70 text-gray-800">
                <tr>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Content</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Priority</th>
                  {/* <th className="px-4 py-3">Tags</th> */}
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {announcements.map((a) => (
                  <tr key={a._id} className="hover:bg-orange-50 transition">
                    <td className="px-4 py-3">{a.title}</td>
                    <td className="px-4 py-3 whitespace-pre-line">{a.content}</td>
                    <td className="px-4 py-3">{a.category}</td>
                    <td className="px-4 py-3">{a.priority}</td>
                    {/* <td className="px-4 py-3">{a.tags?.join(", ")}</td> */}
                    <td className="px-4 py-3">
                      <Button variant="destructive" size="sm" onClick={() => requestDelete(a._id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
                {announcements.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center text-gray-500 py-6 italic">
                      No announcements yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center px-4 backdrop-blur-sm">
          <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-sm space-y-4">
            <div className="flex justify-between">
              <h3 className="font-semibold text-lg">Confirm Deletion</h3>
              <button onClick={() => setShowDeleteModal(false)}>
                <X className="w-4 h-4 text-gray-600" />
              </button>
            </div>
            <p className="text-sm text-gray-700">Are you sure you want to delete this announcement?</p>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setShowDeleteModal(false)} className="flex-1">
                Cancel
              </Button>
              <Button variant="destructive" onClick={confirmDelete} className="flex-1">
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TPODashboard;
