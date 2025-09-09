"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Send, User, Clock, Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import type { SupportConversation } from "@/types/support"
import { ApiClient } from "@/lib/api"
import { format } from "date-fns" // Import format from date-fns

interface SupportDialogProps {
  conversation: SupportConversation | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onUpdate: () => void
}

export function SupportDialog({ conversation, open, onOpenChange, onUpdate }: SupportDialogProps) {
  const [newMessage, setNewMessage] = useState("")
  const [status, setStatus] = useState(conversation?.status || "open")
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    userId: "",
    subject: "",
    priority: "medium" as const,
    category: "technical" as const,
    initialMessage: "",
  })

  const { toast } = useToast()
  const apiClient = ApiClient.getInstance()

  const isCreating = !conversation

  useEffect(() => {
    if (conversation) {
      setStatus(conversation.status)
    } else {
      // Reset form for new conversation
      setFormData({
        userId: "",
        subject: "",
        priority: "medium",
        category: "technical",
        initialMessage: "",
      })
    }
  }, [conversation])

  const handleSendMessage = async () => {
    if (!conversation || !newMessage.trim()) return

    try {
      setLoading(true)
      const response = await apiClient.sendSupportMessage(conversation.id, newMessage)
      if (response.success) {
        setNewMessage("")
        toast({
          title: "Success",
          description: "Message sent successfully",
        })
        onUpdate()
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCreateConversation = async () => {
    if (!formData.subject.trim() || !formData.initialMessage.trim()) return

    try {
      setLoading(true)
      const response = await apiClient.createSupportConversation({
        userId: formData.userId,
        subject: formData.subject,
        priority: formData.priority,
        category: formData.category,
        message: formData.initialMessage,
      })

      if (response.success) {
        toast({
          title: "Success",
          description: "Support conversation created successfully",
        })
        onUpdate()
        onOpenChange(false)
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create conversation",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleStatusUpdate = async (newStatus: string) => {
    if (!conversation) return

    try {
      setLoading(true)
      // Update conversation status via API
      const response = await apiClient.updateSupportConversation(conversation.id, { status: newStatus })
      if (response.success) {
        setStatus(newStatus)
        toast({
          title: "Success",
          description: "Status updated successfully",
        })
        onUpdate()
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update status",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>{isCreating ? "Create New Support Conversation" : conversation?.subject}</DialogTitle>
        </DialogHeader>

        {isCreating ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="userId">User ID</Label>
                <Input
                  id="userId"
                  value={formData.userId}
                  onChange={(e) => setFormData((prev) => ({ ...prev, userId: e.target.value }))}
                  placeholder="Enter user ID"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <Input
                  id="subject"
                  value={formData.subject}
                  onChange={(e) => setFormData((prev) => ({ ...prev, subject: e.target.value }))}
                  placeholder="Enter conversation subject"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <Select
                  value={formData.priority}
                  onValueChange={(value: any) => setFormData((prev) => ({ ...prev, priority: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value: any) => setFormData((prev) => ({ ...prev, category: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="technical">Technical</SelectItem>
                    <SelectItem value="billing">Billing</SelectItem>
                    <SelectItem value="course">Course</SelectItem>
                    <SelectItem value="account">Account</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="initialMessage">Initial Message</Label>
              <Textarea
                id="initialMessage"
                value={formData.initialMessage}
                onChange={(e) => setFormData((prev) => ({ ...prev, initialMessage: e.target.value }))}
                placeholder="Enter the initial message for this conversation"
                rows={4}
                required
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleCreateConversation}
                disabled={loading || !formData.subject.trim() || !formData.initialMessage.trim()}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create Conversation"
                )}
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <User className="h-4 w-4" />
                <span>
                  {conversation?.userName} ({conversation?.userEmail})
                </span>
                <Clock className="h-4 w-4 ml-4" />
                <span>
                  Created {conversation && format(new Date(conversation.createdAt), "MMM dd, yyyy 'at' HH:mm")}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={conversation?.priority === "urgent" ? "destructive" : "default"}>
                  {conversation?.priority}
                </Badge>
                <Select value={status} onValueChange={handleStatusUpdate}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <ScrollArea className="h-96 border rounded-lg p-4">
              <div className="space-y-4">
                {!conversation?.messages || conversation.messages.length === 0 ? (
                  <div className="text-center text-muted-foreground py-8">No messages yet</div>
                ) : (
                  conversation.messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.senderRole === "user" ? "justify-start" : "justify-end"}`}
                    >
                      <div
                        className={`max-w-[70%] rounded-lg p-3 ${
                          message.senderRole === "user" ? "bg-muted" : "bg-primary text-primary-foreground"
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-sm">{message.senderName}</span>
                          <span className="text-xs opacity-70">
                            {format(new Date(message.createdAt), "MMM dd 'at' HH:mm")}
                          </span>
                        </div>
                        <p className="text-sm">{message.message}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>

            <div className="flex gap-2">
              <Textarea
                placeholder="Type your response..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                className="flex-1"
                rows={3}
              />
              <Button onClick={handleSendMessage} disabled={loading || !newMessage.trim()} className="self-end">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
