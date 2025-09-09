import { apiClient } from "./api-client"
import { ApiClient, ApiClient_Singleton } from "./api-client"

// Export other components and hooks
export { ApiClient, ApiClient_Singleton }
export * from "./api-types"
export * from "./hooks/use-api"

// Re-export the main client as default for convenience
export default apiClient
