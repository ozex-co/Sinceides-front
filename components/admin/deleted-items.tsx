"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Trash2, RotateCcw, AlertTriangle, RefreshCw } from "lucide-react"
import { ApiClient } from "@/lib/api"
import type { DeletedItem } from "@/types/support"

export function DeletedItemsTable() {
  const [items, setItems] = useState<DeletedItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const api = ApiClient.getInstance()

  useEffect(() => {
    loadDeletedItems()
  }, [])

  const loadDeletedItems = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await api.getDeletedItems()

      if (response.success && response.data) {
        setItems(response.data)
      } else {
        throw new Error(response.error || "Failed to load deleted items")
      }
    } catch (error) {
      console.error("Failed to load deleted items:", error)
      const errorMessage = error instanceof Error ? error.message : "Failed to load deleted items"
      setError(errorMessage)
      setItems([])
    } finally {
      setLoading(false)
    }
  }

  const handleRestore = async (item: DeletedItem) => {
    try {
      await api.restoreItem(item.collection, item.id)
      loadDeletedItems()
    } catch (error) {
      console.error("Failed to restore item:", error)
    }
  }

  const handlePermanentDelete = async (item: DeletedItem) => {
    if (!confirm("Are you sure you want to permanently delete this item? This action cannot be undone.")) {
      return
    }

    try {
      await api.permanentDelete(item.collection, item.id)
      loadDeletedItems()
    } catch (error) {
      console.error("Failed to permanently delete item:", error)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trash2 className="h-5 w-5" />
            Deleted Items
          </div>
          <Button variant="ghost" size="sm" onClick={loadDeletedItems}>
            <RefreshCw className="h-4 w-4" />
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Type</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Deleted By</TableHead>
              <TableHead>Deleted At</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8">
                  Loading deleted items...
                </TableCell>
              </TableRow>
            ) : error ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8">
                  <div className="flex flex-col items-center space-y-2">
                    <AlertTriangle className="h-8 w-8 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">Failed to load deleted items</p>
                    <p className="text-xs text-muted-foreground">{error}</p>
                    <Button variant="outline" size="sm" onClick={loadDeletedItems}>
                      Try Again
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8">
                  No deleted items found
                </TableCell>
              </TableRow>
            ) : (
              items.map((item) => (
                <TableRow key={`${item.collection}-${item.id}`}>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">
                      {item.collection}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">{item.title}</TableCell>
                  <TableCell>{item.deletedBy}</TableCell>
                  <TableCell>{new Date(item.deletedAt).toLocaleString()}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {item.canRestore && (
                        <Button variant="outline" size="sm" onClick={() => handleRestore(item)}>
                          <RotateCcw className="h-4 w-4 mr-1" />
                          Restore
                        </Button>
                      )}
                      <Button variant="destructive" size="sm" onClick={() => handlePermanentDelete(item)}>
                        <AlertTriangle className="h-4 w-4 mr-1" />
                        Delete Forever
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
