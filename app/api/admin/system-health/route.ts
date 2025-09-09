import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const startTime = Date.now()

    // Check database connectivity (mock for now - replace with actual DB check)
    const dbStartTime = Date.now()
    const dbResponseTime = Date.now() - dbStartTime

    // Check Redis connectivity (mock for now - replace with actual Redis check)
    const redisStartTime = Date.now()
    const redisResponseTime = Date.now() - redisStartTime

    // Get memory usage
    const memoryUsage = process.memoryUsage()
    const totalMemory = memoryUsage.heapTotal
    const usedMemory = memoryUsage.heapUsed
    const memoryPercentage = Math.round((usedMemory / totalMemory) * 100)

    // Mock storage usage (replace with actual storage check)
    const storageUsage = 45 // percentage

    const systemHealth = {
      status: "healthy" as const,
      uptime: Math.floor(process.uptime()),
      memory: {
        used: Math.round(usedMemory / 1024 / 1024), // Convert to MB
        total: Math.round(totalMemory / 1024 / 1024), // Convert to MB
        percentage: memoryPercentage,
      },
      database: {
        status: "connected" as const,
        responseTime: dbResponseTime,
      },
      redis: {
        status: "connected" as const,
        responseTime: redisResponseTime,
      },
      storage: {
        status: "available" as const,
        usage: storageUsage,
      },
    }

    // Determine overall status based on component health
    let overallStatus: "healthy" | "warning" | "error" = "healthy"

    if (systemHealth.memory.percentage > 90 || systemHealth.storage.usage > 90) {
      overallStatus = "warning"
    }

    if (systemHealth.database.status === "disconnected" || systemHealth.redis.status === "disconnected") {
      overallStatus = "error"
    }

    systemHealth.status = overallStatus

    return NextResponse.json({
      success: true,
      data: systemHealth,
    })
  } catch (error) {
    console.error("System health check failed:", error)

    return NextResponse.json(
      {
        success: false,
        error: "Failed to retrieve system health",
        data: {
          status: "error",
          uptime: Math.floor(process.uptime()),
          memory: { used: 0, total: 0, percentage: 0 },
          database: { status: "disconnected", responseTime: 0 },
          redis: { status: "disconnected", responseTime: 0 },
          storage: { status: "unavailable", usage: 0 },
        },
      },
      { status: 500 },
    )
  }
}
