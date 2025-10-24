"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface Job {
  id: string
  title: string
  companyName: string
  salaryBreakup: string
}

export function StudentDashboard() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [appliedJobIds, setAppliedJobIds] = useState<Set<string>>(new Set())
  const params = useParams()
  const studentId = params?.id as string || ""

  useEffect(() => {
    if (!studentId) return

    fetch("/api/jobs/eligible")
      .then(res => res.json())
      .then(setJobs)

    fetch(`/api/applications/${studentId}`)
      .then(res => res.json())
      .then((applications: { jobPostId: string }[]) => {
        setAppliedJobIds(new Set(applications.map(app => app.jobPostId)))
      })

  }, [studentId])

  const handleApply = async (jobId: string) => {
    if (!studentId) {
      alert("Student ID missing from URL")
      return
    }

    const res = await fetch("/api/apply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: studentId, jobPostId: jobId })
    })

    if (res.ok) {
      setAppliedJobIds(prev => new Set(prev).add(jobId))
      alert("Applied successfully!")
    } else {
      alert("Failed to apply.")
    }
  }

  return (
    <Tabs defaultValue="overview" className="w-full">
      <TabsList className="grid w-full grid-cols-4">
        <TabsTrigger value="overview">Dashboard</TabsTrigger>
        <TabsTrigger value="jobs">Jobs</TabsTrigger>
        <TabsTrigger value="resume">Resume</TabsTrigger>
        <TabsTrigger value="support">Help</TabsTrigger>
      </TabsList>

      {/* Overview */}
      <TabsContent value="overview">
        <Card>
          <CardHeader><CardTitle>Application Overview</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <Card><CardContent>Total Jobs Applied: {appliedJobIds.size}</CardContent></Card>
            <Card><CardContent>Shortlisted: {/* dynamic if stored */} 0</CardContent></Card>
            <Card><CardContent>Offers Received: {/* dynamic if stored */} 0</CardContent></Card>
          </CardContent>
        </Card>
      </TabsContent>

      {/* Jobs */}
      <TabsContent value="jobs">
        <Card>
          <CardHeader><CardTitle>Job Listings (Eligible)</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>CTC</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {jobs.map(job => (
                  <TableRow key={job.id}>
                    <TableCell>{job.title}</TableCell>
                    <TableCell>{job.companyName}</TableCell>
                    <TableCell>{job.salaryBreakup}</TableCell>
                    <TableCell>
                      {appliedJobIds.has(job.id) ? (
                        <span className="text-green-600 font-medium">Applied</span>
                      ) : (
                        <Button size="sm" onClick={() => handleApply(job.id)}>
                          Apply
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </TabsContent>

      {/* Resume */}
      <TabsContent value="resume">
        <Card>
          <CardHeader><CardTitle>Resume Status</CardTitle></CardHeader>
          <CardContent>
            <p>Uploaded: <a href="#" className="text-blue-500 underline">View</a></p>
            <p>Status: <span className="text-green-600 font-semibold">Validated</span></p>
            <Button className="mt-4">Change Resume</Button>
          </CardContent>
        </Card>
      </TabsContent>

      {/* Support */}
      <TabsContent value="support">
        <Card>
          <CardHeader><CardTitle>Support</CardTitle></CardHeader>
          <CardContent>
            <p>Contact TPO: <a className="text-blue-600 underline" href="mailto:tpo@college.edu">tpo@college.edu</a></p>
            <p>Tech Support: <a className="text-blue-600 underline" href="mailto:support@aimock.com">support@aimock.com</a></p>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  )
}
