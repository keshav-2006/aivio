"use client"

import { useEffect, useState } from "react"
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Download } from "lucide-react"
import { useParams } from "next/navigation"

interface Job {
    id: string
    title: string
    companyName: string
    location: string
    applicationDeadline: string
    isActive: boolean
}

interface Applicant {
    id: string
    identifier: string
    role: string
    resume: string | null
}

export default function RecruiterDashboard() {
    const [jobs, setJobs] = useState<Job[]>([])
    const [selectedJobId, setSelectedJobId] = useState<string | null>(null)
    const [applicants, setApplicants] = useState<Applicant[]>([])
    const [addJobOpen, setAddJobOpen] = useState(false)
    const [newJob, setNewJob] = useState({
        title: "",
        companyName: "",
        location: "",
        applicationDeadline: "",
        description: "",
        domain: "",
        salaryBreakup: "",
        applyLinkOrEmail: "",
        appointmentType: "",
        qualification: "",
        skillsRequired: "", // will split into array
    })


    // Inside the component
    const params = useParams()
    const recruiterId = params?.id as string || ""

    useEffect(() => {
        fetchJobs()
    }, [])

    const fetchJobs = async () => {
        const res = await fetch("/api/jobs")
        const data = await res.json()
        setJobs(data)
    }

    const handleToggleStatus = async (id: string) => {
        await fetch(`/api/jobs/${id}/status`, { method: "PATCH" })
        fetchJobs()
    }

    const handleFetchApplicants = async (jobId: string) => {
        setSelectedJobId(jobId)
        const res = await fetch(`/api/candidates/${jobId}`)
        const data = await res.json()
        setApplicants(data)
    }

    const handleCreateJob = async () => {
        if (!recruiterId) {
            alert("Recruiter ID not found in URL.")
            return
        }

        const res = await fetch("/api/jobs", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                ...newJob,
                skillsRequired: newJob.skillsRequired.split(",").map(skill => skill.trim()),
                applicationDeadline: new Date(newJob.applicationDeadline).toISOString(),
                postedById: recruiterId,
            }),
        })

        console.log("Create Job Response:", res)

        if (res.ok) {
            setAddJobOpen(false)
            fetchJobs()
            setNewJob({
                title: "",
                companyName: "",
                location: "",
                applicationDeadline: "",
                description: "",
                domain: "",
                salaryBreakup: "",
                applyLinkOrEmail: "",
                appointmentType: "",
                qualification: "",
                skillsRequired: "",
            })

            alert("Job posted successfully!")
        } else {
            alert("Failed to post job.",)
        }
    }



    return (
        <div className="space-y-8">
            {/* Overview */}
            <Card>
                <CardHeader>
                    <CardTitle>Recruiter Overview</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card><CardContent>Jobs Posted: {jobs.length}</CardContent></Card>
                    <Card><CardContent>Applicants (Selected Job): {applicants.length}</CardContent></Card>
                    <Card><CardContent>Interviews Scheduled: {/* dynamic later */}</CardContent></Card>
                </CardContent>
            </Card>

            {/* Job Listings + Add Job Button */}
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-semibold">Your Job Listings</h2>
                <Dialog open={addJobOpen} onOpenChange={setAddJobOpen}>
                    <DialogTrigger asChild>
                        <Button>Add Job</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Post New Job</DialogTitle>
                        </DialogHeader>
                        <div className="grid grid-cols-1 gap-3">
                            <Input placeholder="Title" value={newJob.title} onChange={(e) => setNewJob({ ...newJob, title: e.target.value })} />
                            <Input placeholder="Company Name" value={newJob.companyName} onChange={(e) => setNewJob({ ...newJob, companyName: e.target.value })} />
                            <Input placeholder="Location" value={newJob.location} onChange={(e) => setNewJob({ ...newJob, location: e.target.value })} />
                            <Input type="date" placeholder="Deadline" value={newJob.applicationDeadline} onChange={(e) => setNewJob({ ...newJob, applicationDeadline: e.target.value })} />
                            <Input placeholder="Domain" value={newJob.domain} onChange={(e) => setNewJob({ ...newJob, domain: e.target.value })} />
                            <Input placeholder="Salary" value={newJob.salaryBreakup} onChange={(e) => setNewJob({ ...newJob, salaryBreakup: e.target.value })} />
                            <Input placeholder="Apply Link or Email" value={newJob.applyLinkOrEmail} onChange={(e) => setNewJob({ ...newJob, applyLinkOrEmail: e.target.value })} />
                            <Input placeholder="Appointment Type (Regular/Internship...)" value={newJob.appointmentType} onChange={(e) => setNewJob({ ...newJob, appointmentType: e.target.value })} />
                            <Input placeholder="Qualification" value={newJob.qualification} onChange={(e) => setNewJob({ ...newJob, qualification: e.target.value })} />
                            <Input placeholder="Skills (comma-separated)" value={newJob.skillsRequired} onChange={(e) => setNewJob({ ...newJob, skillsRequired: e.target.value })} />
                            <Textarea placeholder="Description" value={newJob.description} onChange={(e) => setNewJob({ ...newJob, description: e.target.value })} />
                            <Button onClick={handleCreateJob}>Post</Button>
                        </div>

                    </DialogContent>
                </Dialog>
            </div>

            {/* Job Listings Table */}
            <Card>
                <CardContent className="p-6">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Title</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Deadline</TableHead>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {jobs.map((job) => (
                                <TableRow key={job.id}>
                                    <TableCell>{job.title}</TableCell>
                                    <TableCell className={job.isActive ? "text-green-600" : "text-red-600"}>
                                        {job.isActive ? "Active" : "Inactive"}
                                    </TableCell>
                                    <TableCell>{new Date(job.applicationDeadline).toLocaleDateString()}</TableCell>
                                    <TableCell className="flex gap-2">
                                        <Button size="sm" variant="outline" onClick={() => handleToggleStatus(job.id)}>
                                            {job.isActive ? "Deactivate" : "Activate"}
                                        </Button>
                                        <Button size="sm" onClick={() => handleFetchApplicants(job.id)}>View Applicants</Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Applicant Table */}
            {selectedJobId && (
                <Card>
                    <CardHeader><CardTitle>Applicants for Job ID: {selectedJobId}</CardTitle></CardHeader>
                    <CardContent>
                        {applicants.length === 0 ? (
                            <p className="text-muted">No applicants yet.</p>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>ID</TableHead>
                                        <TableHead>Role</TableHead>
                                        <TableHead>Email</TableHead>
                                        <TableHead>Resume</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {applicants.map((applicant) => (
                                        <TableRow key={applicant.id}>
                                            <TableCell>{applicant.id}</TableCell>
                                            <TableCell>{applicant.role}</TableCell>
                                            <TableCell>{applicant.identifier}</TableCell>
                                            <TableCell>
                                                {applicant.resume ? (
                                                    <a href={applicant.resume} className="text-blue-600 underline" target="_blank">
                                                        View Resume
                                                    </a>
                                                ) : (
                                                    <span className="text-gray-400">N/A</span>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>
            )}
        </div>
    )
}
