"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

interface Announcement {
  id: string
  title: string
  content: string
  noticeDate: string
}

export default function TpoDashboard() {
  const params = useParams()
  const tpoId = params?.id as string

  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [addOpen, setAddOpen] = useState(false)
  const [newAnnouncement, setNewAnnouncement] = useState({
    title: "",
    content: "",
    noticeDate: ""
  })

  useEffect(() => {
    fetch(`/api/announcements?tpoId=${tpoId}`)
      .then(res => res.json())
      .then(setAnnouncements)
  }, [tpoId])

  const handleCreate = async () => {
    const res = await fetch("/api/announcements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...newAnnouncement, tpoId })
    })

    if (res.ok) {
      setAddOpen(false)
      setNewAnnouncement({ title: "", content: "", noticeDate: "" })
      const updated = await fetch(`/api/announcements?tpoId=${tpoId}`).then(res => res.json())
      setAnnouncements(updated)
      alert("Announcement created successfully!")
    } else {
      alert("Failed to post announcement.")
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>TPO Announcements</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">All Announcements</h2>
            <Dialog open={addOpen} onOpenChange={setAddOpen}>
              <DialogTrigger asChild>
                <Button>Add Announcement</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>New Announcement</DialogTitle>
                </DialogHeader>
                <div className="grid gap-3">
                  <Input
                    placeholder="Title"
                    value={newAnnouncement.title}
                    onChange={(e) => setNewAnnouncement({ ...newAnnouncement, title: e.target.value })}
                  />
                  <Input
                    type="date"
                    value={newAnnouncement.noticeDate}
                    onChange={(e) => setNewAnnouncement({ ...newAnnouncement, noticeDate: e.target.value })}
                  />
                  <Textarea
                    placeholder="Content"
                    value={newAnnouncement.content}
                    onChange={(e) => setNewAnnouncement({ ...newAnnouncement, content: e.target.value })}
                  />
                  <Button onClick={handleCreate}>Post</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Content</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {announcements.map(a => (
                <TableRow key={a.id}>
                  <TableCell>{a.title}</TableCell>
                  <TableCell>{new Date(a.noticeDate).toLocaleDateString()}</TableCell>
                  <TableCell>{a.content}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
